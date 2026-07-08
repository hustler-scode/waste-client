// src/components/roles/CreateRoleModal.jsx
import { useState } from "react";
import { z } from "zod";
import { createRole } from "../../api/role";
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

const ALL_PERM_KEYS = PERMISSION_GROUPS.flatMap((g) => g.perms.map((p) => p.key));

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(80, "Name too long"),
  description: z.string().max(200, "Description too long").optional(),
});

const defaultPerms = () => Object.fromEntries(ALL_PERM_KEYS.map((k) => [k, false]));

export default function CreateRoleModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", description: "" });
  const [perms, setPerms] = useState(defaultPerms());
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
  };

  const togglePerm = (key) => setPerms((p) => ({ ...p, [key]: !p[key] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    const result = schema.safeParse(form);
    if (!result.success) {
      const fieldErrors = {};
      result.error.errors.forEach((err) => {
        fieldErrors[err.path[0]] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const dto = {
        name: form.name.trim(),
        description: form.description?.trim() || null,
        ...perms,
      };
      await createRole(dto);
      toast.success(`Role "${form.name}" created successfully!`);
      onCreated?.();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create role";
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>✨ Create New Role</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {apiError && <div className="alert alert-error">⚠️ {apiError}</div>}

            <div className="form-group">
              <label className="form-label">Role Name <span className="required">*</span></label>
              <input
                name="name" value={form.name} onChange={handleChange}
                className={`form-input ${errors.name ? "error" : ""}`}
                placeholder="e.g. Field Supervisor" autoFocus
              />
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description" value={form.description} onChange={handleChange}
                className={`form-textarea ${errors.description ? "error" : ""}`}
                placeholder="Brief description of this role's responsibilities..."
                rows={3}
              />
              {errors.description && <div className="form-error">{errors.description}</div>}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "1.25rem" }}>
              <p style={{ fontSize: "0.82rem", color: "var(--text)", marginBottom: "1rem" }}>
                🔐 <strong>Permissions</strong> — Toggle what this role can access
              </p>

              {PERMISSION_GROUPS.map((group) => (
                <div className="perm-section" key={group.label}>
                  <div className="perm-section-title">{group.label}</div>
                  <div className="perm-grid">
                    {group.perms.map((p) => (
                      <div className="perm-item" key={p.key}>
                        <div className="perm-info">
                          <div className="perm-name">{p.name}</div>
                          <div className="perm-desc">{p.desc}</div>
                        </div>
                        <label className="toggle">
                          <input
                            type="checkbox"
                            checked={perms[p.key]}
                            onChange={() => togglePerm(p.key)}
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
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating…" : "✨ Create Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
