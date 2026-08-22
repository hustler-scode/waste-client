// src/pages/Dashboard.jsx
import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import PersonalInfo from "../components/PersonalInfo";
import RegisterUser from "../components/RegisterUser";
import RegisteredUsers from "../components/RegisteredUsers";
import RequestPickup from "../components/RequestPickup";
import PickupList from "../components/PickupList";
import PickupDetails from "../components/PickupDetails";
import TruckList from "../components/TruckList";
import TruckDetails from "../components/TruckDetails";
import AssignDriver from "../components/AssignDriver";
import AllTasks from "../components/AllTasks";
import TaskDetails from "../components/TaskDetails";
import DriverDashboard from "../components/DriverDashboard";
import DashboardHome from "./DashboardHome";
import RouteOptimizationPage from "./RouteOptimizationPage";
import RouteHistoryPage from "./RouteHistoryPage";
import RolesPage from "./RolesPage";
import RoleDetailPage from "./RoleDetailPage";
import NotificationsPage from "./NotificationsPage";
import FeedbackPage from "./FeedbackPage";
import IncidentPage from "./IncidentPage";
import ReportPage from "./ReportPage";
import LiveDriverMap from "./LiveDriverMap";
import "../styles/Dashboard.css";


export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="dashboard-container">
      <Sidebar open={sidebarOpen} />
      <div className="main-content">
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <div className="content-area">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="profile" element={<PersonalInfo />} />
            <Route path="settings/register" element={<RegisterUser />} />
            <Route path="settings/users" element={<RegisteredUsers />} />
            <Route path="pickup/request" element={<RequestPickup />} />
            <Route path="pickup/list" element={<PickupList />} />
            <Route path="pickup/:id" element={<PickupDetails />} />
            <Route path="fleet/trucks" element={<TruckList />} />
            <Route path="fleet/trucks/:id" element={<TruckDetails />} />
            <Route path="fleet/trucks/assign" element={<AssignDriver />} />
            <Route path="fleet/tasks" element={<AllTasks />} />
            <Route path="fleet/tasks/:id" element={<TaskDetails />} />
            <Route path="driver/routes" element={<DriverDashboard />} />
            <Route path="routes/optimization" element={<RouteOptimizationPage />} />
            <Route path="routes/history" element={<RouteHistoryPage />} />
            <Route path="roles" element={<RolesPage />} />
            <Route path="roles/:id" element={<RoleDetailPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="feedback" element={<FeedbackPage />} />
            <Route path="incidents" element={<IncidentPage />} />
            <Route path="reports" element={<ReportPage />} />
            <Route path="driver-tracking" element={<LiveDriverMap />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
