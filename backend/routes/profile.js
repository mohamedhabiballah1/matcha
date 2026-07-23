const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { authMiddleware } = require('../middleware/auth');
const { validateProfileUpdate, validateTagUpdate } = require('../middleware/validate');
const { upload, verifyMagicBytes, handleUploadError } = require('../middleware/upload');

// All routes require authentication
router.use(authMiddleware);

// Profile routes
router.get('/', profileController.getMyProfile);
router.put('/', validateProfileUpdate, profileController.updateProfile);
router.put('/location', profileController.updateLocation);

// Tag routes
router.get('/tags', profileController.getTags);
router.put('/tags', validateTagUpdate, profileController.updateTags);
router.get('/tags/search', profileController.searchTags);

// Picture routes
router.post('/pictures',
    upload.single('picture'),
    handleUploadError,
    verifyMagicBytes,
    profileController.uploadPicture
);
router.put('/pictures/:pictureId/profile', profileController.setProfilePicture);
router.delete('/pictures/:pictureId', profileController.deletePicture);

module.exports = router;
