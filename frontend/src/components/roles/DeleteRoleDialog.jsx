// src/components/roles/DeleteRoleDialog.jsx
import { useState } from "react";
import { deleteRole } from "../../api/role";
import toast from "../../utils/toast";

export default function DeleteRoleDialog({ role, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleDelete = async () => {
    setApiError("");
    setLoading(true);
    try {
      await deleteRole(role.id);
      toast.success(`Role "${role.name}" deleted.`);
      onDeleted?.();
      onClose();
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to delete role.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>🗑️ Delete Role</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {apiError && <div className="alert alert-error">⚠️ {apiError}</div>}

          <div className="confirm-dialog-body">
            <p>Are you sure you want to delete role <strong>"{role?.name}"</strong>?</p>
            <p style={{ color: "var(--text)", fontSize: "0.8rem", marginTop: "0.5rem" }}>
              This action cannot be undone. Roles with assigned users cannot be deleted.
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={loading}>
            {loading ? "Deleting…" : "🗑️ Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
