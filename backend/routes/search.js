const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');
const { authMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Search routes
router.get('/', searchController.searchProfiles);
router.get('/filters', searchController.getFilterOptions);

module.exports = router;
