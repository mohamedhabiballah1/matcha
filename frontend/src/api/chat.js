import { apiRequest } from './client';

export const chatAPI = {
  getConversations: () => apiRequest('/chat/conversations'),
  getMessages: (userId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/chat/messages/${userId}?${query}`);
  },
  getUnreadCount: () => apiRequest('/chat/unread'),
  // Sending a message happens over the socket (chat:send), not REST -
  // see SocketContext. Nothing to add here for that.
};
