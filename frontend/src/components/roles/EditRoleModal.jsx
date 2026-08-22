// src/components/roles/EditRoleModal.jsx
import { useState, useEffect } from "react";
import { z } from "zod";
import { updateRole } from "../../api/role";
import toast from "../../utils/toast";

const PERMISSION_GROUPS = [
  {
    label: "👤 User Management",
    perms: [
      { key: "canManageUsers", name: "Manage Users", desc: "Create, edit, deactivate users" },
      { key: "canManageRoles", name: "Manage Roles", desc: "Create and assign roles" },
    ],
  },
  {
    label: "🚚 Operations",
    perms: [
      { key: "canManageRequests", name: "Manage Requests", desc: "Handle pickup requests" },
      { key: "canAssignTasks", name: "Assign Tasks", desc: "Assign tasks to drivers" },
      { key: "canViewAllRequests", name: "View All Requests", desc: "See all system requests" },
    ],
  },
  {
    label: "🚛 Fleet & Routes",
    perms: [
      { key: "canManageTrucks", name: "Manage Trucks", desc: "Add and manage trucks" },
      { key: "canOptimizeRoutes", name: "Optimize Routes", desc: "Use AI route optimizer" },
    ],
  },
  {
    label: "📊 Analytics & Reports",
    perms: [
      { key: "canViewAnalytics", name: "View Analytics", desc: "Access analytics dashboard" },
      { key: "canViewReports", name: "View Reports", desc: "Generate and view reports" },
    ],
  },
  {
    label: "📣 Communication",
    perms: [
      { key: "canSendNotifications", name: "Send Notifications", desc: "Push notifications to users" },
      { key: "canManageFeedback", name: "Manage Feedback", desc: "View and respond to feedback" },
      { key: "canViewIncidents", name: "View Incidents", desc: "Monitor incident reports" },
    ],
  },
];

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(80, "Name too long"),
  description: z.string().max(200, "Description too long").optional(),
});

export default function EditRoleModal({ role, onClose, onUpdated }) {
  const [form, setForm] = useState({ name: "", description: "" });
  const [perms, setPerms] = useState({});
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role) {
      setForm({ name: role.name || "", description: role.description || "" });
      const p = {};
      PERMISSION_GROUPS.flatMap((g) => g.perms).forEach(({ key }) => {
        p[key] = role[key] ?? false;
      });
      setPerms(p);
    }
  }, [role]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
  };

  const togglePerm = (key) => {
    if (role?.isSystem) return;
    setPerms((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (role?.isSystem) return;
    setApiError("");

    const result = schema.safeParse(form);
    if (!result.success) {
      const fieldErrors = {};
      result.error.errors.forEach((err) => { fieldErrors[err.path[0]] = err.message; });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      await updateRole(role.id, {
        name: form.name.trim(),
        description: form.description?.trim() || null,
        ...perms,
      });
      toast.success(`Role "${form.name}" updated!`);
      onUpdated?.();
      onClose();
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to update role");
    } finally {
      setLoading(false);
    }
  };

  const disabled = role?.isSystem;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>✏️ Edit Role</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {disabled && (
              <div className="system-warning">
                <span>⚠️</span>
                <div>
                  <strong>System Role — Read Only</strong>
                  <div style={{ marginTop: "0.25rem" }}>
                    This is a system-defined role and cannot be modified.
                  </div>
                </div>
              </div>
            )}

            {apiError && <div className="alert alert-error">⚠️ {apiError}</div>}

            <div className="form-group">
              <label className="form-label" style={{ color: "#f8fafc" }}>Role Name <span className="required">*</span></label>
              <input
                name="name" value={form.name} onChange={handleChange}
                className={`form-input ${errors.name ? "error" : ""}`}
                disabled={disabled}
                style={{ color: "#f8fafc", backgroundColor: "#334155" }}
              />
              {errors.name && <div className="form-error" style={{ color: "#fca5a5" }}>{errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: "#f8fafc" }}>Description</label>
              <textarea
                name="description" value={form.description} onChange={handleChange}
                className="form-textarea" rows={3} disabled={disabled}
                style={{ color: "#f8fafc", backgroundColor: "#334155" }}
              />
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "1.25rem" }}>
              <p style={{ fontSize: "0.82rem", color: "var(--text)", marginBottom: "1rem" }}>
                🔐 <strong>Permissions</strong>
              </p>
              {PERMISSION_GROUPS.map((group) => (
                <div className="perm-section" key={group.label}>
                  <div className="perm-section-title">{group.label}</div>
                  <div className="perm-grid">
                    {group.perms.map((p) => (
                      <div className="perm-item" key={p.key} style={{ opacity: disabled ? 0.6 : 1 }}>
                        <div className="perm-info">
                          <div className="perm-name" style={{ color: "#f8fafc" }}>{p.name}</div>
                          <div className="perm-desc" style={{ color: "#94a3b8" }}>{p.desc}</div>
                        </div>
                        <label className="toggle">
                          <input
                            type="checkbox"
                            checked={perms[p.key] || false}
                            onChange={() => togglePerm(p.key)}
                            disabled={disabled}
                          />
                          <span className="toggle-slider" />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
            {!disabled && (
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Saving…" : "💾 Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
