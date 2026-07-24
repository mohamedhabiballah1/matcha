import { apiRequest } from './client';

export const browseAPI = {
  getSuggestions: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/browse?${query}`);
  },
  getSortOptions: () => apiRequest('/browse/sort-options'),
};
