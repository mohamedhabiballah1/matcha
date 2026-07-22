const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production';

/**
 * Verify JWT token from cookie
 * Extracts user from token and attaches to request
 */
const authMiddleware = async (req, res, next) => {
    try {
        // Get token from cookie
        const token = req.cookies.token;
        
        if (!token) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        
        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Get user from database
        const result = await db.query(
            'SELECT id, email, username, first_name, last_name, is_verified FROM users WHERE id = $1',
            [decoded.userId]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'User not found' });
        }
        
        const user = result.rows[0];
        
        // Check if user is verified
        if (!user.is_verified) {
            return res.status(403).json({ error: 'Email not verified' });
        }
        
        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Invalid token' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired' });
        }
        console.error('Auth middleware error:', error);
        res.status(500).json({ error: 'Authentication error' });
    }
};

/**
 * Optional auth - attaches user if token exists, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        
        if (!token) {
            return next();
        }
        
        const decoded = jwt.verify(token, JWT_SECRET);
        const result = await db.query(
            'SELECT id, email, username, first_name, last_name, is_verified FROM users WHERE id = $1',
            [decoded.userId]
        );
        
        if (result.rows.length > 0 && result.rows[0].is_verified) {
            req.user = result.rows[0];
        }
        
        next();
    } catch (error) {
        // Continue without user on any error
        next();
    }
};

/**
 * Generate JWT token
 * @param {string} userId - User ID
 * @returns {string} - JWT token
 */
const generateToken = (userId) => {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
};

module.exports = {
    authMiddleware,
    optionalAuth,
    generateToken
};
