import axios from "axios";

const API_BASE = "https://localhost:7029/api/user";

export const createUser = async (data) => {
    const token = localStorage.getItem("token");
    const res = await axios.post(API_BASE, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
};

export const getAllUsers = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.get(API_BASE, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const deleteUser = async (id) => {
  const token = localStorage.getItem("token");
  const res = await axios.delete(`${API_BASE}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const updateUser = async (data) => {
  const token = localStorage.getItem("token");
  const res = await axios.put(`${API_BASE}/me`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getCurrentUser = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getMyProfile = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_BASE}/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const createOrUpdateMyProfile = async (data) => {
  const token = localStorage.getItem("token");
  const res = await axios.post(`${API_BASE}/profile`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const updateMyProfile = async (data) => {
  const token = localStorage.getItem("token");
  const res = await axios.put(`${API_BASE}/profile`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getCurrentUserRoles = async () => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_BASE}/cuurenuserroles`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
