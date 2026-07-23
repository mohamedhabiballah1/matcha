const db = require('../config/db');
const { getDistanceSQL } = require('../utils/geo');

/**
 * Shared query builder for browsing (suggestions) and advanced search.
 * Both features filter candidates by mutual orientation compatibility,
 * exclude blocked/reported users, and rank by proximity/shared tags/fame.
 * Kept in one place so the parameterized-SQL rules only need to be respected once.
 */

/**
 * Build the orientation WHERE clause as a parameterized fragment.
 * Returns { clause, params } where params are appended by the caller starting at paramIndex.
 */
const buildOrientationFilter = (userGender, userPref, paramIndex) => {
    if (userPref === 'heterosexual') {
        if (userGender === 'male') {
            return {
                clause: `u.gender = $${paramIndex} AND (u.sexual_pref = 'heterosexual' OR u.sexual_pref IS NULL OR u.sexual_pref = 'bisexual')`,
                params: ['female']
            };
        }
        if (userGender === 'female') {
            return {
                clause: `u.gender = $${paramIndex} AND (u.sexual_pref = 'heterosexual' OR u.sexual_pref IS NULL OR u.sexual_pref = 'bisexual')`,
                params: ['male']
            };
        }
        return { clause: '', params: [] };
    }

    if (userPref === 'homosexual') {
        return {
            clause: `u.gender = $${paramIndex} AND (u.sexual_pref = 'homosexual' OR u.sexual_pref IS NULL OR u.sexual_pref = 'bisexual')`,
            params: [userGender]
        };
    }

    // bisexual or unspecified (treated as bisexual) shows all
    return { clause: '', params: [] };
};

const getOrderByClause = (sortBy, userLat, userLon) => {
    switch (sortBy) {
        case 'distance':
            return `${getDistanceSQL(userLat, userLon, 'u')} ASC`;
        case 'age':
        case 'age_desc':
            return 'u.birth_date ASC'; // oldest (earliest birth_date) first
        case 'age_asc':
            return 'u.birth_date DESC'; // youngest (latest birth_date) first
        case 'fame':
            return 'u.fame_rating DESC';
        case 'tags':
            return 'shared_tags DESC';
        case 'last_seen':
            return 'u.last_seen DESC';
        case 'match_score':
        default:
            // Custom match score: proximity (40%) + shared tags (30%) + fame (30%)
            return `
                (0.4 * (1.0 / (1.0 + ${getDistanceSQL(userLat, userLon, 'u')})) +
                 0.3 * (COALESCE(tag_count.shared_tags, 0) / 10.0) +
                 0.3 * (u.fame_rating / 100.0)) DESC
            `;
    }
};

/**
 * Fetch the requesting user's own gender/orientation/location, needed to build filters.
 */
const getSelfInfo = async (userId) => {
    const result = await db.query(
        'SELECT gender, sexual_pref, latitude, longitude FROM users WHERE id = $1',
        [userId]
    );
    return result.rows[0] || null;
};

/**
 * Build the full candidate-matching query (browse suggestions or advanced search).
 * `extraFilters` adds search-only criteria (gender, sexualPref, hasBio, isOnline, hasProfilePicture).
 * `forCount` switches the SELECT list to a COUNT(*) and skips ORDER BY / LIMIT.
 */
