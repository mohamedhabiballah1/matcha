const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: process.env.SMTP_PORT || 2525,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Mailtrap's live-sending API rejects mail from any domain you haven't
// verified in their dashboard - matcha.app was never verified, so every
// send failed with "550 Sending from domain matcha.app is not allowed".
// Split into name/address (rather than one "Name <addr>" string) so
// nothing needs quoting in .env or in docker-compose.yml's ${VAR}
// substitution. Defaults point at Mailtrap's shared demo sending domain,
// which works for any Mailtrap account with no verification needed.
const MAIL_FROM = {
    name: process.env.MAIL_FROM_NAME || 'Matcha',
    address: process.env.MAIL_FROM_EMAIL || 'hello@demomailtrap.co'
};

/**
 * Send verification email
 * @param {string} to - Recipient email
 * @param {string} token - Verification token
 * @returns {Promise<Object>} - Email result
 */
const sendVerificationEmail = async (to, token) => {
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
    
    const mailOptions = {
        from: MAIL_FROM,
        to,
        subject: 'Verify your Matcha account',
        html: `
            <h1>Welcome to Matcha!</h1>
            <p>Thank you for registering. Please verify your email address by clicking the link below:</p>
            <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;">Verify Email</a>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create an account, please ignore this email.</p>
        `
    };
    
    return await transporter.sendMail(mailOptions);
};

/**
 * Send password reset email
 * @param {string} to - Recipient email
 * @param {string} token - Reset token
 * @returns {Promise<Object>} - Email result
 */
const sendResetEmail = async (to, token) => {
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
    
    const mailOptions = {
        from: MAIL_FROM,
        to,
        subject: 'Reset your Matcha password',
        html: `
            <h1>Password Reset Request</h1>
            <p>You requested to reset your password. Click the link below to create a new password:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2196F3; color: white; text-decoration: none; border-radius: 4px;">Reset Password</a>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request a password reset, please ignore this email.</p>
        `
    };
    
    return await transporter.sendMail(mailOptions);
};

/**
 * Send generic email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} text - Plain text body
 * @param {string} html - HTML body (optional)
 * @returns {Promise<Object>} - Email result
 */
const sendEmail = async (to, subject, text, html = null) => {
    const mailOptions = {
        from: MAIL_FROM,
        to,
        subject,
        text,
        html: html || text
    };
    
    return await transporter.sendMail(mailOptions);
};

module.exports = {
    sendVerificationEmail,
    sendResetEmail,
    sendEmail
};
