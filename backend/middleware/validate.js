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

/**
 * Profile update validation middleware
 */
const validateProfileUpdate = (req, res, next) => {
    const errors = [];
    const { first_name, last_name, email, bio, gender, sexual_pref } = req.body;

    if (first_name !== undefined) {
        req.body.first_name = sanitize(first_name);
        if (!first_name || first_name.trim().length === 0) {
            errors.push('First name cannot be empty');
        } else if (!isValidName(first_name)) {
            errors.push('Invalid first name');
        }
    }

    if (last_name !== undefined) {
        req.body.last_name = sanitize(last_name);
        if (!last_name || last_name.trim().length === 0) {
            errors.push('Last name cannot be empty');
        } else if (!isValidName(last_name)) {
            errors.push('Invalid last name');
        }
    }

    if (email !== undefined) {
        req.body.email = sanitize(email);
        if (!email || email.trim().length === 0) {
            errors.push('Email cannot be empty');
        } else if (!isValidEmail(email)) {
            errors.push('Invalid email format');
        }
    }

    if (bio !== undefined) {
        req.body.bio = sanitize(bio);
        if (bio && bio.length > 500) {
            errors.push('Bio must be 500 characters or less');
        }
    }

    if (gender !== undefined && gender !== '' && !['male', 'female', 'other'].includes(gender)) {
        errors.push('Invalid gender value');
    }

    if (sexual_pref !== undefined && sexual_pref !== '' && !['heterosexual', 'homosexual', 'bisexual'].includes(sexual_pref)) {
        errors.push('Invalid sexual preference value');
    }

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    next();
};

/**
 * Tag update validation middleware
 */
const validateTagUpdate = (req, res, next) => {
    const { tags } = req.body;

    if (!Array.isArray(tags)) {
        return res.status(400).json({ errors: ['Tags must be an array'] });
    }

    if (tags.length > 10) {
        return res.status(400).json({ errors: ['Maximum 10 tags allowed'] });
    }

    for (const tag of tags) {
        if (typeof tag !== 'string' || tag.trim().length === 0) {
            return res.status(400).json({ errors: ['Tags cannot be empty'] });
        }
        if (tag.length > 30) {
            return res.status(400).json({ errors: ['Tag must be 30 characters or less'] });
        }
    }

    next();
};

/**
 * Report validation middleware
 */
const validateReport = (req, res, next) => {
    const { reason } = req.body;

    if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
        return res.status(400).json({ errors: ['Report reason is required'] });
    }

    if (reason.length > 500) {
        return res.status(400).json({ errors: ['Report reason must be 500 characters or less'] });
    }

    next();
};

/**
 * Rejects malformed :userId route params before they reach a parameterized
 * SQL query - Postgres throws "invalid input syntax for type uuid" on a
 * non-UUID value, which would otherwise surface as an unhandled 500.
 */
const validateUUIDParam = (paramName) => (req, res, next) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const value = req.params[paramName];

    if (!uuidRegex.test(value)) {
        return res.status(404).json({ error: 'User not found' });
    }

    next();
};

module.exports = {
    validateRegistration,
    validateLogin,
    validateResetRequest,
    validateResetPassword,
    validateProfileUpdate,
    validateTagUpdate,
    validateReport,
    validateUUIDParam,
    isValidEmail,
    isValidUsername,
    isValidPassword,
    isValidName,
    sanitize
};
