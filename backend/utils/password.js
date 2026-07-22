const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const SALT_ROUNDS = 10;

// Load dictionary file
let dictionary = new Set();
try {
    const dictPath = path.join(__dirname, '..', 'data', 'wordlist.txt');
    if (fs.existsSync(dictPath)) {
        const content = fs.readFileSync(dictPath, 'utf-8');
        dictionary = new Set(content.toLowerCase().split('\n').map(word => word.trim()));
    }
} catch (error) {
    console.warn('Dictionary file not found. Dictionary check disabled.');
}

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
const hashPassword = async (password) => {
    return await bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compare a password with a hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} - True if match
 */
const comparePassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};

/**
 * Check if password is a common dictionary word
 * @param {string} password - Password to check
 * @returns {boolean} - True if password is in dictionary
 */
const checkDictionary = (password) => {
    if (dictionary.size === 0) {
        // No dictionary loaded, skip check
        return false;
    }
    
    const lowerPassword = password.toLowerCase();
    
    // Check exact match
    if (dictionary.has(lowerPassword)) {
        return true;
    }
    
    // Check common variations
    const variations = [
        lowerPassword,
        lowerPassword + '1',
        lowerPassword + '123',
        lowerPassword + '!',
        lowerPassword.toUpperCase(),
        lowerPassword.charAt(0).toUpperCase() + lowerPassword.slice(1)
    ];
    
    return variations.some(v => dictionary.has(v));
};

module.exports = {
    hashPassword,
    comparePassword,
    checkDictionary
};
