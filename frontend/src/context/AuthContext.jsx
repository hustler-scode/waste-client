// src/context/AuthContext.jsx
import { createContext, useState, useEffect, useCallback } from "react";
import { getCurrentUserRoles } from "../api/user";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [userRoles, setUserRoles] = useState([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);

  const fetchRoles = useCallback(async () => {
    if (!token) {
      setUserRoles([]);
      setIsLoadingRoles(false);
      return;
    }
    
    try {
      setIsLoadingRoles(true);
      const res = await getCurrentUserRoles();
      if (res.success && res.data && res.data.roles) {
        setUserRoles(res.data.roles);
      } else {
        setUserRoles([]);
      }
    } catch (error) {
      console.error("Failed to fetch user roles", error);
      setUserRoles([]);
    } finally {
      setIsLoadingRoles(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const login = (jwt) => {
    setToken(jwt);
    localStorage.setItem("token", jwt);
  };

  const logout = () => {
    setToken(null);
    setUserRoles([]);
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const hasPermission = useCallback((permissionName) => {
    // Admin has access to everything
    const isAdmin = userRoles.some(r => r.name === "Admin");
    if (isAdmin) return true;

    // Check specific permission
    return userRoles.some(r => r[permissionName] === true);
  }, [userRoles]);

  return (
    <AuthContext.Provider value={{ token, userRoles, isLoadingRoles, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};
