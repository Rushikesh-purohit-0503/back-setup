const {prisma} = require('./prisma');
async function connectDB() {
    try {
        await prisma.$connect();
        console.log('DBConnected>> Connected to PostgreSQL database via Prisma');
    } catch (error) {
        console.error('DBFailed>> Failed to connect to database:', error);
        process.exit(1);
    }
}
module.exports = { connectDB };