const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');
const { authMiddleware } = require('../middleware/auth');
const { validateReport } = require('../middleware/validate');

// All routes require authentication
router.use(authMiddleware);

// Profile view
router.get('/view/:userId', interactionController.viewProfile);

// Like/Unlike
router.post('/like/:userId', interactionController.like);
router.delete('/like/:userId', interactionController.unlike);

// Block/Unblock
router.post('/block/:userId', interactionController.block);
router.delete('/block/:userId', interactionController.unblock);

// Report
router.post('/report/:userId', validateReport, interactionController.report);

// Get lists
router.get('/visitors', interactionController.getVisitors);
router.get('/matches', interactionController.getMatches);
router.get('/liked-by', interactionController.getLikedBy);
router.get('/blocked', interactionController.getBlocked);

module.exports = router;
