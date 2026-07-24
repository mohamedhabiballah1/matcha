const UserModel = require('../models/user');
const { comparePassword } = require('../utils/password');
const { sendVerificationEmail, sendResetEmail } = require('../utils/mailer');
const { generateToken } = require('../middleware/auth');

// Frontend (Vercel) and backend (Render) sit on different domains in
// production, so the cookie must be sent cross-site: that requires
// SameSite=None, which browsers only honour alongside Secure. Locally
// (Docker, same-origin via the Vite proxy) SameSite=Lax over plain HTTP
// is both sufficient and simpler to work with in a browser's dev tools.
const isProduction = process.env.NODE_ENV === 'production';
const AUTH_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax'
};

/**
 * Register a new user
 */
const register = async (req, res) => {
    try {
        const { email, username, first_name, last_name, password } = req.body;
        
        // Check if email already exists
        const existingEmail = await UserModel.findByEmail(email);
        if (existingEmail) {
            return res.status(400).json({ error: 'Email already registered' });
        }
        
        // Check if username already exists
        const existingUsername = await UserModel.findByUsername(username);
        if (existingUsername) {
            return res.status(400).json({ error: 'Username already taken' });
        }
        
        // Create user
        const { user, verificationToken } = await UserModel.createUser(
            email, username, first_name, last_name, password
        );

        // Send verification email. This is best-effort: the account row
        // already exists at this point, and re-registering the same
        // email/username would just fail with "already registered" - so
        // a flaky mail provider must not turn into a stuck, unusable
        // account. Log the failure and still report success.
        try {
            await sendVerificationEmail(email, verificationToken);
        } catch (mailError) {
            console.error('Verification email failed to send:', mailError);
        }

        res.status(201).json({
            message: 'Registration successful. Please check your email to verify your account.',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                first_name: user.first_name,
                last_name: user.last_name
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
};

/**
 * Login user
 */
const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Find user by username
        const user = await UserModel.findByUsername(username);
        if (!user) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        
        // Check password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        
        // Check if email is verified
        if (!user.is_verified) {
            return res.status(403).json({ error: 'Please verify your email before logging in' });
        }
        
        // Generate JWT token
        const token = generateToken(user.id);
        
        // Set cookie
        res.cookie('token', token, {
            ...AUTH_COOKIE_OPTIONS,
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });
        
        // Update last seen
        await UserModel.updateLastSeen(user.id);
        
        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                first_name: user.first_name,
                last_name: user.last_name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};

/**
 * Logout user
 */
const logout = (req, res) => {
    res.clearCookie('token', AUTH_COOKIE_OPTIONS);
    res.json({ message: 'Logout successful' });
};

/**
 * Verify email
 */
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;
        
        if (!token) {
            return res.status(400).json({ error: 'Verification token required' });
        }
        
        // Find user by token
        const user = await UserModel.findByVerificationToken(token);
        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired verification token' });
        }
        
        // Verify email
        await UserModel.verifyEmail(user.id);
        
        res.json({ message: 'Email verified successfully. You can now login.' });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({ error: 'Email verification failed' });
    }
};

/**
 * Request password reset
 */
const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        
        // Find user by email
        const user = await UserModel.findByEmail(email);
        if (!user) {
            // Don't reveal if email exists
            return res.json({ message: 'If the email exists, a reset link has been sent.' });
        }
        
        // Set reset token
        const resetToken = await UserModel.setResetToken(email);

        // Best-effort send: a mail-provider failure here must not produce
        // a different response than the "email doesn't exist" case above,
        // or the response itself becomes an oracle for which emails are
        // registered - exactly what this generic message is meant to prevent.
        try {
            await sendResetEmail(email, resetToken);
        } catch (mailError) {
            console.error('Reset email failed to send:', mailError);
        }

        res.json({ message: 'If the email exists, a reset link has been sent.' });
    } catch (error) {
        console.error('Password reset request error:', error);
        res.status(500).json({ error: 'Password reset request failed' });
    }
};

/**
 * Reset password
 */
const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        
        // Find user by reset token
        const user = await UserModel.findByResetToken(token);
        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired reset token' });
        }
        
        // Reset password
        await UserModel.resetPassword(token, password);

        res.json({ message: 'Password reset successful. You can now login with your new password.' });
    } catch (error) {
        console.error('Password reset error:', error);
        res.status(400).json({ error: error.message || 'Password reset failed' });
    }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json({ user });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
};

module.exports = {
    register,
    login,
    logout,
    verifyEmail,
    requestPasswordReset,
    resetPassword,
    getProfile
};
