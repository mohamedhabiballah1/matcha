const API_BASE = '/api';

/**
 * Make API request
 */
const apiRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE}${endpoint}`;
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        credentials: 'include',
        ...options
    };
    
    // Don't set Content-Type for FormData
    if (options.body instanceof FormData) {
        delete config.headers['Content-Type'];
    }
    
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || data.errors?.[0] || 'Request failed');
    }
    
    return data;
};

/**
 * Auth API
 */
export const authAPI = {
    register: (data) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    getProfile: () => apiRequest('/auth/profile'),
    verifyEmail: (token) => apiRequest(`/auth/verify-email?token=${token}`),
    forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (data) => apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) })
};

/**
 * Profile API
 */
export const profileAPI = {
    getProfile: () => apiRequest('/profile'),
    updateProfile: (data) => apiRequest('/profile', { method: 'PUT', body: JSON.stringify(data) }),
    updateLocation: (data) => apiRequest('/profile/location', { method: 'PUT', body: JSON.stringify(data) }),
    getTags: () => apiRequest('/profile/tags'),
    updateTags: (tags) => apiRequest('/profile/tags', { method: 'PUT', body: JSON.stringify({ tags }) }),
    searchTags: (q) => apiRequest(`/profile/tags/search?q=${encodeURIComponent(q)}`),
    uploadPicture: (formData) => apiRequest('/profile/pictures', { method: 'POST', body: formData }),
    setProfilePicture: (pictureId) => apiRequest(`/profile/pictures/${pictureId}/profile`, { method: 'PUT' }),
    deletePicture: (pictureId) => apiRequest(`/profile/pictures/${pictureId}`, { method: 'DELETE' })
};

export default apiRequest;
