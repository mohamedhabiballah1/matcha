const NotificationModel = require('../models/notification');

/**
 * Get notifications
 */
const getNotifications = async (req, res) => {
    try {
        const { limit = 50, offset = 0 } = req.query;
        
        const notifications = await NotificationModel.getNotifications(
            req.user.id, 
            parseInt(limit), 
            parseInt(offset)
        );
        
        res.json({ notifications });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
};

/**
 * Get unread notification count
 */
const getUnreadCount = async (req, res) => {
    try {
        const count = await NotificationModel.getUnreadCount(req.user.id);
        
        res.json({ count });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ error: 'Failed to get unread count' });
    }
};

/**
 * Mark notification as read
 */
const markAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        
        await NotificationModel.markAsRead(parseInt(notificationId), req.user.id);
        
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
};

/**
 * Mark all notifications as read
 */
const markAllAsRead = async (req, res) => {
    try {
        await NotificationModel.markAllAsRead(req.user.id);
        
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('Mark all as read error:', error);
        res.status(500).json({ error: 'Failed to mark all notifications as read' });
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead
};
