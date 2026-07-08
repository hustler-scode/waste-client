// src/pages/RoleDetailPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRoleWithUsers, removeUserFromRole } from "../api/role";
import toast from "../utils/toast";
import EditRoleModal from "../components/roles/EditRoleModal";
import "../styles/Roles.css";

const ALL_PERMS = [
  { key: "canManageUsers",      label: "Manage Users" },
  { key: "canManageRoles",      label: "Manage Roles" },
  { key: "canManageRequests",   label: "Manage Requests" },
  { key: "canAssignTasks",      label: "Assign Tasks" },
  { key: "canViewAllRequests",  label: "View All Requests" },
  { key: "canManageTrucks",     label: "Manage Trucks" },
  { key: "canOptimizeRoutes",   label: "Optimize Routes" },
  { key: "canViewAnalytics",    label: "View Analytics" },
  { key: "canViewReports",      label: "View Reports" },
  { key: "canSendNotifications",label: "Send Notifications" },
  { key: "canManageFeedback",   label: "Manage Feedback" },
  { key: "canViewIncidents",    label: "View Incidents" },
];

export default function RoleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [removingUserId, setRemovingUserId] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  const fetchRole = async () => {
    setLoading(true);
    try {
      const data = await getRoleWithUsers(id);
      setRole(data);
    } catch (err) {
      toast.error("Failed to load role details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRole(); }, [id]);

  const handleRemoveUser = async (user) => {
    if (!window.confirm(`Remove "${user.fullName}" from role "${role.name}"?`)) return;
    setRemovingUserId(user.id);
    try {
      await removeUserFromRole(user.id, role.id);
      toast.success(`${user.fullName} removed from ${role.name}`);
      fetchRole();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove user.");
    } finally {
      setRemovingUserId(null);
    }
  };

  if (loading) {
    return (
      <div className="role-detail-page">
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--text)" }}>
          Loading role details…
        </div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="role-detail-page">
        <div className="empty-state">
          <div className="empty-icon">❌</div>
          <h3>Role not found</h3>
          <button className="btn btn-ghost" onClick={() => navigate("/dashboard/roles")}>
            ← Back to Roles
          </button>
        </div>
      </div>
    );
  }

  const enabledPerms = ALL_PERMS.filter((p) => role[p.key]);
  const disabledPerms = ALL_PERMS.filter((p) => !role[p.key]);

  return (
    <div className="role-detail-page">
      {/* Header */}
      <div className="role-detail-header">
        <div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: "0.75rem" }}
            onClick={() => navigate("/dashboard/roles")}
          >
            ← Back to Roles
          </button>
          <h1 className="role-detail-title">
            🔑 {role.name}
            {role.isSystem && <span className="badge badge-system" style={{ marginLeft: "0.5rem", fontSize: "0.75rem" }}>⚡ System</span>}
          </h1>
          <div className="role-detail-meta">
            <span>👤 {role.users?.length ?? 0} user(s) assigned</span>
            <span>📅 Created {new Date(role.createdAt).toLocaleDateString()}</span>
            <span>🔄 Updated {new Date(role.updatedAt).toLocaleDateString()}</span>
          </div>
          {role.description && (
            <p style={{ color: "var(--text)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
              {role.description}
            </p>
          )}
        </div>
        {!role.isSystem && (
          <button className="btn btn-ghost" onClick={() => setShowEdit(true)}>✏️ Edit Role</button>
        )}
      </div>

      {/* Permissions */}
      <div className="detail-card">
        <h3>🔐 Permissions ({enabledPerms.length}/{ALL_PERMS.length})</h3>
        <div className="perm-display-grid">
          {ALL_PERMS.map((p) => (
            <div key={p.key} className={`perm-display-item ${role[p.key] ? "on" : "off"}`}>
              <span>{role[p.key] ? "✅" : "⬜"}</span>
              <span>{p.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Users */}
      <div className="detail-card">
        <h3>👥 Assigned Users ({role.users?.length ?? 0})</h3>
        {!role.users || role.users.length === 0 ? (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <div className="empty-icon">👤</div>
            <p>No users assigned to this role yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="users-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Assigned At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {role.users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                    <td style={{ color: "var(--text)", fontSize: "0.85rem" }}>{u.email}</td>
                    <td style={{ color: "var(--text)", fontSize: "0.85rem" }}>{u.phone || "—"}</td>
                    <td style={{ color: "var(--text)", fontSize: "0.78rem" }}>
                      {u.assignedAt ? new Date(u.assignedAt).toLocaleDateString() : "—"}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRemoveUser(u)}
                        disabled={removingUserId === u.id}
                      >
                        {removingUserId === u.id ? "Removing…" : "✕ Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showEdit && (
        <EditRoleModal
          role={role}
          onClose={() => setShowEdit(false)}
          onUpdated={fetchRole}
        />
      )}
    </div>
  );
}
