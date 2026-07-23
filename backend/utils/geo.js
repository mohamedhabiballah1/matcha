/**
 * Geographic utility functions
 * Haversine formula for distance calculation between coordinates
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Convert degrees to radians
 */
const toRadians = (degrees) => {
    return degrees * (Math.PI / 180);
};

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return EARTH_RADIUS_KM * c;
};

/**
 * Get SQL expression for distance calculation
 * Returns a SQL string that can be used in queries
 */
const getDistanceSQL = (userLat, userLon, alias = 'u') => {
    return `
        (${EARTH_RADIUS_KM} * 2 * ASIN(SQRT(
            POWER(SIN(RADIANS(${alias}.latitude - ${userLat}) / 2), 2) +
            COS(RADIANS(${userLat})) * COS(RADIANS(${alias}.latitude)) *
            POWER(SIN(RADIANS(${alias}.longitude - ${userLon}) / 2), 2)
        )))
    `;
};

/**
 * Estimate coordinates from city name (placeholder - would use geocoding API in production)
 * For now, returns null
 */
const geocodeCity = async (city) => {
    // In production, this would call a geocoding API
    // For now, return null
    return null;
};

/**
 * Get approximate location from IP (placeholder - would use IP geolocation in production)
 */
const getLocationFromIP = async (ip) => {
    // In production, this would call an IP geolocation API
    // For now, return null
    return null;
};

module.exports = {
    calculateDistance,
    getDistanceSQL,
    geocodeCity,
    getLocationFromIP,
    EARTH_RADIUS_KM
};
