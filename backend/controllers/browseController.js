const BrowseModel = require('../models/browse');

/**
 * Get suggested profiles
 */
const getSuggestions = async (req, res) => {
    try {
        const {
            age_min,
            age_max,
            fame_min,
            fame_max,
            location,
            tags,
            sort_by = 'match_score',
            sort_order = 'DESC',
            page = 1,
            limit = 20
        } = req.query;
        
        const offset = (parseInt(page) - 1) * parseInt(limit);
        
        // Parse tags (comma-separated string to array)
        const tagsArray = tags ? tags.split(',').map(t => t.trim().toLowerCase()) : [];
        
        const filters = {
            ageMin: age_min ? parseInt(age_min) : 18,
            ageMax: age_max ? parseInt(age_max) : 100,
            fameMin: fame_min ? parseInt(fame_min) : 0,
            fameMax: fame_max ? parseInt(fame_max) : 100,
            location: location || null,
            tags: tagsArray
        };
        
        // Get profiles
        const profiles = await BrowseModel.getSuggestedProfiles(req.user.id, {
            ...filters,
            sortBy: sort_by,
            sortOrder: sort_order,
            limit: parseInt(limit),
            offset
        });
        
        // Get total count for pagination
        const total = await BrowseModel.countSuggestedProfiles(req.user.id, filters);
        
        res.json({
            profiles,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get suggestions error:', error);
        res.status(500).json({ error: 'Failed to get suggestions' });
    }
};

/**
 * Get available sort options
 */
const getSortOptions = (req, res) => {
    res.json({
        options: [
            { value: 'match_score', label: 'Best Match' },
            { value: 'distance', label: 'Distance' },
            { value: 'age', label: 'Age' },
            { value: 'fame', label: 'Fame Rating' },
            { value: 'tags', label: 'Common Tags' }
        ]
    });
};

module.exports = {
    getSuggestions,
    getSortOptions
};
