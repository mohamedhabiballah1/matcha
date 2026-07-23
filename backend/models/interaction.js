const db = require('../config/db');
const { updateFame } = require('../utils/fame');

/**
 * Record a profile visit
 */
const recordVisit = async (visitorId, visitedId) => {
    // Don't record self-visits
    if (visitorId === visitedId) return null;
    
    const result = await db.query(
        'INSERT INTO visits (visitor_id, visited_id) VALUES ($1, $2) RETURNING id, visited_at',
        [visitorId, visitedId]
    );

    await updateFame(visitedId);

    return result.rows[0];
};

/**
 * Get visitors to a user's profile
 */
const getVisitors = async (userId, limit = 20, offset = 0) => {
    const result = await db.query(
        `SELECT v.visitor_id, v.visited_at,
                u.username, u.first_name, u.last_name,
                p.url as profile_picture
         FROM visits v
         JOIN users u ON v.visitor_id = u.id
         LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
         WHERE v.visited_id = $1
         ORDER BY v.visited_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
    );
    
    return result.rows;
};

/**
 * Like a user
 */
const likeUser = async (likerId, likedId) => {
    // Can't like yourself
    if (likerId === likedId) {
        throw new Error('Cannot like yourself');
    }
    
    // Check if already liked
    const existingLike = await db.query(
        'SELECT * FROM likes WHERE liker_id = $1 AND liked_id = $2',
        [likerId, likedId]
    );
    
    if (existingLike.rows.length > 0) {
        throw new Error('Already liked this user');
    }
    
    // Check if blocked
    const blocked = await db.query(
        `SELECT * FROM blocks 
         WHERE (blocker_id = $1 AND blocked_id = $2) 
            OR (blocker_id = $2 AND blocked_id = $1)`,
        [likerId, likedId]
    );
    
    if (blocked.rows.length > 0) {
        throw new Error('Cannot like this user');
    }
    
    // Add like
    await db.query(
        'INSERT INTO likes (liker_id, liked_id) VALUES ($1, $2)',
        [likerId, likedId]
    );
    
    // Check if mutual like (match)
    const mutualLike = await db.query(
        'SELECT * FROM likes WHERE liker_id = $1 AND liked_id = $2',
        [likedId, likerId]
    );
    
    const isMatch = mutualLike.rows.length > 0;
    
    // Update fame ratings
    await updateFame(likedId);
    if (isMatch) {
        await updateFame(likerId);
    }
    
    return { isMatch };
};

/**
 * Unlike a user
 */
const unlikeUser = async (likerId, likedId) => {
    const result = await db.query(
        'DELETE FROM likes WHERE liker_id = $1 AND liked_id = $2 RETURNING *',
        [likerId, likedId]
    );
    
    if (result.rows.length === 0) {
        throw new Error('Like not found');
    }
    
    // Update fame ratings
    await updateFame(likedId);
    await updateFame(likerId);
    
    return true;
};

/**
 * Check if user A liked user B
 */
const hasLiked = async (likerId, likedId) => {
    const result = await db.query(
        'SELECT * FROM likes WHERE liker_id = $1 AND liked_id = $2',
        [likerId, likedId]
    );
    
    return result.rows.length > 0;
};

/**
 * Check if two users are matched (mutual likes)
 */
const isMatch = async (userId1, userId2) => {
    const result = await db.query(
        `SELECT * FROM likes 
         WHERE (liker_id = $1 AND liked_id = $2) 
            OR (liker_id = $2 AND liked_id = $1)`,
        [userId1, userId2]
    );
    
    return result.rows.length === 2;
};

/**
 * Get all matches for a user
 */
const getMatches = async (userId) => {
    const result = await db.query(
        `SELECT u.id, u.username, u.first_name, u.last_name, u.is_online, u.last_seen,
                p.url as profile_picture
         FROM likes l1
         INNER JOIN likes l2 ON l1.liker_id = l2.liked_id AND l1.liked_id = l2.liker_id
         JOIN users u ON l1.liked_id = u.id
         LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
         WHERE l1.liker_id = $1
         ORDER BY u.last_seen DESC`,
        [userId]
    );
    
    return result.rows;
};

/**
 * Get users who liked the current user
 */
const getLikedBy = async (userId) => {
    const result = await db.query(
        `SELECT u.id, u.username, u.first_name, u.last_name, u.is_online, u.last_seen,
                p.url as profile_picture,
                CASE 
                    WHEN mutual.liker_id IS NOT NULL THEN true 
                    ELSE false 
                END as is_mutual
         FROM likes l
         JOIN users u ON l.liker_id = u.id
         LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
         LEFT JOIN likes mutual ON mutual.liker_id = $1 AND mutual.liked_id = l.liker_id
         WHERE l.liked_id = $1
         ORDER BY l.created_at DESC`,
        [userId]
    );
    
    return result.rows;
};

/**
 * Block a user
 */
const blockUser = async (blockerId, blockedId) => {
    // Can't block yourself
    if (blockerId === blockedId) {
        throw new Error('Cannot block yourself');
    }
    
    // Check if already blocked
    const existingBlock = await db.query(
        'SELECT * FROM blocks WHERE blocker_id = $1 AND blocked_id = $2',
        [blockerId, blockedId]
    );
    
    if (existingBlock.rows.length > 0) {
        throw new Error('Already blocked this user');
    }
    
    // Add block
    await db.query(
        'INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1, $2)',
        [blockerId, blockedId]
    );
    
    // Remove any existing likes between them
    await db.query(
        'DELETE FROM likes WHERE (liker_id = $1 AND liked_id = $2) OR (liker_id = $2 AND liked_id = $1)',
        [blockerId, blockedId]
    );
    
    return true;
};

/**
 * Unblock a user
 */
const unblockUser = async (blockerId, blockedId) => {
    const result = await db.query(
        'DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2 RETURNING *',
        [blockerId, blockedId]
    );
    
    if (result.rows.length === 0) {
        throw new Error('Block not found');
    }
    
    return true;
};

/**
 * Check if user A blocked user B
 */
const isBlocked = async (blockerId, blockedId) => {
    const result = await db.query(
        'SELECT * FROM blocks WHERE blocker_id = $1 AND blocked_id = $2',
        [blockerId, blockedId]
    );
    
    return result.rows.length > 0;
};

/**
 * Get blocked users
 */
const getBlockedUsers = async (userId) => {
    const result = await db.query(
        `SELECT u.id, u.username, u.first_name, u.last_name,
                p.url as profile_picture
         FROM blocks b
         JOIN users u ON b.blocked_id = u.id
         LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
         WHERE b.blocker_id = $1
         ORDER BY b.created_at DESC`,
        [userId]
    );
    
    return result.rows;
};

/**
 * Report a user
 */
const reportUser = async (reporterId, reportedId, reason) => {
    // Can't report yourself
    if (reporterId === reportedId) {
        throw new Error('Cannot report yourself');
    }
    
    // Check if already reported
    const existingReport = await db.query(
        'SELECT * FROM reports WHERE reporter_id = $1 AND reported_id = $2',
        [reporterId, reportedId]
    );
    
    if (existingReport.rows.length > 0) {
        throw new Error('Already reported this user');
    }
    
    const result = await db.query(
        'INSERT INTO reports (reporter_id, reported_id, reason) VALUES ($1, $2, $3) RETURNING id',
        [reporterId, reportedId, reason]
    );
    
    return result.rows[0];
};

/**
 * Get relationship status between two users
 */
const getRelationshipStatus = async (userId1, userId2) => {
    const [likedByMe, likedByThem, blockedByMe, blockedByThem, matched] = await Promise.all([
        hasLiked(userId1, userId2),
        hasLiked(userId2, userId1),
        isBlocked(userId1, userId2),
        isBlocked(userId2, userId1),
        isMatch(userId1, userId2)
    ]);
    
    return {
        likedByMe,
        likedByThem,
        blockedByMe,
        blockedByThem,
        matched,
        // Can like if not blocked and not already liked
        canLike: !blockedByMe && !blockedByThem && !likedByMe,
        // Can block if not already blocked
        canBlock: !blockedByMe,
        // Can unblock if blocked
        canUnblock: blockedByMe
    };
};

module.exports = {
    recordVisit,
    getVisitors,
    likeUser,
    unlikeUser,
    hasLiked,
    isMatch,
    getMatches,
    getLikedBy,
    blockUser,
    unblockUser,
    isBlocked,
    getBlockedUsers,
    reportUser,
    getRelationshipStatus
};
