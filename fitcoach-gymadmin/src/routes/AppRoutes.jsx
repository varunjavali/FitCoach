import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import PermissionGuard from "./PermissionGuard";
import MainLayout from "../components/layout/MainLayout";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "../context/AuthContext";

// Lazy-loaded pages for code splitting
const Login = lazy(() => import("../pages/auth/Login"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const MembersPage = lazy(() => import("../pages/members/MembersPage"));
const MembershipsPage = lazy(() => import("../pages/memberships/MembershipsPage"));
const BranchesPage = lazy(() => import("../pages/branches/BranchesPage"));
const EmployeesPage = lazy(() => import("../pages/employees/EmployeesPage"));
const RolesPage = lazy(() => import("../pages/roles/RolesPage"));
const WorkoutsPage = lazy(() => import("../pages/workouts/WorkoutsPage"));
const DietsPage = lazy(() => import("../pages/diets/DietsPage"));
const AttendancePage = lazy(() => import("../pages/attendance/AttendancePage"));
const PaymentsPage = lazy(() => import("../pages/payments/PaymentsPage"));
const ExpensesPage = lazy(() => import("../pages/expenses/ExpensesPage"));
const InventoryPage = lazy(() => import("../pages/inventory/InventoryPage"));
const SuppliersPage = lazy(() => import("../pages/suppliers/SuppliersPage"));
const FoodPage = lazy(() => import("../pages/food/FoodPage"));
const ProgressPage = lazy(() => import("../pages/progress/ProgressPage"));
const ReportsPage = lazy(() => import("../pages/reports/ReportsPage"));
const NotificationsPage = lazy(() => import("../pages/notifications/NotificationsPage"));
const SettingsPage = lazy(() => import("../pages/settings/SettingsPage"));
const ProfilePage = lazy(() => import("../pages/profile/ProfilePage"));

const PageLoader = () => (
  <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
    <CircularProgress sx={{ color: "#10B981" }} />
  </Box>
);

// Navigate to the first page the user actually has access to
const PAGE_ORDER = [
  { path: "/dashboard", permission: "DASHBOARD_VIEW" },
  { path: "/members", permission: "MEMBER_VIEW" },
  { path: "/attendance", permission: "ATTENDANCE_VIEW" },
  { path: "/payments", permission: "PAYMENT_VIEW" },
  { path: "/memberships", permission: "MEMBERSHIP_VIEW" },
  { path: "/branches", permission: "BRANCH_VIEW" },
  { path: "/employees", permission: "USER_VIEW" },
  { path: "/roles", permission: "ROLE_VIEW" },
  { path: "/workouts", permission: "WORKOUT_VIEW" },
  { path: "/diets", permission: "DIET_VIEW" },
  { path: "/expenses", permission: "EXPENSE_VIEW" },
  { path: "/inventory", permission: "INVENTORY_VIEW" },
  { path: "/suppliers", permission: "SUPPLIER_VIEW" },
  { path: "/food", permission: "FOOD_VIEW" },
  { path: "/progress", permission: "PROGRESS_VIEW" },
  { path: "/reports", permission: "REPORT_VIEW" },
  { path: "/settings", permission: "SETTINGS_VIEW" },
  { path: "/profile", permission: null },
];

const SmartRedirect = () => {
  const { hasPermission, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const landing = PAGE_ORDER.find((p) => !p.permission || hasPermission(p.permission));
  return <Navigate to={landing ? landing.path : "/profile"} replace />;
};

const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<PrivateRoute />}>
          <Route element={<MainLayout />}>
            <Route element={<PermissionGuard permission="DASHBOARD_VIEW" />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            <Route element={<PermissionGuard permission="MEMBER_VIEW" />}>
              <Route path="/members" element={<MembersPage />} />
            </Route>

            <Route element={<PermissionGuard permission="MEMBERSHIP_VIEW" />}>
              <Route path="/memberships" element={<MembershipsPage />} />
            </Route>

            <Route element={<PermissionGuard permission="BRANCH_VIEW" />}>
              <Route path="/branches" element={<BranchesPage />} />
            </Route>

            <Route element={<PermissionGuard permission="USER_VIEW" />}>
              <Route path="/employees" element={<EmployeesPage />} />
            </Route>

            <Route element={<PermissionGuard permission="ROLE_VIEW" />}>
              <Route path="/roles" element={<RolesPage />} />
            </Route>

            <Route element={<PermissionGuard permission="WORKOUT_VIEW" />}>
              <Route path="/workouts" element={<WorkoutsPage />} />
            </Route>

            <Route element={<PermissionGuard permission="DIET_VIEW" />}>
              <Route path="/diets" element={<DietsPage />} />
            </Route>

            <Route element={<PermissionGuard permission="ATTENDANCE_VIEW" />}>
              <Route path="/attendance" element={<AttendancePage />} />
            </Route>

            <Route element={<PermissionGuard permission="PAYMENT_VIEW" />}>
              <Route path="/payments" element={<PaymentsPage />} />
            </Route>

            <Route element={<PermissionGuard permission="EXPENSE_VIEW" />}>
              <Route path="/expenses" element={<ExpensesPage />} />
            </Route>

            <Route element={<PermissionGuard permission="INVENTORY_VIEW" />}>
              <Route path="/inventory" element={<InventoryPage />} />
            </Route>

            <Route element={<PermissionGuard permission="SUPPLIER_VIEW" />}>
              <Route path="/suppliers" element={<SuppliersPage />} />
            </Route>

            <Route element={<PermissionGuard permission="FOOD_VIEW" />}>
              <Route path="/food" element={<FoodPage />} />
            </Route>

            <Route element={<PermissionGuard permission="PROGRESS_VIEW" />}>
              <Route path="/progress" element={<ProgressPage />} />
            </Route>

            <Route element={<PermissionGuard permission="REPORT_VIEW" />}>
              <Route path="/reports" element={<ReportsPage />} />
            </Route>

            <Route element={<PermissionGuard permission="NOTIFICATION_VIEW" />}>
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>

            <Route element={<PermissionGuard permission="SETTINGS_VIEW" />}>
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="/" element={<SmartRedirect />} />
        <Route path="*" element={<SmartRedirect />} />
      </Routes>
    </Suspense>
  );
};


export default AppRoutes;

