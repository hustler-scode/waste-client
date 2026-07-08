// src/pages/RolesPage.jsx
import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getAllRoles, deleteRole } from "../api/role";
import CreateRoleModal from "../components/roles/CreateRoleModal";
import EditRoleModal from "../components/roles/EditRoleModal";
import DeleteRoleDialog from "../components/roles/DeleteRoleDialog";
import BulkDeleteModal from "../components/roles/BulkDeleteModal";
import "../styles/Roles.css";

const PAGE_SIZE = 10;

const ALL_PERMS = [
  "canManageUsers","canManageRoles","canManageRequests","canAssignTasks",
  "canViewAllRequests","canManageTrucks","canOptimizeRoutes",
  "canViewAnalytics","canViewReports","canSendNotifications",
  "canManageFeedback","canViewIncidents",
];

const PERM_LABELS = {
  canManageUsers: "Manage Users", canManageRoles: "Manage Roles",
  canManageRequests: "Manage Requests", canAssignTasks: "Assign Tasks",
  canViewAllRequests: "View Requests", canManageTrucks: "Manage Trucks",
  canOptimizeRoutes: "Optimize Routes", canViewAnalytics: "Analytics",
  canViewReports: "Reports", canSendNotifications: "Notifications",
  canManageFeedback: "Feedback", canViewIncidents: "Incidents",
};

