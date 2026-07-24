const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/auth');
const { validateUUIDParam } = require('../middleware/validate');

// All routes require authentication
router.use(authMiddleware);

// Chat routes
router.get('/conversations', chatController.getConversations);
router.get('/messages/:userId', validateUUIDParam('userId'), chatController.getMessages);
router.get('/unread', chatController.getUnreadCount);

module.exports = router;
