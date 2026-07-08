// src/api/role.js
import axios from "axios";

const API_BASE = "https://localhost:7029/api/role";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// ==================== GET ALL ROLES (paginated + filtered) ====================
export const getAllRoles = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.searchText) params.append("SearchText", filters.searchText);
  if (filters.isSystem !== undefined && filters.isSystem !== null)
    params.append("IsSystem", filters.isSystem);
  if (filters.hasUsers !== undefined && filters.hasUsers !== null)
    params.append("HasUsers", filters.hasUsers);
  if (filters.sortBy) params.append("SortBy", filters.sortBy);
  if (filters.sortOrder) params.append("SortOrder", filters.sortOrder);
  if (filters.page) params.append("Page", filters.page);
  if (filters.pageSize) params.append("PageSize", filters.pageSize);

  const res = await axios.get(`${API_BASE}?${params.toString()}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== GET SIMPLE ROLES LIST ====================
export const getAllRolesSimple = async () => {
  const res = await axios.get(`${API_BASE}/simple`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== GET ROLE BY ID ====================
export const getRoleById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== GET ROLE WITH USERS ====================
export const getRoleWithUsers = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}/with-users`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== CREATE ROLE ====================
export const createRole = async (dto) => {
  const res = await axios.post(API_BASE, dto, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== UPDATE ROLE ====================
export const updateRole = async (id, dto) => {
  const res = await axios.put(`${API_BASE}/${id}`, dto, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== DELETE ROLE ====================
export const deleteRole = async (id) => {
  const res = await axios.delete(`${API_BASE}/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ==================== BULK DELETE ====================
export const bulkDeleteRoles = async (roleIds) => {
  const res = await axios.post(
    `${API_BASE}/bulk-delete`,
    { roleIds },
    { headers: getAuthHeaders() }
  );
  return res.data;
};

// ==================== ASSIGN USER TO ROLE ====================
export const assignUserToRole = async (userId, roleId) => {
  const res = await axios.post(
    `${API_BASE}/assign-user`,
    { userId, roleId },
    { headers: getAuthHeaders() }
  );
  return res.data;
};

// ==================== REMOVE USER FROM ROLE ====================
export const removeUserFromRole = async (userId, roleId) => {
  const res = await axios.delete(`${API_BASE}/remove-user`, {
    headers: getAuthHeaders(),
    data: { userId, roleId },
  });
  return res.data;
};
