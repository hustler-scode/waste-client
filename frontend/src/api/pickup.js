import axios from "axios";

const API_BASE = "https://localhost:7029/api/pickuprequest";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

export const createPickupRequest = async (data) => {
  const res = await axios.post(API_BASE, data, { headers: getHeaders() });
  return res.data;
};

export const getPickupRequests = async (filters = {}) => {
  // Convert filter object to query string
  const params = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getPickupRequestById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const approvePickupRequest = async (id) => {
  const res = await axios.put(`${API_BASE}/${id}/approve`, {}, { headers: getHeaders() });
  return res.data;
};

export const rejectPickupRequest = async (id, reason) => {
  const res = await axios.put(`${API_BASE}/${id}/reject`, { reason }, { headers: getHeaders() });
  return res.data;
};