const buildQuery = (self, options, { forCount = false } = {}) => {
    const {
        ageMin = 18,
        ageMax = 100,
        fameMin = 0,
        fameMax = 100,
        location = null,
        tags = [],
        gender = null,
        sexualPref = null,
        hasBio = false,
        isOnline = false,
        hasProfilePicture = false,
        sortBy = 'match_score',
        limit = 20,
        offset = 0
    } = options;

    const userLat = self.latitude || 0;
    const userLon = self.longitude || 0;
    const userPref = self.sexual_pref || 'bisexual';

    const params = [self.id];
    let paramIndex = 2;

    const orientation = buildOrientationFilter(self.gender, userPref, paramIndex);
    let orientationClause = '';
    if (orientation.clause) {
        orientationClause = `AND ${orientation.clause}`;
        params.push(...orientation.params);
        paramIndex += orientation.params.length;
    }

    // age/fame range placeholders
    const ageMinIdx = paramIndex++;
    const ageMaxIdx = paramIndex++;
    const fameMinIdx = paramIndex++;
    const fameMaxIdx = paramIndex++;
    params.push(ageMin, ageMax, fameMin, fameMax);

    const selectList = forCount
        ? 'COUNT(*) as count'
        : `
            u.id,
            u.username,
            u.first_name,
            u.last_name,
            u.gender,
            u.sexual_pref,
            u.bio,
            u.birth_date,
            u.fame_rating,
            u.latitude,
            u.longitude,
            u.city,
            u.is_online,
            u.last_seen,
            ${getDistanceSQL(userLat, userLon, 'u')} as distance,
            COALESCE(tag_count.shared_tags, 0) as shared_tags,
            p.url as profile_picture,
            CASE WHEN lu.liked_id IS NOT NULL THEN true ELSE false END as is_liked,
            CASE WHEN ml.liker_id IS NOT NULL THEN true ELSE false END as is_mutual_like
        `;

    let query = `
        WITH blocked_users AS (
            SELECT blocked_id FROM blocks WHERE blocker_id = $1
            UNION
            SELECT blocker_id FROM blocks WHERE blocked_id = $1
        ),
        reported_users AS (
            SELECT reported_id FROM reports WHERE reporter_id = $1
        ),
        liked_users AS (
            SELECT liked_id FROM likes WHERE liker_id = $1
        )
        SELECT ${selectList}
        FROM users u
        LEFT JOIN pictures p ON u.id = p.user_id AND p.is_profile = TRUE
        LEFT JOIN (
            SELECT user_id, COUNT(*) as shared_tags
            FROM user_tags
            WHERE tag_id IN (SELECT tag_id FROM user_tags WHERE user_id = $1)
            GROUP BY user_id
        ) tag_count ON u.id = tag_count.user_id
        LEFT JOIN liked_users lu ON u.id = lu.liked_id
        LEFT JOIN likes ml ON ml.liked_id = $1 AND ml.liker_id = u.id
        WHERE u.id != $1
            AND u.is_verified = TRUE
            AND u.id NOT IN (SELECT blocked_id FROM blocked_users)
            AND u.id NOT IN (SELECT reported_id FROM reported_users)
            ${orientationClause}
            AND EXTRACT(YEAR FROM AGE(u.birth_date)) BETWEEN $${ageMinIdx} AND $${ageMaxIdx}
            AND u.fame_rating BETWEEN $${fameMinIdx} AND $${fameMaxIdx}
    `;

    if (gender) {
        query += ` AND u.gender = $${paramIndex}`;
        params.push(gender);
        paramIndex++;
    }

    if (sexualPref) {
        query += ` AND u.sexual_pref = $${paramIndex}`;
        params.push(sexualPref);
        paramIndex++;
    }

    if (location) {
        query += ` AND u.city ILIKE $${paramIndex}`;
        params.push(`%${location}%`);
        paramIndex++;
    }

    if (tags.length > 0) {
        query += ` AND EXISTS (
            SELECT 1 FROM user_tags ut
            JOIN tags t ON ut.tag_id = t.id
            WHERE ut.user_id = u.id AND t.name IN (${tags.map((_, i) => `$${paramIndex + i}`).join(',')})
        )`;
        params.push(...tags);
        paramIndex += tags.length;
    }

    if (hasBio) {
        query += ` AND u.bio IS NOT NULL AND u.bio != ''`;
    }

    if (isOnline) {
        query += ` AND u.is_online = TRUE`;
    }

    if (hasProfilePicture) {
        query += ` AND p.url IS NOT NULL`;
    }

    if (!forCount) {
        query += ` ORDER BY ${getOrderByClause(sortBy, userLat, userLon)}`;
        query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(limit, offset);
    }

    return { query, params };
};

/**
 * Run the candidate query for a user, returning matching rows or a count.
 * `options` accepts ageMin/ageMax/fameMin/fameMax/location/tags/sortBy/limit/offset
 * plus search-only fields gender/sexualPref/hasBio/isOnline/hasProfilePicture.
 */
const findCandidates = async (userId, options = {}, { forCount = false } = {}) => {
    const self = await getSelfInfo(userId);
    if (!self) {
        return forCount ? 0 : [];
    }
    self.id = userId;

    const { query, params } = buildQuery(self, options, { forCount });
    const result = await db.query(query, params);

    if (forCount) {
        return parseInt(result.rows[0].count, 10);
    }
    return result.rows;
};

module.exports = {
    findCandidates
};
