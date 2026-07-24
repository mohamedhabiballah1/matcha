const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');
const { authMiddleware } = require('../middleware/auth');
const { validateReport, validateUUIDParam } = require('../middleware/validate');

// All routes require authentication
router.use(authMiddleware);

const validUserId = validateUUIDParam('userId');

// Profile view
router.get('/view/:userId', validUserId, interactionController.viewProfile);

// Like/Unlike
router.post('/like/:userId', validUserId, interactionController.like);
router.delete('/like/:userId', validUserId, interactionController.unlike);

// Block/Unblock
router.post('/block/:userId', validUserId, interactionController.block);
router.delete('/block/:userId', validUserId, interactionController.unblock);

// Report
router.post('/report/:userId', validUserId, validateReport, interactionController.report);

// Get lists
router.get('/visitors', interactionController.getVisitors);
router.get('/matches', interactionController.getMatches);
router.get('/liked-by', interactionController.getLikedBy);
router.get('/blocked', interactionController.getBlocked);

module.exports = router;
