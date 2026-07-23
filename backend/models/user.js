const db = require('../config/db');
const { hashPassword, comparePassword, checkDictionary } = require('../utils/password');
const crypto = require('crypto');

/**
 * Create a new user
 */
const createUser = async (email, username, firstName, lastName, password) => {
    // Check if password is a dictionary word
    if (checkDictionary(password)) {
        throw new Error('Password is too common. Please choose a stronger password.');
    }
    
    // Hash password
    const passwordHash = await hashPassword(password);
    
    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    const result = await db.query(
        `INSERT INTO users (email, username, first_name, last_name, password_hash, verification_token)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, email, username, first_name, last_name, is_verified, created_at`,
        [email, username, firstName, lastName, passwordHash, verificationToken]
    );
    
    return {
        user: result.rows[0],
        verificationToken
    };
};

/**
 * Find user by email
 */
const findByEmail = async (email) => {
    const result = await db.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
    );
    return result.rows[0];
};

/**
 * Find user by username
 */
const findByUsername = async (username) => {
    const result = await db.query(
        'SELECT * FROM users WHERE username = $1',
        [username]
    );
    return result.rows[0];
};

/**
 * Find user by ID
 */
const findById = async (id) => {
    const result = await db.query(
        'SELECT id, email, username, first_name, last_name, is_verified, created_at FROM users WHERE id = $1',
        [id]
    );
    return result.rows[0];
};

/**
 * Find user by verification token
 */
const findByVerificationToken = async (token) => {
    const result = await db.query(
        'SELECT * FROM users WHERE verification_token = $1',
        [token]
    );
    return result.rows[0];
};

/**
 * Find user by reset token
 */
const findByResetToken = async (token) => {
    const result = await db.query(
        'SELECT * FROM users WHERE reset_token = $1 AND reset_expires > NOW()',
        [token]
    );
    return result.rows[0];
};

/**
 * Verify user email
 */
const verifyEmail = async (userId) => {
    await db.query(
        'UPDATE users SET is_verified = TRUE, verification_token = NULL WHERE id = $1',
        [userId]
    );
};

/**
 * Set password reset token
 */
const setResetToken = async (email) => {
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour
    
    await db.query(
        'UPDATE users SET reset_token = $1, reset_expires = $2 WHERE email = $3',
        [resetToken, resetExpires, email]
    );
    
    return resetToken;
};

/**
 * Reset password
 */
const resetPassword = async (token, newPassword) => {
    if (checkDictionary(newPassword)) {
        throw new Error('Password is too common. Please choose a stronger password.');
    }

    const passwordHash = await hashPassword(newPassword);
    
    await db.query(
        'UPDATE users SET password_hash = $1, reset_token = NULL, reset_expires = NULL WHERE reset_token = $2',
        [passwordHash, token]
    );
};

/**
 * Update last seen
 */
const updateLastSeen = async (userId) => {
    await db.query(
        'UPDATE users SET last_seen = CURRENT_TIMESTAMP WHERE id = $1',
        [userId]
    );
};

/**
 * Get full user profile
 */
const getFullProfile = async (userId) => {
    const result = await db.query(
        `SELECT id, email, username, first_name, last_name, gender, sexual_pref, bio,
                birth_date, fame_rating, latitude, longitude, city, last_seen, is_online,
                created_at, updated_at
         FROM users WHERE id = $1`,
        [userId]
    );
    return result.rows[0];
};

/**
 * Get another user's public profile - excludes email and password (spec §3.5:
 * viewing a profile must show everything except email and password)
 */
const getPublicProfile = async (userId) => {
    const result = await db.query(
        `SELECT id, username, first_name, last_name, gender, sexual_pref, bio,
                birth_date, fame_rating, latitude, longitude, city, last_seen, is_online,
                created_at
         FROM users WHERE id = $1`,
        [userId]
    );
    return result.rows[0];
};

/**
 * Update user profile
 */
const updateProfile = async (userId, updates) => {
    const allowedFields = ['first_name', 'last_name', 'email', 'gender', 'sexual_pref', 'bio', 'birth_date', 'city', 'latitude', 'longitude'];
    
    const setClauses = [];
    const values = [];
    let paramIndex = 1;
    
    for (const [key, value] of Object.entries(updates)) {
        if (allowedFields.includes(key) && value !== undefined) {
            setClauses.push(`${key} = $${paramIndex}`);
            values.push(value);
            paramIndex++;
        }
    }
    
    if (setClauses.length === 0) {
        return null;
    }
    
    // Add updated_at
    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    
    values.push(userId);
    
    const result = await db.query(
        `UPDATE users SET ${setClauses.join(', ')} WHERE id = $${paramIndex}
         RETURNING id, email, username, first_name, last_name, gender, sexual_pref, bio, 
                   birth_date, fame_rating, latitude, longitude, city, updated_at`,
        values
    );
    
    return result.rows[0];
};

/**
 * Update user location
 */
const updateLocation = async (userId, latitude, longitude, city, locationConsent) => {
    const result = await db.query(
        `UPDATE users SET latitude = $1, longitude = $2, city = $3, location_consent = $4, updated_at = CURRENT_TIMESTAMP
         WHERE id = $5
         RETURNING latitude, longitude, city, location_consent`,
        [latitude, longitude, city, locationConsent, userId]
    );
    return result.rows[0];
};

module.exports = {
    createUser,
    findByEmail,
    findByUsername,
    findById,
    findByVerificationToken,
    findByResetToken,
    verifyEmail,
    setResetToken,
    resetPassword,
    updateLastSeen,
    getFullProfile,
    getPublicProfile,
    updateProfile,
    updateLocation
};
