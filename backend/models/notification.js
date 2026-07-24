const db = require('../config/db');

/**
 * Create a notification
 */
const createNotification = async (userId, type, fromUserId) => {
    const result = await db.query(
        `INSERT INTO notifications (user_id, type, from_user_id)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, type, from_user_id, is_read, created_at`,
        [userId, type, fromUserId]
    );
    
    return result.rows[0];
};

/**
 * Get notifications for a user
 */
const getNotifications = async (userId, limit = 50, offset = 0) => {
    const result = await db.query(
        `SELECT n.id, n.type, n.is_read, n.created_at,
                u.id as from_user_id, u.username, u.first_name, u.last_name,
                p.url as profile_picture
         FROM notifications n
         JOIN users u ON n.from_user_id = u.id
         LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
         WHERE n.user_id = $1
         ORDER BY n.created_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
    );
    
    return result.rows;
};

/**
 * Get unread notification count
 */
const getUnreadCount = async (userId) => {
    const result = await db.query(
        `SELECT COUNT(*) as count 
         FROM notifications 
         WHERE user_id = $1 AND is_read = FALSE`,
        [userId]
    );
    
    return parseInt(result.rows[0].count);
};

/**
 * Mark notification as read
 */
const markAsRead = async (notificationId, userId) => {
    await db.query(
        `UPDATE notifications 
         SET is_read = TRUE 
         WHERE id = $1 AND user_id = $2`,
        [notificationId, userId]
    );
};

/**
 * Mark all notifications as read
 */
const markAllAsRead = async (userId) => {
    await db.query(
        `UPDATE notifications 
         SET is_read = TRUE 
         WHERE user_id = $1 AND is_read = FALSE`,
        [userId]
    );
};

/**
 * Delete old notifications (cleanup)
 */
const deleteOldNotifications = async (daysOld = 30) => {
    await db.query(
        `DELETE FROM notifications
         WHERE created_at < NOW() - ($1 || ' days')::INTERVAL`,
        [daysOld]
    );
};

module.exports = {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteOldNotifications
};
