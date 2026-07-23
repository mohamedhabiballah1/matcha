const SearchModel = require('../models/search');

/**
 * Advanced search profiles
 */
const searchProfiles = async (req, res) => {
    try {
        const {
            // Basic filters
            age_min,
            age_max,
            fame_min,
            fame_max,
            location,
            tags,
            
            // Advanced filters
            gender,
            sexual_pref,
            has_bio,
            is_online,
            has_profile_picture,
            
            // Sorting
            sort_by = 'match_score',
            sort_order = 'DESC',
            
            // Pagination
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
            tags: tagsArray,
            
            // Advanced filters
            gender: gender || null,
            sexualPref: sexual_pref || null,
            hasBio: has_bio === 'true',
            isOnline: is_online === 'true',
            hasProfilePicture: has_profile_picture === 'true'
        };
        
        // Get profiles
        const profiles = await SearchModel.searchProfiles(req.user.id, {
            ...filters,
            sortBy: sort_by,
            sortOrder: sort_order,
            limit: parseInt(limit),
            offset
        });
        
        // Get total count for pagination
        const total = await SearchModel.countSearchResults(req.user.id, filters);
        
        res.json({
            profiles,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            },
            filters: {
                sortOptions: [
                    { value: 'match_score', label: 'Best Match' },
                    { value: 'distance', label: 'Distance' },
                    { value: 'age_asc', label: 'Age (Youngest)' },
                    { value: 'age_desc', label: 'Age (Oldest)' },
                    { value: 'fame', label: 'Fame Rating' },
                    { value: 'tags', label: 'Common Tags' },
                    { value: 'last_seen', label: 'Recently Active' }
                ],
                genderOptions: [
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' }
                ],
                sexualPrefOptions: [
                    { value: 'heterosexual', label: 'Heterosexual' },
                    { value: 'homosexual', label: 'Homosexual' },
                    { value: 'bisexual', label: 'Bisexual' }
                ]
            }
        });
    } catch (error) {
        console.error('Search profiles error:', error);
        res.status(500).json({ error: 'Failed to search profiles' });
    }
};

/**
 * Get search filter options
 */
const getFilterOptions = (req, res) => {
    res.json({
        sortOptions: [
            { value: 'match_score', label: 'Best Match' },
            { value: 'distance', label: 'Distance' },
            { value: 'age_asc', label: 'Age (Youngest)' },
            { value: 'age_desc', label: 'Age (Oldest)' },
            { value: 'fame', label: 'Fame Rating' },
            { value: 'tags', label: 'Common Tags' },
            { value: 'last_seen', label: 'Recently Active' }
        ],
        genderOptions: [
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'other', label: 'Other' }
        ],
        sexualPrefOptions: [
            { value: 'heterosexual', label: 'Heterosexual' },
            { value: 'homosexual', label: 'Homosexual' },
            { value: 'bisexual', label: 'Bisexual' }
        ]
    });
};

module.exports = {
    searchProfiles,
    getFilterOptions
};
