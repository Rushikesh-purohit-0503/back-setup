require('dotenv').config();

const config = {
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    dbUrl: process.env.DATABASE_URL || 'mongodb://localhost:27017/defaultdb',
    jwtSecret: process.env.JWT_SECRET || 'defaultsecretkey'
};

module.exports = config;