function ActionsDropdown({ role, onView, onEdit, onAssign, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const act = (fn) => { setOpen(false); fn(); };

  return (
    <div className="actions-cell" ref={ref}>
      <button className="actions-btn" onClick={() => setOpen((o) => !o)}>⋮</button>
      {open && (
        <div className="actions-dropdown">
          <button onClick={() => act(onView)}>👁️ View Details</button>
          <button onClick={() => act(onEdit)}>✏️ Edit</button>
          <button onClick={() => act(onAssign)}>🎭 Assign Users</button>
          <button className="danger" onClick={() => act(onDelete)}>🗑️ Delete</button>
        </div>
      )}
    </div>
  );
}

export default function RolesPage() {
  const navigate = useNavigate();
  const [data, setData] = useState({ items: [], totalCount: 0, page: 1, pageSize: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);

  const [showCreate, setShowCreate] = useState(false);
  const [editRole, setEditRole] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showBulkDelete, setShowBulkDelete] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);

  const searchTimer = useRef(null);

  const fetchRoles = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const result = await getAllRoles({
        searchText: overrides.search ?? search,
        sortBy: overrides.sortBy ?? sortBy,
        sortOrder: overrides.sortOrder ?? sortOrder,
        page: overrides.page ?? page,
        pageSize: PAGE_SIZE,
      });
      setData(result);
      setSelected([]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder, page]);

  useEffect(() => { fetchRoles(); }, [page, sortBy, sortOrder]);

  // Debounced search
  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(1);
      fetchRoles({ search: val, page: 1 });
    }, 400);
  };

  const handleSort = (col) => {
    const newOrder = sortBy === col && sortOrder === "asc" ? "desc" : "asc";
    setSortBy(col);
    setSortOrder(newOrder);
  };

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <span style={{ opacity: 0.3 }}>↕</span>;
    return <span style={{ color: "var(--accent)" }}>{sortOrder === "asc" ? "↑" : "↓"}</span>;
  };

  const toggleSelect = (id) => {
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  };

  const toggleAll = () => {
    if (selected.length === data.items.length) setSelected([]);
    else setSelected(data.items.map((r) => r.id));
  };

  const selectedRoles = data.items.filter((r) => selected.includes(r.id));
  const totalPages = Math.ceil(data.totalCount / PAGE_SIZE);

  const enabledPerms = (role) =>
    ALL_PERMS.filter((k) => role[k]).map((k) => PERM_LABELS[k]);

  return (
    <div className="roles-page">
      {/* Header */}
      <div className="roles-header">
        <div>
          <h1>🔑 Role Management</h1>
          <p>{data.totalCount} role(s) in the system</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          ✨ Create Role
        </button>
      </div>

      {/* Toolbar */}
      <div className="roles-toolbar">
        <div className="roles-search">
          <span className="search-icon">🔍</span>
          <input
            type="text" placeholder="Search roles…"
            value={search} onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        {selected.length > 0 && (
          <button className="btn btn-danger" onClick={() => setShowBulkDelete(true)}>
            🗑️ Delete {selected.length} Selected
          </button>
        )}
      </div>

      {/* Table */}
      <div className="roles-table-card">
        <div className="roles-table-wrapper">
          <table className="roles-table">
            <thead>
              <tr>
                <th className="cb-cell" style={{ width: 40 }}>
                  <input type="checkbox"
                    checked={data.items.length > 0 && selected.length === data.items.length}
                    onChange={toggleAll}
                  />
                </th>
                <th onClick={() => handleSort("name")} style={{ cursor: "pointer" }}>
                  Role Name <SortIcon col="name" />
                </th>
                <th>Description</th>
                <th onClick={() => handleSort("usersCount")} style={{ cursor: "pointer" }}>
                  Users <SortIcon col="usersCount" />
                </th>
                <th>Type</th>
                <th>Permissions</th>
                <th onClick={() => handleSort("createdAt")} style={{ cursor: "pointer" }}>
                  Created <SortIcon col="createdAt" />
                </th>
                <th style={{ width: 60 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="skeleton-row">
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j}><div className="skeleton-cell" /></td>
                    ))}
                  </tr>
                ))
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-icon">🔑</div>
                      <h3>No roles found</h3>
                      <p>Try adjusting your search or create a new role.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.items.map((role) => {
                  const perms = enabledPerms(role);
                  return (
                    <tr key={role.id}>
                      <td className="cb-cell">
                        <input type="checkbox"
                          checked={selected.includes(role.id)}
                          onChange={() => toggleSelect(role.id)}
                        />
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: "var(--text-h)" }}>{role.name}</span>
                      </td>
                      <td style={{ color: "var(--text)", maxWidth: 180 }}>
                        <span style={{ fontSize: "0.8rem" }}>{role.description || "—"}</span>
                      </td>
                      <td>
                        <span className={`badge ${role.usersCount > 0 ? "badge-green" : "badge-gray"}`}>
                          👤 {role.usersCount}
                        </span>
                      </td>
                      <td>
                        {role.isSystem
                          ? <span className="badge badge-system">⚡ System</span>
                          : <span className="badge badge-blue">👤 Custom</span>
                        }
                      </td>
                      <td>
                        <div className="perm-summary">
                          {perms.length === 0
                            ? <span className="badge badge-gray">None</span>
                            : perms.slice(0, 3).map((p) => (
                                <span key={p} className="badge badge-green">{p}</span>
                              ))
                          }
                          {perms.length > 3 && (
                            <span className="badge badge-gray">+{perms.length - 3} more</span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontSize: "0.78rem", color: "var(--text)" }}>
                        {new Date(role.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <ActionsDropdown
                          role={role}
                          onView={() => navigate(`/dashboard/roles/${role.id}`)}
                          onEdit={() => setEditRole(role)}
                          onAssign={() => setAssignTarget(role)}
                          onDelete={() => setDeleteTarget(role)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && data.totalCount > 0 && (
          <div className="pagination">
            <div className="pagination-info">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.totalCount)} of {data.totalCount}
            </div>
            <div className="pagination-controls">
              <button className="page-btn" onClick={() => setPage(1)} disabled={page === 1}>«</button>
              <button className="page-btn" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push("…");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "…" ? (
                    <span key={`e${i}`} style={{ padding: "0 4px", color: "var(--text)" }}>…</span>
                  ) : (
                    <button key={p} className={`page-btn ${p === page ? "active" : ""}`} onClick={() => setPage(p)}>{p}</button>
                  )
                )
              }
              <button className="page-btn" onClick={() => setPage((p) => p + 1)} disabled={page === totalPages}>›</button>
              <button className="page-btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreate && (
        <CreateRoleModal onClose={() => setShowCreate(false)} onCreated={fetchRoles} />
      )}
      {editRole && (
        <EditRoleModal role={editRole} onClose={() => setEditRole(null)} onUpdated={fetchRoles} />
      )}
      {deleteTarget && (
        <DeleteRoleDialog role={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={fetchRoles} />
      )}
      {showBulkDelete && (
        <BulkDeleteModal
          selectedRoles={selectedRoles}
          onClose={() => setShowBulkDelete(false)}
          onDeleted={() => { setSelected([]); fetchRoles(); }}
        />
      )}
      {assignTarget && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setAssignTarget(null)}>
          <div className="modal modal-sm">
            <div className="modal-header">
              <h2>🎭 Assign Users to "{assignTarget.name}"</h2>
              <button className="modal-close" onClick={() => setAssignTarget(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--text)", fontSize: "0.875rem" }}>
                To assign a user to this role, go to the{" "}
                <a href="/dashboard/settings/users" style={{ color: "var(--accent)" }}>User List</a>{" "}
                and use the <strong>"Assign Role"</strong> button on any user.
              </p>
              <button
                className="btn btn-primary"
                style={{ marginTop: "1rem" }}
                onClick={() => navigate("/dashboard/settings/users")}
              >
                Go to User List →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
