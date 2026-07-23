const UserModel = require('../models/user');
const TagModel = require('../models/tag');
const PictureModel = require('../models/picture');
const fs = require('fs');
const path = require('path');

/**
 * Get current user's full profile
 */
const getMyProfile = async (req, res) => {
    try {
        const profile = await UserModel.getFullProfile(req.user.id);
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        
        // Get tags
        const tags = await TagModel.getUserTags(req.user.id);
        
        // Get pictures
        const pictures = await PictureModel.getUserPictures(req.user.id);
        
        res.json({
            ...profile,
            tags,
            pictures
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
};

/**
 * Update profile
 */
const updateProfile = async (req, res) => {
    try {
        const { first_name, last_name, email, gender, sexual_pref, bio, birth_date, city } = req.body;
        
        // Check if email is being changed and already exists
        if (email && email !== req.user.email) {
            const existingEmail = await UserModel.findByEmail(email);
            if (existingEmail) {
                return res.status(400).json({ error: 'Email already in use' });
            }
        }
        
        // Update profile
        const updatedProfile = await UserModel.updateProfile(req.user.id, {
            first_name,
            last_name,
            email,
            gender,
            sexual_pref,
            bio,
            birth_date,
            city
        });
        
        res.json({ 
            message: 'Profile updated successfully',
            profile: updatedProfile
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

/**
 * Update location
 */
const updateLocation = async (req, res) => {
    try {
        const { latitude, longitude, city, locationConsent } = req.body;

        if (!city || typeof city !== 'string' || city.trim().length === 0) {
            return res.status(400).json({ error: 'City is required' });
        }

        // GPS coordinates are only accepted when the user has given consent (§3.2);
        // otherwise location falls back to the manually entered city only.
        let lat = null;
        let lon = null;
        if (locationConsent) {
            lat = Number(latitude);
            lon = Number(longitude);
            if (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
                !Number.isFinite(lon) || lon < -180 || lon > 180) {
                return res.status(400).json({ error: 'Invalid coordinates' });
            }
        }

        const location = await UserModel.updateLocation(req.user.id, lat, lon, city.trim(), !!locationConsent);

        res.json({
            message: 'Location updated successfully',
            location
        });
    } catch (error) {
        console.error('Update location error:', error);
        res.status(500).json({ error: 'Failed to update location' });
    }
};

/**
 * Get user tags
 */
const getTags = async (req, res) => {
    try {
        const tags = await TagModel.getUserTags(req.user.id);
        res.json({ tags });
    } catch (error) {
        console.error('Get tags error:', error);
        res.status(500).json({ error: 'Failed to get tags' });
    }
};

/**
 * Update user tags
 */
const updateTags = async (req, res) => {
    try {
        const { tags } = req.body;
        
        if (!Array.isArray(tags)) {
            return res.status(400).json({ error: 'Tags must be an array' });
        }
        
        // Limit to 10 tags
        if (tags.length > 10) {
            return res.status(400).json({ error: 'Maximum 10 tags allowed' });
        }
        
        const updatedTags = await TagModel.setUserTags(req.user.id, tags);
        
        res.json({ 
            message: 'Tags updated successfully',
            tags: updatedTags
        });
    } catch (error) {
        console.error('Update tags error:', error);
        res.status(500).json({ error: 'Failed to update tags' });
    }
};

/**
 * Search tags
 */
const searchTags = async (req, res) => {
    try {
        const { q } = req.query;
        
        if (!q || q.length < 2) {
            return res.json({ tags: [] });
        }
        
        const tags = await TagModel.searchTags(q);
        res.json({ tags });
    } catch (error) {
        console.error('Search tags error:', error);
        res.status(500).json({ error: 'Failed to search tags' });
    }
};

/**
 * Upload picture
 */
const uploadPicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        // Check picture count
        const count = await PictureModel.countUserPictures(req.user.id);
        if (count >= 5) {
            // Delete the uploaded file
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ error: 'Maximum 5 pictures allowed' });
        }
        
        // Create picture record
        const url = `/uploads/${req.file.filename}`;
        const isProfile = count === 0; // First picture is automatically profile
        
        const picture = await PictureModel.addPicture(req.user.id, url, isProfile);
        
        res.json({ 
            message: 'Picture uploaded successfully',
            picture
        });
    } catch (error) {
        console.error('Upload picture error:', error);
        // Delete file on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: 'Failed to upload picture' });
    }
};

/**
 * Set profile picture
 */
const setProfilePicture = async (req, res) => {
    try {
        const { pictureId } = req.params;

        if (!/^\d+$/.test(pictureId)) {
            return res.status(400).json({ error: 'Invalid picture id' });
        }

        await PictureModel.setProfilePicture(req.user.id, parseInt(pictureId, 10));
        
        res.json({ message: 'Profile picture updated' });
    } catch (error) {
        console.error('Set profile picture error:', error);
        res.status(500).json({ error: 'Failed to set profile picture' });
    }
};

/**
 * Delete picture
 */
const deletePicture = async (req, res) => {
    try {
        const { pictureId } = req.params;

        if (!/^\d+$/.test(pictureId)) {
            return res.status(400).json({ error: 'Invalid picture id' });
        }

        const picture = await PictureModel.deletePicture(parseInt(pictureId, 10), req.user.id);
        
        if (!picture) {
            return res.status(404).json({ error: 'Picture not found' });
        }
        
        // Delete file from disk
        const filePath = path.join(__dirname, '..', picture.url);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        res.json({ message: 'Picture deleted' });
    } catch (error) {
        console.error('Delete picture error:', error);
        res.status(500).json({ error: 'Failed to delete picture' });
    }
};

module.exports = {
    getMyProfile,
    updateProfile,
    updateLocation,
    getTags,
    updateTags,
    searchTags,
    uploadPicture,
    setProfilePicture,
    deletePicture
};
