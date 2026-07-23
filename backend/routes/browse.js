const express = require('express');
const router = express.Router();
const browseController = require('../controllers/browseController');
const { authMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Browse routes
router.get('/', browseController.getSuggestions);
router.get('/sort-options', browseController.getSortOptions);

module.exports = router;
