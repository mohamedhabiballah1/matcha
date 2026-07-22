/**
 * Hand-written validation middleware
 * No external validator libraries - all validation is custom
 */

/**
 * Validate email format
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate username format
 */
const isValidUsername = (username) => {
    // 3-50 chars, alphanumeric and underscores only
    const usernameRegex = /^[a-zA-Z0-9_]{3,50}$/;
    return usernameRegex.test(username);
};

/**
 * Validate password strength
 */
const isValidPassword = (password) => {
    // At least 8 chars, one uppercase, one lowercase, one number
    return password.length >= 8 &&
           /[A-Z]/.test(password) &&
           /[a-z]/.test(password) &&
           /[0-9]/.test(password);
};

/**
 * Validate name (first/last)
 */
const isValidName = (name) => {
    // 1-100 chars, letters, spaces, hyphens, apostrophes
    const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]{1,100}$/;
    return nameRegex.test(name);
};

/**
 * Sanitize string input (trim and remove dangerous characters)
 */
const sanitize = (str) => {
    if (typeof str !== 'string') return str;
    return str.trim().replace(/[<>]/g, '');
};

/**
 * Registration validation middleware
 */
const validateRegistration = (req, res, next) => {
    const errors = [];
    
    const { email, username, first_name, last_name, password } = req.body;
    
    // Sanitize inputs
    req.body.email = sanitize(email);
    req.body.username = sanitize(username);
    req.body.first_name = sanitize(first_name);
    req.body.last_name = sanitize(last_name);
    
    // Email validation
    if (!email) {
        errors.push('Email is required');
    } else if (!isValidEmail(email)) {
        errors.push('Invalid email format');
    }
    
    // Username validation
    if (!username) {
        errors.push('Username is required');
    } else if (!isValidUsername(username)) {
        errors.push('Username must be 3-50 characters, letters, numbers, and underscores only');
    }
    
    // First name validation
    if (!first_name) {
        errors.push('First name is required');
    } else if (!isValidName(first_name)) {
        errors.push('Invalid first name');
    }
    
    // Last name validation
    if (!last_name) {
        errors.push('Last name is required');
    } else if (!isValidName(last_name)) {
        errors.push('Invalid last name');
    }
    
    // Password validation
    if (!password) {
        errors.push('Password is required');
    } else if (!isValidPassword(password)) {
        errors.push('Password must be at least 8 characters with uppercase, lowercase, and number');
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    next();
};

/**
 * Login validation middleware
 */
const validateLogin = (req, res, next) => {
    const errors = [];
    
    const { username, password } = req.body;
    
    // Username validation
    if (!username) {
        errors.push('Username is required');
    }
    
    // Password validation
    if (!password) {
        errors.push('Password is required');
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    next();
};

/**
 * Password reset request validation
 */
const validateResetRequest = (req, res, next) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ errors: ['Email is required'] });
    }
    
    if (!isValidEmail(email)) {
        return res.status(400).json({ errors: ['Invalid email format'] });
    }
    
    next();
};

/**
 * Password reset validation
 */
const validateResetPassword = (req, res, next) => {
    const errors = [];
    
    const { token, password } = req.body;
    
    if (!token) {
        errors.push('Reset token is required');
    }
    
    if (!password) {
        errors.push('Password is required');
    } else if (!isValidPassword(password)) {
        errors.push('Password must be at least 8 characters with uppercase, lowercase, and number');
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    next();
};

module.exports = {
    validateRegistration,
    validateLogin,
    validateResetRequest,
    validateResetPassword,
    isValidEmail,
    isValidUsername,
    isValidPassword,
    isValidName,
    sanitize
};
