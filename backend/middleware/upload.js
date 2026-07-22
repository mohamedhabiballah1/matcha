const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, uniqueSuffix + ext);
    }
});

// Allowed MIME types
const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
];

// Magic bytes for file type verification
const magicBytes = {
    'image/jpeg': ['FFD8FF'],
    'image/png': ['89504E47'],
    'image/gif': ['47494638'],
    'image/webp': ['52494646']
};

/**
 * Check file magic bytes
 */
const checkMagicBytes = (buffer, mimeType) => {
    const hex = buffer.toString('hex').toUpperCase();
    const signatures = magicBytes[mimeType];
    
    if (!signatures) return false;
    
    return signatures.some(sig => hex.startsWith(sig));
};

/**
 * File filter with MIME and magic byte validation
 */
const fileFilter = (req, file, cb) => {
    // Check MIME type
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'), false);
    }
    
    cb(null, true);
};

/**
 * Magic byte verification middleware
 * This runs after multer to verify actual file content
 */
const verifyMagicBytes = (req, res, next) => {
    if (!req.file) {
        return next();
    }
    
    const filePath = req.file.path;
    
    try {
        // Read first 8 bytes for magic byte check
        const buffer = Buffer.alloc(8);
        const fd = fs.openSync(filePath, 'r');
        fs.readSync(fd, buffer, 0, 8, 0);
        fs.closeSync(fd);
        
        // Verify magic bytes
        if (!checkMagicBytes(buffer, req.file.mimetype)) {
            // Delete the invalid file
            fs.unlinkSync(filePath);
            return res.status(400).json({ error: 'File content does not match file type' });
        }
        
        next();
    } catch (error) {
        // Delete file on error
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        next(error);
    }
};

// Configure multer upload
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
        files: 1 // One file at a time
    }
});

/**
 * Error handling middleware for multer
 */
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ error: 'Too many files. Only one file allowed.' });
        }
        return res.status(400).json({ error: err.message });
    }
    
    if (err) {
        return res.status(400).json({ error: err.message });
    }
    
    next();
};

module.exports = {
    upload,
    verifyMagicBytes,
    handleUploadError
};
