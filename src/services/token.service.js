const jwt = require('jsonwebtoken');
const pool = require('../config/prisma').pool;
const { TOKEN_TYPES } = require('../config/constants');

class TokenService {
    generateAccessToken(payload) {
        return jwt.sign(
            {
                userId: payload.id,
                role: payload.role,
                type: TOKEN_TYPES.ACCESS
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );
    }

    generateRefreshToken(payload) {
        return jwt.sign(
            {
                userId: payload.id,
                type: TOKEN_TYPES.REFRESH
            },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
        );
    }

    async saveRefreshToken(userId, token) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

        const query = `
      INSERT INTO refresh_tokens (user_id, token, expires_at)
      VALUES ($1, $2, $3)
      RETURNING id
    `;

        await pool.query(query, [userId, token, expiresAt]);
    }

    async findRefreshToken(token) {
        const query = `
      SELECT rt.*, u.id as user_id, u.role
      FROM refresh_tokens rt
      JOIN users u ON u.id = rt.user_id
      WHERE rt.token = $1 
        AND rt.expires_at > CURRENT_TIMESTAMP
        AND u.is_active = true
    `;

        const result = await pool.query(query, [token]);
        return result.rows[0];
    }

    async deleteRefreshToken(token) {
        const query = `DELETE FROM refresh_tokens WHERE token = $1`;
        await pool.query(query, [token]);
    }

    async deleteAllUserRefreshTokens(userId) {
        const query = `DELETE FROM refresh_tokens WHERE user_id = $1`;
        await pool.query(query, [userId]);
    }

    async cleanupExpiredTokens() {
        const query = `DELETE FROM refresh_tokens WHERE expires_at < CURRENT_TIMESTAMP`;
        await pool.query(query);
    }

    verifyAccessToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw new Error('Invalid or expired access token');
        }
    }

    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        } catch (error) {
            throw new Error('Invalid or expired refresh token');
        }
    }
}

module.exports = new TokenService();