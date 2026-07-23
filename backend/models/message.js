const db = require('../config/db');

/**
 * Send a message
 */
const sendMessage = async (senderId, receiverId, body) => {
    const result = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, body)
         VALUES ($1, $2, $3)
         RETURNING id, sender_id, receiver_id, body, sent_at, is_read`,
        [senderId, receiverId, body]
    );
    
    return result.rows[0];
};

/**
 * Get messages between two users
 */
const getConversation = async (userId1, userId2, limit = 50, offset = 0) => {
    const result = await db.query(
        `SELECT id, sender_id, receiver_id, body, sent_at, is_read
         FROM messages
         WHERE (sender_id = $1 AND receiver_id = $2)
            OR (sender_id = $2 AND receiver_id = $1)
         ORDER BY sent_at DESC
         LIMIT $3 OFFSET $4`,
        [userId1, userId2, limit, offset]
    );
    
    return result.rows.reverse();
};

/**
 * Get all conversations for a user
 */
const getConversations = async (userId) => {
    const result = await db.query(
        `WITH latest_messages AS (
            SELECT 
                CASE 
                    WHEN sender_id = $1 THEN receiver_id
                    ELSE sender_id
                END as other_user_id,
                MAX(sent_at) as last_message_at
            FROM messages
            WHERE sender_id = $1 OR receiver_id = $1
            GROUP BY other_user_id
        )
        SELECT 
            lm.other_user_id,
            lm.last_message_at,
            u.username,
            u.first_name,
            u.last_name,
            u.is_online,
            u.last_seen,
            p.url as profile_picture,
            (SELECT body FROM messages 
             WHERE (sender_id = $1 AND receiver_id = lm.other_user_id)
                OR (sender_id = lm.other_user_id AND receiver_id = $1)
             ORDER BY sent_at DESC LIMIT 1) as last_message,
            (SELECT COUNT(*) FROM messages 
             WHERE sender_id = lm.other_user_id 
                AND receiver_id = $1 
                AND is_read = FALSE) as unread_count
        FROM latest_messages lm
        JOIN users u ON lm.other_user_id = u.id
        LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
        ORDER BY lm.last_message_at DESC`,
        [userId]
    );
    
    return result.rows;
};

/**
 * Mark messages as read
 */
const markAsRead = async (senderId, receiverId) => {
    await db.query(
        `UPDATE messages 
         SET is_read = TRUE 
         WHERE sender_id = $1 AND receiver_id = $2 AND is_read = FALSE`,
        [senderId, receiverId]
    );
};

/**
 * Get unread message count
 */
const getUnreadCount = async (userId) => {
    const result = await db.query(
        `SELECT COUNT(*) as count 
         FROM messages 
         WHERE receiver_id = $1 AND is_read = FALSE`,
        [userId]
    );
    
    return parseInt(result.rows[0].count);
};

module.exports = {
    sendMessage,
    getConversation,
    getConversations,
    markAsRead,
    getUnreadCount
};
