const { findCandidates } = require('./matchQuery');

/**
 * Get suggested profiles for browsing
 * Filters by orientation, excludes blocked/reported, scores by match criteria
 */
const getSuggestedProfiles = (userId, options = {}) => {
    return findCandidates(userId, options, { forCount: false });
};

/**
 * Count total suggested profiles (for pagination)
 */
const countSuggestedProfiles = (userId, filters = {}) => {
    return findCandidates(userId, filters, { forCount: true });
};

module.exports = {
    getSuggestedProfiles,
    countSuggestedProfiles
};
