const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateRegistration, validateLogin, validateResetRequest, validateResetPassword } = require('../middleware/validate');
const { authMiddleware, generateSocketToken } = require('../middleware/auth');

// Public routes
router.post('/register', validateRegistration, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/logout', authController.logout);
router.get('/verify-email', authController.verifyEmail);
router.post('/forgot-password', validateResetRequest, authController.requestPasswordReset);
router.post('/reset-password', validateResetPassword, authController.resetPassword);

// Protected routes
router.get('/profile', authMiddleware, authController.getProfile);
router.get('/socket-token', authMiddleware, (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ token: generateSocketToken(req.user.id) });
});

module.exports = router;
