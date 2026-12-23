const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production';

/**
 * Verify a session token. Socket tokens are readable by page JavaScript, so
 * they must never be accepted as a session.
 */
const verifySessionToken = (token) => {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.purpose) {
        throw new jwt.JsonWebTokenError('Not a session token');
    }
    return decoded;
};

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
        const decoded = verifySessionToken(token);
        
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
        
        const decoded = verifySessionToken(token);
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

/**
 * Short-lived token that only opens a Socket.IO connection. Vercel cannot
 * proxy WebSockets, so in production the browser connects straight to the
 * backend's own domain, where the session cookie is not sent.
 */
const generateSocketToken = (userId) => {
    return jwt.sign({ userId, purpose: 'socket' }, JWT_SECRET, { expiresIn: '60s' });
};

const verifySocketToken = (token) => {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.purpose !== 'socket') {
        throw new jwt.JsonWebTokenError('Not a socket token');
    }
    return decoded;
};

module.exports = {
    authMiddleware,
    optionalAuth,
    generateToken,
    generateSocketToken,
    verifySessionToken,
    verifySocketToken
};
