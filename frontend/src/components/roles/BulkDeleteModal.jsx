// src/components/roles/BulkDeleteModal.jsx
import { useState } from "react";
import { bulkDeleteRoles } from "../../api/role";
import toast from "../../utils/toast";

export default function BulkDeleteModal({ selectedRoles, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleBulkDelete = async () => {
    setApiError("");
    setLoading(true);
    try {
      const ids = selectedRoles.map((r) => r.id);
      const result = await bulkDeleteRoles(ids);
      const count = result.count ?? ids.length;
      const total = ids.length;
      if (count < total) {
        toast.success(`${count} of ${total} role(s) deleted. Some could not be deleted.`);
      } else {
        toast.success(`${count} role(s) deleted successfully!`);
      }
      onDeleted?.();
      onClose();
    } catch (err) {
      setApiError(err.response?.data?.message || "Bulk delete failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>🗑️ Bulk Delete Roles</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {apiError && <div className="alert alert-error">⚠️ {apiError}</div>}

          <div className="confirm-dialog-body">
            <p>
              You are about to delete <strong>{selectedRoles.length} role(s)</strong>:
            </p>
            <ul style={{ marginTop: "0.75rem", paddingLeft: "1.25rem", color: "var(--text)" }}>
              {selectedRoles.map((r) => (
                <li key={r.id} style={{ fontSize: "0.82rem", marginBottom: "0.25rem" }}>
                  {r.name}{r.isSystem ? " ⚠️ (system)" : ""}
                  {r.usersCount > 0 ? ` — ${r.usersCount} user(s)` : ""}
                </li>
              ))}
            </ul>
            <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "0.75rem" }}>
              ⚠️ System roles and roles with assigned users will be skipped.
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={handleBulkDelete} disabled={loading}>
            {loading ? "Deleting…" : `🗑️ Delete ${selectedRoles.length} Role(s)`}
          </button>
        </div>
      </div>
    </div>
  );
}
