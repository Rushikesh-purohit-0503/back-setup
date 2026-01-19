const express = require('express');
const app = express();
const config = require('./config/config');
const { prisma } = require('./config/prisma');
const { ok, badRequest, unauthorized, forbidden, notFound, internalServerError, notImplemented, badGateway, serviceUnavailable, gatewayTimeout } = require('./utils/common');
const { connectDB } = require('./config/db');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const ErrorMiddleware = require('./middleware/error');
const apiRoutes = require('./routes');
const { determineLogLevel } = require('./utils/logLevel');
const logger = require('./config/logger');
// Add these
app.use(helmet()); // Security headers
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    credentials: true
}));


// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const morganFormat = ":method :url :status :res[content-length] :response-time ms";
app.use(morgan(morganFormat, {
    stream: {
        write: (message) => {
            // Example message: 'GET / 200 - 2.345 ms'
            const [method, url, statusCode] = message.trim().split(' ');
            
            // Dynamically set log level based on HTTP status code
            const level = determineLogLevel(parseInt(statusCode));
            logger.log({ level, message: message.trim() });
        },
    }
}));
// Routes
app.get('/health', (req, res) => {
    const healthCheck = {
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.env,
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100,
            external: Math.round(process.memoryUsage().external / 1024 / 1024 * 100) / 100
        },
        version: process.version,
        platform: process.platform
    };
    
    res.status(200).json(healthCheck);
});
app.use('/api', apiRoutes);
app.use(ErrorMiddleware.notFound.bind(ErrorMiddleware));
app.use(ErrorMiddleware.errorHandler.bind(ErrorMiddleware));
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    internalServerError(res, 'An unexpected error occurred');
});
connectDB().then(() => {
    app.listen(config.port, () => {
        console.log(`ServerRunning>> Server is running on port ${config.port}`);
    });
}).catch((error) => {
    console.error('DBFailed>> Failed to connect to database:', error);
    process.exit(1);
});

process.on('SIGINT', async () => {
    console.log('\nServerShuttingDown>> Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\nServerShuttingDown>> Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

// Add before starting server

// Add process-level error handlers
process.on('uncaughtException', async (error) => {
    console.error('Uncaught Exception:', error);
    await prisma.$disconnect();
    process.exit(1);
});

process.on('unhandledRejection', async (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    await prisma.$disconnect();
    process.exit(1);
});