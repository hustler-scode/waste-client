import toast from "../utils/toast";
// src/components/RegisteredUsers.jsx
import { useEffect, useState } from "react";
import { getAllUsers, deleteUser } from "../api/user";
import AssignRoleModal from "./roles/AssignRoleModal";
import "../styles/Roles.css";

export default function RegisteredUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignTarget, setAssignTarget] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDeactivate = async (id) => {
    if (window.confirm("Are you sure you want to deactivate this user?")) {
      try {
        await deleteUser(id);
        toast.success("User deactivated successfully.");
        fetchUsers();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to deactivate user.");
      }
    }
  };

  if (loading) return <div className="glass-card">Loading users...</div>;

  return (
    <div className="roles-table-card" style={{ padding: '20px', overflowX: "auto", maxWidth: "100%" }}>
      <h3 style={{ marginBottom: "1rem" }}>👥 Registered Users</h3>

      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <table className="roles-table" style={{ minWidth: 700 }}>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role(s)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600, color: "var(--text-h)" }}>{u.fullName}</td>
                <td style={{ color: "var(--text)", fontSize: "0.85rem" }}>{u.email}</td>
                <td style={{ color: "var(--text)", fontSize: "0.85rem" }}>{u.phone || "—"}</td>
                <td>
                  <div className="role-badges">
                    {u.roles && u.roles.length > 0
                      ? u.roles.map((r) => (
                          <span key={r} className="role-badge-item">{r}</span>
                        ))
                      : <span style={{ fontSize: "0.78rem", color: "var(--text)" }}>None</span>
                    }
                  </div>
                </td>
                <td>
                  <span className={`badge ${u.isActive ? "badge-green" : "badge-red"}`}>
                    {u.isActive ? "● Active" : "● Inactive"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setAssignTarget(u)}
                      title="Assign a role to this user"
                    >
                      🎭 Assign Role
                    </button>
                    {u.isActive && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeactivate(u.id)}
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {assignTarget && (
        <AssignRoleModal
          user={assignTarget}
          onClose={() => setAssignTarget(null)}
          onAssigned={fetchUsers}
        />
      )}
    </div>
  );
}
