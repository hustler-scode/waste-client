// src/components/notifications/NotificationBell.jsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, Trash2, BellOff } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useNotifications } from "../../context/NotificationContext";
import { markAsRead, markAllRead, deleteNotification } from "../../api/notification";
import "../../styles/Notifications.css";

const TYPE_ICONS = {
  announcement: "📢",
  warning:      "⚠️",
  task:         "📋",
  success:      "✅",
  info:         "ℹ️",
};

function TypeBadge({ type }) {
  const t = type?.toLowerCase() ?? "info";
  return (
    <span className={`notif-type-badge notif-type-${t}`}>
      {TYPE_ICONS[t] ?? "🔔"} {t}
    </span>
  );
}

function SkeletonItem() {
  return (
    <div className="notif-skeleton">
      <div className="sk sk-circle" />
      <div style={{ flex: 1 }}>
        <div className="sk sk-line-lg" />
        <div className="sk sk-line-sm" />
      </div>
    </div>
  );
}

function timeAgo(dateStr) {
  if (!dateStr) return "";
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return "";
  }
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const {
    unreadCount, bellItems, bellLoading,
    markBellItemRead, removeBellItem,
    refreshBellItems, refreshUnreadCount, resetUnread,
  } = useNotifications();

  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      refreshBellItems();
      refreshUnreadCount();
    }
  };

  const handleMarkRead = async (e, id) => {
    e.stopPropagation();
    try {
      await markAsRead(id);
      markBellItemRead(id);
    } catch { /* silently */ }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteNotification(id);
      removeBellItem(id);
    } catch { /* silently */ }
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      resetUnread();
      refreshBellItems();
    } catch { /* silently */ }
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate("/dashboard/notifications");
  };

  return (
    <div className="notif-bell-wrapper" ref={wrapRef}>
      {/* Bell button */}
      <button
        className={`notif-bell-btn ${unreadCount > 0 ? "has-unread" : ""}`}
        onClick={handleOpen}
        title="Notifications"
        aria-label={`${unreadCount} unread notifications`}
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="notif-badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="notif-dropdown">
          {/* Header */}
          <div className="notif-dropdown-header">
            <h3>
              <Bell size={16} />
              Notifications
              {unreadCount > 0 && (
                <span className="notif-badge" style={{ position: "static", fontSize: "0.7rem" }}>
                  {unreadCount}
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button className="notif-mark-all-btn" onClick={handleMarkAll}>
                ✓ Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="notif-dropdown-list">
            {bellLoading ? (
              Array.from({ length: 4 }).map((_, i) => <SkeletonItem key={i} />)
            ) : bellItems.length === 0 ? (
              <div className="notif-empty">
                <BellOff size={36} />
                <p>You're all caught up!</p>
              </div>
            ) : (
              bellItems.map((n) => (
                <div key={n.id} className={`notif-item ${!n.isRead ? "unread" : ""}`}>
                  <div className="notif-item-icon">{TYPE_ICONS[n.type?.toLowerCase()] ?? "🔔"}</div>
                  <div className="notif-item-content">
                    <div className="notif-item-title">{n.title}</div>
                    <div className="notif-item-body">{n.body}</div>
                    <div className="notif-item-meta">
                      <span className="notif-time">{timeAgo(n.sentAt)}</span>
                      <TypeBadge type={n.type} />
                    </div>
                  </div>
                  <div className="notif-item-actions">
                    {!n.isRead && (
                      <button
                        className="notif-action-btn read"
                        title="Mark as read"
                        onClick={(e) => handleMarkRead(e, n.id)}
                      >
                        <Check size={13} />
                      </button>
                    )}
                    <button
                      className="notif-action-btn danger"
                      title="Delete"
                      onClick={(e) => handleDelete(e, n.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="notif-dropdown-footer">
            <button
              onClick={handleViewAll}
              className="notif-view-all-link"
              style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              View All Notifications →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
