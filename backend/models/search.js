const { findCandidates } = require('./matchQuery');

/**
 * Advanced search with extended filters
 * Reuses the same candidate query as browse, with extra WHERE clauses
 */
const searchProfiles = (userId, options = {}) => {
    return findCandidates(userId, options, { forCount: false });
};

/**
 * Count total search results (for pagination)
 */
const countSearchResults = (userId, filters = {}) => {
    return findCandidates(userId, filters, { forCount: true });
};

module.exports = {
    searchProfiles,
    countSearchResults
};
