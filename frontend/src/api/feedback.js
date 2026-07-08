import axios from "axios";

const API_BASE = "https://localhost:7029/api/feedback";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// Create feedback for a request
export const createFeedback = async (data) => {
  const res = await axios.post(API_BASE, data, { headers: getHeaders() });
  return res.data;
};

// Get all feedback (admin)
export const getAllFeedback = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach((key) => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

// Get my feedback
export const getMyFeedback = async () => {
  const res = await axios.get(`${API_BASE}/my`, { headers: getHeaders() });
  return res.data;
};

// Get feedback by request id
export const getFeedbackByRequestId = async (requestId) => {
  const res = await axios.get(`${API_BASE}/request/${requestId}`, { headers: getHeaders() });
  return res.data;
};

// Get feedback by id
export const getFeedbackById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

// Update feedback
export const updateFeedback = async (id, data) => {
  const res = await axios.put(`${API_BASE}/${id}`, data, { headers: getHeaders() });
  return res.data;
};

// Resolve feedback (admin)
export const resolveFeedback = async (id, resolutionNotes) => {
  const res = await axios.put(`${API_BASE}/${id}/resolve`, JSON.stringify(resolutionNotes), {
    headers: { ...getHeaders(), "Content-Type": "application/json" },
  });
  return res.data;
};

// Delete feedback
export const deleteFeedback = async (id) => {
  const res = await axios.delete(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

// Get feedback stats
export const getFeedbackStats = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/stats?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};
