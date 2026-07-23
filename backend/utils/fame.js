const db = require('../config/db');

/**
 * Fame rating formula (from CLAUDE.md):
 * fame = (likes_received * 3) + (matches * 5) + (profile_visits * 1)
 * Normalized to 0-100 scale
 */

/**
 * Calculate fame rating for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Fame rating (0-100)
 */
const calculateFame = async (userId) => {
    try {
        // Count likes received
        const likesResult = await db.query(
            'SELECT COUNT(*) as count FROM likes WHERE liked_id = $1',
            [userId]
        );
        const likesReceived = parseInt(likesResult.rows[0].count);
        
        // Count matches (mutual likes)
        const matchesResult = await db.query(
            `SELECT COUNT(*) as count 
             FROM likes l1 
             INNER JOIN likes l2 ON l1.liker_id = l2.liked_id AND l1.liked_id = l2.liker_id 
             WHERE l1.liker_id = $1`,
            [userId]
        );
        const matches = parseInt(matchesResult.rows[0].count);
        
        // Count profile visits
        const visitsResult = await db.query(
            'SELECT COUNT(*) as count FROM visits WHERE visited_id = $1',
            [userId]
        );
        const profileVisits = parseInt(visitsResult.rows[0].count);
        
        // Calculate raw fame
        const rawFame = (likesReceived * 3) + (matches * 5) + (profileVisits * 1);
        
        // Normalize to 0-100 scale (using logarithmic scaling to prevent extreme values)
        const normalizedFame = Math.min(100, Math.round(Math.log10(rawFame + 1) * 20));
        
        return normalizedFame;
    } catch (error) {
        console.error('Calculate fame error:', error);
        return 0;
    }
};

/**
 * Update fame rating for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Updated fame rating
 */
const updateFame = async (userId) => {
    const fame = await calculateFame(userId);
    
    await db.query(
        'UPDATE users SET fame_rating = $1 WHERE id = $2',
        [fame, userId]
    );
    
    return fame;
};

/**
 * Get fame rating for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Current fame rating
 */
const getFame = async (userId) => {
    const result = await db.query(
        'SELECT fame_rating FROM users WHERE id = $1',
        [userId]
    );
    
    return result.rows[0]?.fame_rating || 0;
};

/**
 * Update fame for all users (batch operation)
 */
const updateAllFame = async () => {
    try {
        const users = await db.query('SELECT id FROM users');
        
        for (const user of users.rows) {
            await updateFame(user.id);
        }
        
        console.log(`Updated fame for ${users.rows.length} users`);
    } catch (error) {
        console.error('Update all fame error:', error);
    }
};

module.exports = {
    calculateFame,
    updateFame,
    getFame,
    updateAllFame
};
