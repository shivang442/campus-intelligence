import apiClient from './apiClient';

const notificationService = {
  getNotifications: async (page = 0, size = 15) => {
    const response = await apiClient.get(`/notifications?page=${page}&size=${size}`);
    return response.data.data;
  },

  getUnreadCount: async () => {
    const response = await apiClient.get('/notifications/unread-count');
    return response.data.data.count;
  },

  markRead: async (id) => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return response.data.data;
  },

  markAllRead: async () => {
    const response = await apiClient.put('/notifications/read-all');
    return response.data.data;
  }
};

export default notificationService;
