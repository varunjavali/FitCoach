import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import GymsPage from "../pages/gyms/GymsPage";
import SubscriptionsPage from "../pages/subscriptions/SubscriptionsPage";
import ErpPaymentsPage from "../pages/revenue/ErpPaymentsPage";
import SupportPage from "../pages/support/SupportPage";
import CloudPage from "../pages/cloud/CloudPage";
import LicensesPage from "../pages/licenses/LicensesPage";
import NotificationsPage from "../pages/notifications/NotificationsPage";
import ReportsPage from "../pages/reports/ReportsPage";
import AuditLogsPage from "../pages/audit/AuditLogsPage";
import SettingsPage from "../pages/settings/SettingsPage";
import ProfilePage from "../pages/profile/ProfilePage";
import BranchRequestsPage from "../pages/branches/BranchRequestsPage";

import PrivateRoute from "./PrivateRoute";
import MainLayout from "../components/layout/MainLayout";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/gyms" element={<GymsPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/payments" element={<ErpPaymentsPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/cloud" element={<CloudPage />} />
          <Route path="/licenses" element={<LicensesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/audit-logs" element={<AuditLogsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/branch-requests" element={<BranchRequestsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;