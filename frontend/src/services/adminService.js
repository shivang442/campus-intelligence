import apiClient from './apiClient';

const adminService = {
  getAnalytics: async () => {
    const response = await apiClient.get('/admin/analytics');
    return response.data.data;
  },

  getDuplicates: async () => {
    const response = await apiClient.get('/admin/duplicates');
    return response.data.data;
  },

  reviewDuplicate: async (id, confirm) => {
    const response = await apiClient.post(`/admin/duplicates/${id}/review?confirm=${confirm}`);
    return response.data.data;
  },

  getMasterIncidents: async (page = 0, size = 10) => {
    const response = await apiClient.get(`/admin/master-incidents?page=${page}&size=${size}`);
    return response.data.data;
  },

  createMasterIncident: async (payload) => {
    const response = await apiClient.post('/admin/master-incidents', payload);
    return response.data.data;
  },

  resolveMasterIncident: async (id, resolutionNote) => {
    const response = await apiClient.post(`/admin/master-incidents/${id}/resolve`, { resolutionNote });
    return response.data.data;
  },

  getDepartments: async () => {
    const response = await apiClient.get('/admin/departments');
    return response.data.data;
  },

  createDepartment: async (dept) => {
    const response = await apiClient.post('/admin/departments', dept);
    return response.data.data;
  },

  getCategories: async () => {
    const response = await apiClient.get('/admin/categories');
    return response.data.data;
  },

  createCategory: async (cat) => {
    const response = await apiClient.post('/admin/categories', cat);
    return response.data.data;
  },

  getSlaConfigs: async () => {
    const response = await apiClient.get('/admin/sla');
    return response.data.data;
  },

  updateSlaConfig: async (id, config) => {
    const response = await apiClient.put(`/admin/sla/${id}`, config);
    return response.data.data;
  },

  getUsers: async (role = '', page = 0, size = 10) => {
    const response = await apiClient.get(`/admin/users?role=${role}&page=${page}&size=${size}`);
    return response.data.data;
  },

  getStaffList: async (departmentId = null) => {
    const url = departmentId ? `/users/staff?departmentId=${departmentId}` : '/users/staff';
    const response = await apiClient.get(url);
    return response.data.data;
  }
};

export default adminService;
