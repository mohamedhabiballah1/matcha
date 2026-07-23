const InteractionModel = require('../models/interaction');
const UserModel = require('../models/user');
const TagModel = require('../models/tag');
const PictureModel = require('../models/picture');
const { sendNotification } = require('../sockets/index');

/**
 * View a user's profile (records visit)
 */
const viewProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Check if user exists (public profile - never expose email/password to viewers)
        const user = await UserModel.getPublicProfile(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Check if blocked
        const blocked = await InteractionModel.isBlocked(userId, req.user.id);
        if (blocked) {
            return res.status(403).json({ error: 'Cannot view this profile' });
        }

        const isSelf = userId === req.user.id;

        if (!isSelf) {
            // Record visit
            await InteractionModel.recordVisit(req.user.id, userId);

            // Send notification to the viewed user
            const io = req.app.get('io');
            if (io) {
                await sendNotification(io, userId, 'profile_view', req.user.id);
            }
        }
        
        // Get tags
        const tags = await TagModel.getUserTags(userId);
        
        // Get pictures
        const pictures = await PictureModel.getUserPictures(userId);
        
        // Get relationship status
        const relationship = await InteractionModel.getRelationshipStatus(req.user.id, userId);
        
        // Check if user has profile picture (required to like)
        const hasProfilePicture = await PictureModel.hasProfilePicture(req.user.id);
        
        res.json({
            user,
            tags,
            pictures,
            relationship,
            canLike: hasProfilePicture && relationship.canLike
        });
    } catch (error) {
        console.error('View profile error:', error);
        res.status(500).json({ error: 'Failed to view profile' });
    }
};

/**
 * Like a user
 */
const like = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Check if user has profile picture
        const hasProfilePicture = await PictureModel.hasProfilePicture(req.user.id);
        if (!hasProfilePicture) {
            return res.status(400).json({ error: 'You need a profile picture to like someone' });
        }
        
        // Check if target user exists
        const targetUser = await UserModel.findById(userId);
        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Like user
        const { isMatch } = await InteractionModel.likeUser(req.user.id, userId);
        
        // Send notification
        const io = req.app.get('io');
        if (io) {
            if (isMatch) {
                // Send match notification to both users
                await sendNotification(io, userId, 'match', req.user.id);
                await sendNotification(io, req.user.id, 'match', userId);
            } else {
                // Send like notification
                await sendNotification(io, userId, 'like', req.user.id);
            }
        }
        
        res.json({ 
            message: isMatch ? 'It\'s a match!' : 'Liked successfully',
            isMatch
        });
    } catch (error) {
        console.error('Like error:', error);
        res.status(400).json({ error: error.message || 'Failed to like user' });
    }
};

/**
 * Unlike a user
 */
const unlike = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Check if they were matched before unliking
        const wasMatch = await InteractionModel.isMatch(req.user.id, userId);
        
        await InteractionModel.unlikeUser(req.user.id, userId);
        
        // Send notification if they were matched (disconnect notification)
        if (wasMatch) {
            const io = req.app.get('io');
            if (io) {
                await sendNotification(io, userId, 'unlike', req.user.id);
            }
        }
        
        res.json({ message: 'Unliked successfully' });
    } catch (error) {
        console.error('Unlike error:', error);
        res.status(400).json({ error: error.message || 'Failed to unlike user' });
    }
};

/**
 * Block a user
 */
const block = async (req, res) => {
    try {
        const { userId } = req.params;
        
        await InteractionModel.blockUser(req.user.id, userId);
        
        res.json({ message: 'User blocked successfully' });
    } catch (error) {
        console.error('Block error:', error);
        res.status(400).json({ error: error.message || 'Failed to block user' });
    }
};

/**
 * Unblock a user
 */
const unblock = async (req, res) => {
    try {
        const { userId } = req.params;
        
        await InteractionModel.unblockUser(req.user.id, userId);
        
        res.json({ message: 'User unblocked successfully' });
    } catch (error) {
        console.error('Unblock error:', error);
        res.status(400).json({ error: error.message || 'Failed to unblock user' });
    }
};

/**
 * Report a user
 */
const report = async (req, res) => {
    try {
        const { userId } = req.params;
        const { reason } = req.body;
        
        if (!reason || reason.trim().length === 0) {
            return res.status(400).json({ error: 'Reason is required' });
        }
        
        await InteractionModel.reportUser(req.user.id, userId, reason.trim());
        
        res.json({ message: 'User reported successfully' });
    } catch (error) {
        console.error('Report error:', error);
        res.status(400).json({ error: error.message || 'Failed to report user' });
    }
};

/**
 * Get visitors to my profile
 */
const getVisitors = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        
        const visitors = await InteractionModel.getVisitors(req.user.id, parseInt(limit), offset);
        
        res.json({ visitors });
    } catch (error) {
        console.error('Get visitors error:', error);
        res.status(500).json({ error: 'Failed to get visitors' });
    }
};

/**
 * Get matches
 */
const getMatches = async (req, res) => {
    try {
        const matches = await InteractionModel.getMatches(req.user.id);
        
        res.json({ matches });
    } catch (error) {
        console.error('Get matches error:', error);
        res.status(500).json({ error: 'Failed to get matches' });
    }
};

/**
 * Get users who liked me
 */
const getLikedBy = async (req, res) => {
    try {
        const likedBy = await InteractionModel.getLikedBy(req.user.id);
        
        res.json({ likedBy });
    } catch (error) {
        console.error('Get liked by error:', error);
        res.status(500).json({ error: 'Failed to get likes' });
    }
};

/**
 * Get blocked users
 */
const getBlocked = async (req, res) => {
    try {
        const blocked = await InteractionModel.getBlockedUsers(req.user.id);
        
        res.json({ blocked });
    } catch (error) {
        console.error('Get blocked error:', error);
        res.status(500).json({ error: 'Failed to get blocked users' });
    }
};

module.exports = {
    viewProfile,
    like,
    unlike,
    block,
    unblock,
    report,
    getVisitors,
    getMatches,
    getLikedBy,
    getBlocked
};
