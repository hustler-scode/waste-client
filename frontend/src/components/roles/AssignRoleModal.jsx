// src/components/roles/AssignRoleModal.jsx
import { useState, useEffect } from "react";
import { getAllRolesSimple, assignUserToRole } from "../../api/role";
import toast from "../../utils/toast";

export default function AssignRoleModal({ user, onClose, onAssigned }) {
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [apiError, setApiError] = useState("");

  // The user's currently assigned role names (for duplicate prevention)
  const assignedRoleNames = user?.roles || [];

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await getAllRolesSimple();
        setRoles(data);
      } catch {
        toast.error("Failed to load roles.");
      } finally {
        setLoadingRoles(false);
      }
    };
    fetchRoles();
  }, []);

  // Filter out roles already assigned to the user (by name)
  const availableRoles = roles.filter(
    (r) => !assignedRoleNames.map((n) => n.toLowerCase()).includes(r.name.toLowerCase())
  );

  const handleAssign = async () => {
    if (!selectedRoleId) return;
    setApiError("");
    setLoading(true);
    try {
      await assignUserToRole(user.id, parseInt(selectedRoleId));
      const roleName = roles.find((r) => r.id === parseInt(selectedRoleId))?.name;
      toast.success(`Role "${roleName}" assigned to ${user.fullName}!`);
      onAssigned?.();
      onClose();
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to assign role.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>🎭 Assign Role</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {/* User Info */}
          <div style={{
            background: "var(--accent-bg)", border: "1px solid var(--accent-border)",
            borderRadius: "10px", padding: "0.85rem", marginBottom: "1.25rem"
          }}>
            <div style={{ fontWeight: 700, color: "var(--text-h)", fontSize: "0.95rem" }}>
              {user?.fullName}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text)", marginTop: "0.2rem" }}>
              {user?.email}
            </div>
          </div>

          {/* Current Roles */}
          <div className="form-group">
            <label className="form-label">Current Roles</label>
            <div className="role-badges">
              {assignedRoleNames.length > 0
                ? assignedRoleNames.map((name) => (
                    <span className="role-badge-item" key={name}>✓ {name}</span>
                  ))
                : <span style={{ fontSize: "0.8rem", color: "var(--text)" }}>No roles assigned yet</span>
              }
            </div>
          </div>

          {apiError && <div className="alert alert-error">⚠️ {apiError}</div>}

          {/* Role Dropdown */}
          <div className="form-group">
            <label className="form-label">Assign New Role <span className="required">*</span></label>
            {loadingRoles ? (
              <div style={{ fontSize: "0.82rem", color: "var(--text)" }}>Loading roles…</div>
            ) : availableRoles.length === 0 ? (
              <div className="alert alert-success">✅ User already has all available roles.</div>
            ) : (
              <select
                className="form-select"
                value={selectedRoleId}
                onChange={(e) => { setSelectedRoleId(e.target.value); setApiError(""); }}
              >
                <option value="">— Select a role —</option>
                {availableRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}{r.isSystem ? " (System)" : ""}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleAssign}
            disabled={loading || !selectedRoleId || availableRoles.length === 0}
          >
            {loading ? "Assigning…" : "🎭 Assign Role"}
          </button>
        </div>
      </div>
    </div>
  );
}
