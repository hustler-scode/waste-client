// src/pages/NotificationsPage.jsx
import { useState, useEffect, useCallback, useRef } from "react";
import { Bell, Search, Check, Trash2, CheckCheck, BellOff, Filter } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import {
  getMyNotifications,
  markAsRead,
  markMultipleRead,
  markAllRead,
  deleteNotification,
} from "../api/notification";
import { useNotifications } from "../context/NotificationContext";
import toast from "../utils/toast";
import "../styles/Notifications.css";
import "../styles/Roles.css"; // reuse .btn, .page-btn, .pagination, etc.

const PAGE_SIZE = 15;

const TYPES = ["", "announcement", "alert", "reminder", "status_update"];
const TYPE_ICONS = {
  announcement: "📢", alert: "⚠️", reminder: "⏰", status_update: "🔄",
};
const TYPE_LABELS = {
  "": "All Types",
  announcement: "Announcement", alert: "Alert",
  reminder: "Reminder", status_update: "Status Update",
};

function TypeBadge({ type }) {
  const t = type?.toLowerCase() ?? "info";
  return (
    <span className={`notif-type-badge notif-type-${t}`}>
      {TYPE_ICONS[t] ?? "🔔"} {t}
    </span>
  );
}

function timeAgo(dateStr) {
  if (!dateStr) return "—";
  try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }); }
  catch { return "—"; }
}
function fmtDate(dateStr) {
  if (!dateStr) return "—";
  try { return format(new Date(dateStr), "dd MMM yyyy, HH:mm"); }
  catch { return "—"; }
}

function SkeletonRow({ cols }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i}><div className="sk" style={{ height: 14, borderRadius: 6, animation: "skPulse 1.5s infinite" }} /></td>
      ))}
    </tr>
  );
}

