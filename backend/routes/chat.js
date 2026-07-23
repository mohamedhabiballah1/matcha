const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Chat routes
router.get('/conversations', chatController.getConversations);
router.get('/messages/:userId', chatController.getMessages);
router.get('/unread', chatController.getUnreadCount);

module.exports = router;
