const MessageModel = require('../models/message');
const InteractionModel = require('../models/interaction');

/**
 * Get all conversations
 */
const getConversations = async (req, res) => {
    try {
        const conversations = await MessageModel.getConversations(req.user.id);
        
        res.json({ conversations });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Failed to get conversations' });
    }
};

/**
 * Get messages with a specific user
 */
const getMessages = async (req, res) => {
    try {
        const { userId } = req.params;
        const { limit = 50, offset = 0 } = req.query;

        const matched = await InteractionModel.isMatch(req.user.id, userId);
        if (!matched) {
            return res.status(403).json({ error: 'You can only view messages with connected users' });
        }

        const messages = await MessageModel.getConversation(
            req.user.id, 
            userId, 
            parseInt(limit), 
            parseInt(offset)
        );
        
        // Mark messages from this user as read
        await MessageModel.markAsRead(userId, req.user.id);
        
        res.json({ messages });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Failed to get messages' });
    }
};

/**
 * Get unread message count
 */
const getUnreadCount = async (req, res) => {
    try {
        const count = await MessageModel.getUnreadCount(req.user.id);
        
        res.json({ count });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ error: 'Failed to get unread count' });
    }
};

module.exports = {
    getConversations,
    getMessages,
    getUnreadCount
};