export default function NotificationsPage() {
  const { refreshUnreadCount, decrementUnread, resetUnread } = useNotifications();

  const [data, setData]           = useState({ items: [], totalCount: 0, page: 1, pageSize: PAGE_SIZE });
  const [loading, setLoading]     = useState(true);
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState("");
  const [filterType, setFilterType]     = useState("");
  const [filterRead, setFilterRead]     = useState("");
  const [dateFrom, setDateFrom]         = useState("");
  const [dateTo, setDateTo]             = useState("");
  const [selected, setSelected]         = useState([]);
  const [deletingId, setDeletingId]     = useState(null);
  const [markingId, setMarkingId]       = useState(null);
  const [bulkLoading, setBulkLoading]   = useState(false);
  const [allReadLoading, setAllReadLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // id to delete

  const searchTimer = useRef(null);

  const fetchData = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const filters = {
        page:      overrides.page      ?? page,
        pageSize:  PAGE_SIZE,
        type:      overrides.filterType  !== undefined ? overrides.filterType  : filterType,
        isRead:    overrides.filterRead  !== undefined ? (overrides.filterRead  === "" ? undefined : overrides.filterRead  === "true") : (filterRead === "" ? undefined : filterRead === "true"),
        dateFrom:  overrides.dateFrom  !== undefined ? overrides.dateFrom  : (dateFrom || undefined),
        dateTo:    overrides.dateTo    !== undefined ? overrides.dateTo    : (dateTo   || undefined),
      };
      const result = await getMyNotifications(filters);
      setData(result);
      setSelected([]);
    } catch (err) {
      toast.error("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [page, filterType, filterRead, dateFrom, dateTo]);

  useEffect(() => { fetchData(); }, [page, filterType, filterRead, dateFrom, dateTo]);

  // Debounced search — currently backend filters support Type/IsRead/Date but not text search
  // We implement client-side search on the loaded page as a UX enhancement
  const displayedItems = search.trim()
    ? (data.items ?? []).filter(
        (n) =>
          n.title?.toLowerCase().includes(search.toLowerCase()) ||
          n.body?.toLowerCase().includes(search.toLowerCase())
      )
    : (data.items ?? []);

  const totalPages = Math.ceil(data.totalCount / PAGE_SIZE);

  // ── Selection ──────────────────────────────────────────────────
  const toggleSelect = (id) =>
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);

  const toggleAll = () =>
    setSelected(selected.length === displayedItems.length ? [] : displayedItems.map((n) => n.id));

  // ── Mark single as read ────────────────────────────────────────
  const handleMarkRead = async (n) => {
    if (n.isRead) return;
    setMarkingId(n.id);
    try {
      await markAsRead(n.id);
      setData((d) => ({
        ...d,
        items: d.items.map((x) => x.id === n.id ? { ...x, isRead: true } : x),
      }));
      decrementUnread(1);
      toast.success("Marked as read");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to mark as read");
    } finally {
      setMarkingId(null);
    }
  };

  // ── Delete single ──────────────────────────────────────────────
  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteNotification(id);
      const removed = data.items.find((x) => x.id === id);
      setData((d) => ({ ...d, items: d.items.filter((x) => x.id !== id), totalCount: d.totalCount - 1 }));
      if (removed && !removed.isRead) decrementUnread(1);
      toast.success("Notification deleted");
      setConfirmDelete(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete");
    } finally {
      setDeletingId(null);
    }
  };

  // ── Bulk mark selected as read ─────────────────────────────────
  const handleBulkRead = async () => {
    if (!selected.length) return;
    setBulkLoading(true);
    try {
      await markMultipleRead(selected);
      const unreadSelected = data.items.filter((x) => selected.includes(x.id) && !x.isRead).length;
      setData((d) => ({
        ...d,
        items: d.items.map((x) => selected.includes(x.id) ? { ...x, isRead: true } : x),
      }));
      decrementUnread(unreadSelected);
      setSelected([]);
      toast.success(`${selected.length} notification(s) marked as read`);
    } catch (err) {
      toast.error("Bulk mark failed");
    } finally {
      setBulkLoading(false);
    }
  };

  // ── Mark all as read ───────────────────────────────────────────
  const handleMarkAllRead = async () => {
    setAllReadLoading(true);
    try {
      await markAllRead();
      setData((d) => ({ ...d, items: d.items.map((x) => ({ ...x, isRead: true })) }));
      resetUnread();
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark all as read");
    } finally {
      setAllReadLoading(false);
    }
  };

  // ── Filter changes reset page ──────────────────────────────────
  const applyFilter = (key, val) => {
    setPage(1);
    if (key === "filterType") setFilterType(val);
    if (key === "filterRead") setFilterRead(val);
    if (key === "dateFrom")   setDateFrom(val);
    if (key === "dateTo")     setDateTo(val);
  };

  const paginationRange = () => {
    const range = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) range.push(p);
      else if (range[range.length - 1] !== "…") range.push("…");
    }
    return range;
  };

  return (
    <div className="notif-page">
      {/* Page header */}
      <div className="notif-page-header">
        <div>
          <h1><Bell size={22} /> Notifications</h1>
          <p>{data.totalCount} total • {data.items.filter((n) => !n.isRead).length} unread on this page</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleMarkAllRead}
          disabled={allReadLoading}
          style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
        >
          <CheckCheck size={16} />
          {allReadLoading ? "Marking…" : "Mark All as Read"}
        </button>
      </div>

      {/* Filters */}
      <div className="notif-filters">
        {/* Search */}
        <div className="notif-filter-group">
          <label className="notif-filter-label">Search</label>
          <div className="notif-search-wrap">
            <Search size={14} className="search-icon-abs" />
            <input
              className="notif-filter-input"
              placeholder="Search title or body…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Type */}
        <div className="notif-filter-group">
          <label className="notif-filter-label">Type</label>
          <select
            className="notif-filter-select"
            value={filterType}
            onChange={(e) => applyFilter("filterType", e.target.value)}
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>

        {/* Read status */}
        <div className="notif-filter-group">
          <label className="notif-filter-label">Status</label>
          <select
            className="notif-filter-select"
            value={filterRead}
            onChange={(e) => applyFilter("filterRead", e.target.value)}
          >
            <option value="">All</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </select>
        </div>

        {/* Date From */}
        <div className="notif-filter-group">
          <label className="notif-filter-label">From</label>
          <input
            type="date"
            className="notif-filter-input"
            value={dateFrom}
            onChange={(e) => applyFilter("dateFrom", e.target.value)}
          />
        </div>

        {/* Date To */}
        <div className="notif-filter-group">
          <label className="notif-filter-label">To</label>
          <input
            type="date"
            className="notif-filter-input"
            value={dateTo}
            onChange={(e) => applyFilter("dateTo", e.target.value)}
          />
        </div>

        {/* Clear filters */}
        {(filterType || filterRead || dateFrom || dateTo || search) && (
          <div className="notif-filter-group" style={{ justifyContent: "flex-end" }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearch(""); setFilterType(""); setFilterRead("");
                setDateFrom(""); setDateTo(""); setPage(1);
              }}
              style={{ alignSelf: "flex-end" }}
            >
              ✕ Clear
            </button>
          </div>
        )}
      </div>

      {/* Bulk action bar */}
      <div className="notif-bulk-bar">
        {selected.length > 0 ? (
          <>
            <span className="notif-selected-info">{selected.length} selected</span>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleBulkRead}
              disabled={bulkLoading}
              style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}
            >
              <Check size={14} />
              {bulkLoading ? "Marking…" : "Mark Selected as Read"}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelected([])}>
              Deselect All
            </button>
          </>
        ) : (
          <span className="notif-selected-info" style={{ opacity: 0.5 }}>
            Select rows to bulk action
          </span>
        )}
      </div>

      {/* Table */}
      <div className="notif-table-card">
        <div className="notif-table-wrapper">
          <table className="notif-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>
                  <input
                    type="checkbox"
                    checked={displayedItems.length > 0 && selected.length === displayedItems.length}
                    onChange={toggleAll}
                    style={{ accentColor: "var(--accent)", cursor: "pointer" }}
                  />
                </th>
                <th>Title</th>
                <th>Body</th>
                <th>Type</th>
                <th>Channel</th>
                <th>Sent At</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} cols={8} />)
              ) : displayedItems.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="notif-page-empty">
                      <div className="empty-icon"><BellOff size={40} style={{ opacity: 0.3 }} /></div>
                      <h3>No notifications found</h3>
                      <p>Try adjusting your filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedItems.map((n) => (
                  <tr key={n.id} className={!n.isRead ? "row-unread" : ""}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.includes(n.id)}
                        onChange={() => toggleSelect(n.id)}
                        style={{ accentColor: "var(--accent)", cursor: "pointer" }}
                      />
                    </td>
                    <td style={{ fontWeight: n.isRead ? 400 : 700, minWidth: 140 }}>
                      {n.title}
                    </td>
                    <td>
                      <div className="notif-body-cell" title={n.body}>{n.body}</div>
                    </td>
                    <td><TypeBadge type={n.type} /></td>
                    <td>
                      <span className="notif-channel-badge">
                        {n.channel?.replace("_", " ") ?? "—"}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.78rem", color: "var(--text)" }}>
                      <div>{timeAgo(n.sentAt)}</div>
                      <div style={{ fontSize: "0.7rem", opacity: 0.6 }}>{fmtDate(n.sentAt)}</div>
                    </td>
                    <td>
                      {n.isRead
                        ? <span className="notif-status-read">✓ Read</span>
                        : <span className="notif-status-unread">● Unread</span>
                      }
                    </td>
                    <td>
                      <div className="notif-row-actions">
                        {!n.isRead && (
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Mark as read"
                            onClick={() => handleMarkRead(n)}
                            disabled={markingId === n.id}
                            style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
                          >
                            <Check size={13} />
                            {markingId === n.id ? "…" : "Read"}
                          </button>
                        )}
                        <button
                          className="btn btn-danger btn-sm"
                          title="Delete"
                          onClick={() => setConfirmDelete(n.id)}
                          disabled={deletingId === n.id}
                          style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
                        >
                          <Trash2 size={13} />
                          {deletingId === n.id ? "…" : ""}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
              {paginationRange().map((p, i) =>
                p === "…" ? (
                  <span key={`e${i}`} style={{ padding: "0 4px", color: "var(--text)" }}>…</span>
                ) : (
                  <button key={p} className={`page-btn ${p === page ? "active" : ""}`} onClick={() => setPage(p)}>{p}</button>
                )
              )}
              <button className="page-btn" onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}>›</button>
              <button className="page-btn" onClick={() => setPage(totalPages)} disabled={page >= totalPages}>»</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="modal modal-sm">
            <div className="modal-header">
              <h2>🗑️ Delete Notification</h2>
              <button className="modal-close" onClick={() => setConfirmDelete(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--text-h)", fontSize: "0.875rem" }}>
                Are you sure you want to delete this notification? This cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(confirmDelete)}
                disabled={deletingId === confirmDelete}
              >
                {deletingId === confirmDelete ? "Deleting…" : "🗑️ Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
