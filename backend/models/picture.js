const db = require('../config/db');

/**
 * Add a picture for a user
 */
const addPicture = async (userId, url, isProfile = false) => {
    // If this is a profile picture, unset any existing profile picture
    if (isProfile) {
        await db.query(
            'UPDATE pictures SET is_profile = FALSE WHERE user_id = $1 AND is_profile = TRUE',
            [userId]
        );
    }
    
    const result = await db.query(
        'INSERT INTO pictures (user_id, url, is_profile) VALUES ($1, $2, $3) RETURNING id, url, is_profile, created_at',
        [userId, url, isProfile]
    );
    
    return result.rows[0];
};

/**
 * Get all pictures for a user
 */
const getUserPictures = async (userId) => {
    const result = await db.query(
        'SELECT id, url, is_profile, created_at FROM pictures WHERE user_id = $1 ORDER BY created_at',
        [userId]
    );
    return result.rows;
};

/**
 * Get profile picture for a user
 */
const getProfilePicture = async (userId) => {
    const result = await db.query(
        'SELECT id, url FROM pictures WHERE user_id = $1 AND is_profile = TRUE',
        [userId]
    );
    return result.rows[0];
};

/**
 * Set a picture as profile picture
 */
const setProfilePicture = async (userId, pictureId) => {
    // Unset current profile picture
    await db.query(
        'UPDATE pictures SET is_profile = FALSE WHERE user_id = $1 AND is_profile = TRUE',
        [userId]
    );
    
    // Set new profile picture
    await db.query(
        'UPDATE pictures SET is_profile = TRUE WHERE id = $1 AND user_id = $2',
        [pictureId, userId]
    );
};

/**
 * Delete a picture
 */
const deletePicture = async (pictureId, userId) => {
    const result = await db.query(
        'DELETE FROM pictures WHERE id = $1 AND user_id = $2 RETURNING url, is_profile',
        [pictureId, userId]
    );

    const deleted = result.rows[0];

    // If the deleted picture was the profile picture, promote the oldest remaining one
    if (deleted && deleted.is_profile) {
        await db.query(
            `UPDATE pictures SET is_profile = TRUE
             WHERE id = (
                 SELECT id FROM pictures WHERE user_id = $1 ORDER BY created_at LIMIT 1
             )`,
            [userId]
        );
    }

    return deleted;
};

/**
 * Count pictures for a user
 */
const countUserPictures = async (userId) => {
    const result = await db.query(
        'SELECT COUNT(*) as count FROM pictures WHERE user_id = $1',
        [userId]
    );
    return parseInt(result.rows[0].count);
};

/**
 * Check if user has profile picture
 */
const hasProfilePicture = async (userId) => {
    const result = await db.query(
        'SELECT EXISTS(SELECT 1 FROM pictures WHERE user_id = $1 AND is_profile = TRUE) as exists',
        [userId]
    );
    return result.rows[0].exists;
};

module.exports = {
    addPicture,
    getUserPictures,
    getProfilePicture,
    setProfilePicture,
    deletePicture,
    countUserPictures,
    hasProfilePicture
};
