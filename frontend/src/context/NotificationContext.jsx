// src/context/NotificationContext.jsx
import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import { getMyNotifications, getUnreadCount } from "../api/notification";
import { startConnection, stopConnection, onNotification } from "../services/signalrService";

const NotificationContext = createContext(null);

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationProvider");
  return ctx;
}

const BELL_PAGE_SIZE = 8;

export function NotificationProvider({ children }) {
  const [unreadCount, setUnreadCount]         = useState(0);
  const [bellItems, setBellItems]             = useState([]);   // latest for dropdown
  const [bellLoading, setBellLoading]         = useState(false);
  const token = localStorage.getItem("token");
  const mounted = useRef(true);

  // ── fetch unread count ──────────────────────────────────────────
  const refreshUnreadCount = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getUnreadCount();
      if (mounted.current) setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // silently fail – user may not be logged in
    }
  }, [token]);

  // ── fetch latest notifications for bell dropdown ────────────────
  const refreshBellItems = useCallback(async () => {
    if (!token) return;
    setBellLoading(true);
    try {
      const data = await getMyNotifications({ page: 1, pageSize: BELL_PAGE_SIZE });
      if (mounted.current) setBellItems(data.items ?? []);
    } catch {
      // silently fail
    } finally {
      if (mounted.current) setBellLoading(false);
    }
  }, [token]);

  // ── mark a single item as read locally (optimistic) ────────────
  const markBellItemRead = useCallback((id) => {
    setBellItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }, []);

  // ── remove item from bell list (optimistic) ─────────────────────
  const removeBellItem = useCallback((id) => {
    setBellItems((prev) => {
      const removed = prev.find((n) => n.id === id);
      if (removed && !removed.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
      return prev.filter((n) => n.id !== id);
    });
  }, []);

  // ── decrement count (used by full page actions) ─────────────────
  const decrementUnread = useCallback((by = 1) => {
    setUnreadCount((c) => Math.max(0, c - by));
  }, []);

  const resetUnread = useCallback(() => setUnreadCount(0), []);

  // ── SignalR real-time ───────────────────────────────────────────
  useEffect(() => {
    if (!token) return;

    startConnection();

    const unsub = onNotification((notification) => {
      if (!mounted.current) return;

      // Update bell list
      setBellItems((prev) => {
        const next = [notification, ...prev].slice(0, BELL_PAGE_SIZE);
        return next;
      });

      // Increment badge
      setUnreadCount((c) => c + 1);

      // Show toast
      toast.custom(
        (t) => (
          <div
            className={`notif-toast ${t.visible ? "notif-toast-enter" : "notif-toast-exit"}`}
            onClick={() => toast.dismiss(t.id)}
          >
            <div className="notif-toast-icon">
              {typeIcon(notification.type)}
            </div>
            <div className="notif-toast-body">
              <div className="notif-toast-title">{notification.title}</div>
              <div className="notif-toast-text">{notification.body}</div>
            </div>
            <button className="notif-toast-close">×</button>
          </div>
        ),
        { duration: 5000, position: "top-right" }
      );
    });

    return () => {
      unsub();
    };
  }, [token]);

  // ── initial load ────────────────────────────────────────────────
  useEffect(() => {
    mounted.current = true;
    refreshUnreadCount();
    refreshBellItems();
    return () => { mounted.current = false; };
  }, [refreshUnreadCount, refreshBellItems]);

  return (
    <NotificationContext.Provider
      value={{
        unreadCount,
        bellItems,
        bellLoading,
        refreshUnreadCount,
        refreshBellItems,
        markBellItemRead,
        removeBellItem,
        decrementUnread,
        resetUnread,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

function typeIcon(type) {
  const map = {
    announcement: "📢",
    warning:      "⚠️",
    task:         "📋",
    success:      "✅",
    info:         "ℹ️",
  };
  return map[type?.toLowerCase()] ?? "🔔";
}
