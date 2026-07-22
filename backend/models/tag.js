const db = require('../config/db');

/**
 * Create a new tag
 */
const createTag = async (name) => {
    const result = await db.query(
        'INSERT INTO tags (name) VALUES ($1) RETURNING id, name',
        [name.toLowerCase().trim()]
    );
    return result.rows[0];
};

/**
 * Find or create a tag
 */
const findOrCreateTag = async (name) => {
    const normalizedName = name.toLowerCase().trim();
    
    // Try to find existing tag
    let result = await db.query('SELECT id, name FROM tags WHERE name = $1', [normalizedName]);
    
    if (result.rows.length > 0) {
        return result.rows[0];
    }
    
    // Create new tag
    return await createTag(normalizedName);
};

/**
 * Get all tags
 */
const getAllTags = async () => {
    const result = await db.query('SELECT id, name FROM tags ORDER BY name');
    return result.rows;
};

/**
 * Get tags for a user
 */
const getUserTags = async (userId) => {
    const result = await db.query(
        `SELECT t.id, t.name 
         FROM tags t 
         JOIN user_tags ut ON t.id = ut.tag_id 
         WHERE ut.user_id = $1 
         ORDER BY t.name`,
        [userId]
    );
    return result.rows;
};

/**
 * Add tags to user
 */
const addUserTags = async (userId, tagNames) => {
    const tags = [];
    
    for (const name of tagNames) {
        const tag = await findOrCreateTag(name);
        
        // Add to user_tags (ignore if already exists)
        await db.query(
            'INSERT INTO user_tags (user_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [userId, tag.id]
        );
        
        tags.push(tag);
    }
    
    return tags;
};

/**
 * Remove all tags from user
 */
const removeUserTags = async (userId) => {
    await db.query('DELETE FROM user_tags WHERE user_id = $1', [userId]);
};

/**
 * Set user tags (replace all)
 */
const setUserTags = async (userId, tagNames) => {
    // Remove existing tags
    await removeUserTags(userId);
    
    // Add new tags
    if (tagNames && tagNames.length > 0) {
        return await addUserTags(userId, tagNames);
    }
    
    return [];
};

/**
 * Search tags by name
 */
const searchTags = async (query) => {
    const result = await db.query(
        'SELECT id, name FROM tags WHERE name ILIKE $1 ORDER BY name LIMIT 10',
        [`%${query}%`]
    );
    return result.rows;
};

module.exports = {
    createTag,
    findOrCreateTag,
    getAllTags,
    getUserTags,
    addUserTags,
    removeUserTags,
    setUserTags,
    searchTags
};
