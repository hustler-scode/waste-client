// src/components/Header.jsx
import NotificationBell from "./notifications/NotificationBell";

export default function Header({ toggleSidebar }) {
    return (
      <header className="header">
        <button className="menu-toggle" onClick={toggleSidebar}>☰</button>
        <div className="header-right" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <NotificationBell />
          <div className="user-profile">👤</div>
        </div>
      </header>
    );
  }
  