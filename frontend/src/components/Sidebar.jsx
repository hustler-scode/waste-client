// src/components/Sidebar.jsx
import { useState, useContext } from "react";
import { NavLink } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  LayoutDashboard,
  User,
  PlusCircle,
  ClipboardList,
  Map,
  Navigation,
  History,
  Bell,
  MessageSquare,
  AlertTriangle,
  BarChart3,
  Truck,
  UserCheck,
  CalendarRange,
  Key,
  UserPlus,
  Users,
  ChevronDown,
  ChevronRight,
  Layers,
  LogOut,
  MapPin
} from "lucide-react";
import "../styles/Sidebar.css";

export default function Sidebar({ open }) {
  const { logout, hasPermission } = useContext(AuthContext);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pickupOpen, setPickupOpen] = useState(false);
  const [fleetOpen, setFleetOpen] = useState(false);
  const [routesOpen, setRoutesOpen] = useState(false);

  return (
    <aside className={`sidebar ${open ? "open" : "collapsed"}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <div className="logo-container">
          <span className="logo-icon">♻️</span>
          {open && <span className="logo-text">WCMS Portal</span>}
        </div>
      </div>

      <nav className="sidebar-nav">
        {/* SECTION: GENERAL */}
        <div className="nav-section">
          {open && <p className="nav-section-title">Overview</p>}
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <LayoutDashboard className="nav-icon" size={20} />
            {open && <span className="nav-label">Dashboard</span>}
          </NavLink>
        </div>

        {/* SECTION: PERSONAL */}
        <div className="nav-section">
          {open && <p className="nav-section-title">User Account</p>}
          <div className="sidebar-group">
            <button
              onClick={() => open && setProfileOpen(!profileOpen)}
              className={`submenu-toggle ${profileOpen ? "open" : ""}`}
              disabled={!open}
            >
              <User className="nav-icon" size={20} />
              {open && (
                <>
                  <span className="nav-label">User Profile</span>
                  {profileOpen ? (
                    <ChevronDown className="chevron" size={16} />
                  ) : (
                    <ChevronRight className="chevron" size={16} />
                  )}
                </>
              )}
            </button>
            {open && profileOpen && (
              <div className="submenu">
                <NavLink
                  to="/dashboard/profile"
                  className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                >
                  <span className="bullet"></span>
                  <span className="nav-label">Personal Info</span>
                </NavLink>
              </div>
            )}
          </div>
        </div>

        {/* SECTION: OPERATIONS */}
        <div className="nav-section">
          {open && <p className="nav-section-title">Operations</p>}
          
          {/* Pickup Group */}
          <div className="sidebar-group">
            <button
              onClick={() => open && setPickupOpen(!pickupOpen)}
              className={`submenu-toggle ${pickupOpen ? "open" : ""}`}
              disabled={!open}
            >
              <Truck className="nav-icon" size={20} />
              {open && (
                <>
                  <span className="nav-label">Pickup Requests</span>
                  {pickupOpen ? (
                    <ChevronDown className="chevron" size={16} />
                  ) : (
                    <ChevronRight className="chevron" size={16} />
                  )}
                </>
              )}
            </button>
            {open && pickupOpen && (
              <div className="submenu">
                <NavLink
                  to="/dashboard/pickup/request"
                  className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                >
                  <PlusCircle className="submenu-icon" size={16} />
                  <span className="nav-label">Request Pickup</span>
                </NavLink>
                <NavLink
                  to="/dashboard/pickup/list"
                  className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                >
                  <ClipboardList className="submenu-icon" size={16} />
                  <span className="nav-label">Pickup List</span>
                </NavLink>
              </div>
            )}
          </div>

          {/* Driver Routes */}
          <NavLink
            to="/dashboard/driver/routes"
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <Map className="nav-icon" size={20} />
            {open && <span className="nav-label">My Routes</span>}
          </NavLink>

          {/* Route Planning Group */}
          {hasPermission("canOptimizeRoutes") && (
            <div className="sidebar-group">
              <button
                onClick={() => open && setRoutesOpen(!routesOpen)}
                className={`submenu-toggle ${routesOpen ? "open" : ""}`}
                disabled={!open}
              >
                <Navigation className="nav-icon" size={20} />
                {open && (
                  <>
                    <span className="nav-label">Route Planning</span>
                    {routesOpen ? (
                      <ChevronDown className="chevron" size={16} />
                    ) : (
                      <ChevronRight className="chevron" size={16} />
                    )}
                  </>
                )}
              </button>
              {open && routesOpen && (
                <div className="submenu">
                  <NavLink
                    to="/dashboard/routes/optimization"
                    className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                  >
                    <span className="bullet"></span>
                    <span className="nav-label">Optimization Map</span>
                  </NavLink>
                  <NavLink
                    to="/dashboard/routes/history"
                    className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                  >
                    <History className="submenu-icon" size={16} />
                    <span className="nav-label">Route History</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SECTION: FLEET */}
        {(hasPermission("canManageTrucks") || hasPermission("canAssignTasks")) && (
          <div className="nav-section">
            {open && <p className="nav-section-title">Fleet Management</p>}
            <div className="sidebar-group">
              <button
                onClick={() => open && setFleetOpen(!fleetOpen)}
                className={`submenu-toggle ${fleetOpen ? "open" : ""}`}
                disabled={!open}
              >
                <Layers className="nav-icon" size={20} />
                {open && (
                  <>
                    <span className="nav-label">Fleet & Tasks</span>
                    {fleetOpen ? (
                      <ChevronDown className="chevron" size={16} />
                    ) : (
                      <ChevronRight className="chevron" size={16} />
                    )}
                  </>
                )}
              </button>
              {open && fleetOpen && (
                <div className="submenu">
                  {hasPermission("canManageTrucks") && (
                    <NavLink
                      to="/dashboard/fleet/trucks"
                      className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                    >
                      <Truck className="submenu-icon" size={16} />
                      <span className="nav-label">Truck List</span>
                    </NavLink>
                  )}
                  {hasPermission("canAssignTasks") && (
                    <>
                      <NavLink
                        to="/dashboard/fleet/trucks/assign"
                        className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                      >
                        <UserCheck className="submenu-icon" size={16} />
                        <span className="nav-label">Assign Driver</span>
                      </NavLink>
                      <NavLink
                        to="/dashboard/fleet/tasks"
                        className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                      >
                        <CalendarRange className="submenu-icon" size={16} />
                        <span className="nav-label">All Tasks</span>
                      </NavLink>
                    </>
                  )}
                  {(hasPermission("canAssignTasks") || hasPermission("canViewAllRequests")) && (
                    <NavLink
                      to="/dashboard/driver-tracking"
                      className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                    >
                      <MapPin className="submenu-icon" size={16} />
                      <span className="nav-label">Live Tracking</span>
                    </NavLink>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION: SYSTEM & ANALYTICS */}
        <div className="nav-section">
          {open && <p className="nav-section-title">System & Analytics</p>}
          
          <NavLink
            to="/dashboard/notifications"
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <Bell className="nav-icon" size={20} />
            {open && <span className="nav-label">Notifications</span>}
          </NavLink>

          {hasPermission("canManageFeedback") && (
            <NavLink
              to="/dashboard/feedback"
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <MessageSquare className="nav-icon" size={20} />
              {open && <span className="nav-label">Feedback</span>}
            </NavLink>
          )}

          {hasPermission("canViewIncidents") && (
            <NavLink
              to="/dashboard/incidents"
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <AlertTriangle className="nav-icon" size={20} />
              {open && <span className="nav-label">Incidents</span>}
            </NavLink>
          )}

          {hasPermission("canViewReports") && (
            <NavLink
              to="/dashboard/reports"
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <BarChart3 className="nav-icon" size={20} />
              {open && <span className="nav-label">Reports</span>}
            </NavLink>
          )}

          {hasPermission("canManageRoles") && (
            <NavLink
              to="/dashboard/roles"
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <Key className="nav-icon" size={20} />
              {open && <span className="nav-label">Role Management</span>}
            </NavLink>
          )}

          {/* User Settings Group */}
          {hasPermission("canManageUsers") && (
            <div className="sidebar-group">
              <button
                onClick={() => open && setSettingsOpen(!settingsOpen)}
                className={`submenu-toggle ${settingsOpen ? "open" : ""}`}
                disabled={!open}
              >
                <Users className="nav-icon" size={20} />
                {open && (
                  <>
                    <span className="nav-label">User Settings</span>
                    {settingsOpen ? (
                      <ChevronDown className="chevron" size={16} />
                    ) : (
                      <ChevronRight className="chevron" size={16} />
                    )}
                  </>
                )}
              </button>
              {open && settingsOpen && (
                <div className="submenu">
                  <NavLink
                    to="/dashboard/settings/register"
                    className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                  >
                    <UserPlus className="submenu-icon" size={16} />
                    <span className="nav-label">Register User</span>
                  </NavLink>
                  <NavLink
                    to="/dashboard/settings/users"
                    className={({ isActive }) => `submenu-item ${isActive ? "active" : ""}`}
                  >
                    <Users className="submenu-icon" size={16} />
                    <span className="nav-label">User List</span>
                  </NavLink>
                </div>
              )}
            </div>
          )}
        </div>
        {/* SECTION: BOTTOM / LOGOUT */}
        <div className="nav-section" style={{ marginTop: "auto", paddingTop: "20px", borderTop: "1px solid var(--border)", paddingBottom: "20px" }}>
          <button 
            onClick={logout} 
            className="nav-item" 
            style={{ width: "100%", background: "none", border: "none", color: "#ef4444", cursor: "pointer", textAlign: "left" }}
          >
            <LogOut className="nav-icon" size={20} />
            {open && <span className="nav-label">Logout</span>}
          </button>
        </div>
      </nav>
    </aside>
  );
}
