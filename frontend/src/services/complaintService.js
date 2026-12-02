import apiClient from './apiClient';

const complaintService = {
  getCategories: async () => {
    const response = await apiClient.get('/categories');
    return response.data.data;
  },

  create: async (data) => {
    const response = await apiClient.post('/complaints', data);
    return response.data.data;
  },

  getMyComplaints: async (page = 0, size = 10) => {
    const response = await apiClient.get(`/complaints/my?page=${page}&size=${size}`);
    return response.data.data;
  },

  getAssignedComplaints: async (page = 0, size = 10) => {
    const response = await apiClient.get(`/complaints/assigned?page=${page}&size=${size}`);
    return response.data.data;
  },

  getAllComplaints: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await apiClient.get(`/complaints?${query}`);
    return response.data.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/complaints/${id}`);
    return response.data.data;
  },

  assign: async (id, staffId, note) => {
    const response = await apiClient.post(`/complaints/${id}/assign`, { staffId, note });
    return response.data.data;
  },

  updateStatus: async (id, status, note) => {
    const response = await apiClient.post(`/complaints/${id}/status`, { status, note });
    return response.data.data;
  },

  resolve: async (id, note) => {
    const response = await apiClient.post(`/complaints/${id}/resolve?note=${encodeURIComponent(note || '')}`);
    return response.data.data;
  },

  reopen: async (id) => {
    const response = await apiClient.post(`/complaints/${id}/reopen`);
    return response.data.data;
  },

  escalate: async (id, reason) => {
    const response = await apiClient.post(`/complaints/${id}/escalate?reason=${encodeURIComponent(reason || '')}`);
    return response.data.data;
  },

  addComment: async (id, content, internal = false) => {
    const response = await apiClient.post(`/complaints/${id}/comments`, { content, internal });
    return response.data.data;
  },

  submitFeedback: async (id, rating, feedback) => {
    const response = await apiClient.post(`/complaints/${id}/feedback`, { rating, feedback });
    return response.data.data;
  },

  uploadAttachment: async (complaintId, file, type = 'EVIDENCE') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('complaintId', complaintId);
    formData.append('type', type);

    const response = await apiClient.post('/attachments/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  }
};

export default complaintService;
