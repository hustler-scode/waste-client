import axios from "axios";

const API_BASE = "https://localhost:7029/api/route";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

export const getAllRoutes = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getRouteById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const createRoute = async (data) => {
  const res = await axios.post(API_BASE, data, { headers: getHeaders() });
  return res.data;
};

export const deleteRoute = async (id) => {
  const res = await axios.delete(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const optimizeRoute = async (data) => {
  const res = await axios.post(`${API_BASE}/optimize`, data, { headers: getHeaders() });
  return res.data;
};

export const applyOptimization = async (routeId, taskIds) => {
  const res = await axios.post(`${API_BASE}/${routeId}/apply-optimization`, taskIds, { headers: getHeaders() });
  return res.data;
};

export const manualReorder = async (data) => {
  const res = await axios.put(`${API_BASE}/manual-reorder`, data, { headers: getHeaders() });
  return res.data;
};

export const getRouteSummary = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/summary?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const checkAIHealth = async () => {
  const res = await axios.get(`${API_BASE}/ai-health`, { headers: getHeaders() });
  return res.data;
};

export const exportRoute = async (routeId) => {
  const res = await axios.get(`${API_BASE}/${routeId}/export`, {
    headers: getHeaders(),
    responseType: "blob",
  });
  return res.data;
};

export const reorderTask = async (routeId, data) => {
  const res = await axios.put(`${API_BASE}/${routeId}/reorder-task`, data, { headers: getHeaders() });
  return res.data;
};

export const addTaskToRoute = async (routeId, taskId) => {
  const res = await axios.post(`${API_BASE}/${routeId}/add-task/${taskId}`, {}, { headers: getHeaders() });
  return res.data;
};

export const removeTaskFromRoute = async (routeId, taskId) => {
  const res = await axios.delete(`${API_BASE}/${routeId}/remove-task/${taskId}`, { headers: getHeaders() });
  return res.data;
};

export const startRoute = async (routeId) => {
  const res = await axios.put(`${API_BASE}/${routeId}/start`, {}, { headers: getHeaders() });
  return res.data;
};

export const completeRoute = async (routeId) => {
  const res = await axios.put(`${API_BASE}/${routeId}/complete`, {}, { headers: getHeaders() });
  return res.data;
};

export const updateRouteStatus = async (routeId, status) => {
  const res = await axios.put(`${API_BASE}/${routeId}/status`, `"${status}"`, {
    headers: { ...getHeaders(), 'Content-Type': 'application/json' }
  });
  return res.data;
};
