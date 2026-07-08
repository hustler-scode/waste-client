import axios from "axios";

const API_BASE = "https://localhost:7029/api/taskassignment";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

export const assignTask = async (data) => {
  const res = await axios.post(`${API_BASE}/assign`, data, { headers: getHeaders() });
  return res.data;
};

export const getTaskById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const getAssignmentSuggestions = async (requestId) => {
  const res = await axios.get(`${API_BASE}/suggestions/${requestId}`, { headers: getHeaders() });
  return res.data;
};

export const getAllTasks = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getMyTasks = async () => {
  const res = await axios.get(`${API_BASE}/my-tasks`, { headers: getHeaders() });
  return res.data;
};

export const startTask = async (id) => {
  const res = await axios.put(`${API_BASE}/${id}/start`, {}, { headers: getHeaders() });
  return res.data;
};

export const completeTask = async (id, data) => {
  const res = await axios.put(`${API_BASE}/${id}/complete`, data, { headers: getHeaders() });
  return res.data;
};

export const skipTask = async (id, reason) => {
  const res = await axios.put(`${API_BASE}/${id}/skip`, `"${reason}"`, {
    headers: { ...getHeaders(), 'Content-Type': 'application/json' }
  });
  return res.data;
};

export const reportTaskIssue = async (id, issue) => {
  const res = await axios.put(`${API_BASE}/${id}/report-issue`, `"${issue}"`, {
    headers: { ...getHeaders(), 'Content-Type': 'application/json' }
  });
  return res.data;
};
