import { useState } from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider,
  IconButton,
} from "@mui/material";

import {
  Dashboard as DashboardIcon,
  People as MemberIcon,
  CardMembership as MembershipIcon,
  Business as BranchIcon,
  Badge as EmployeeIcon,
  AdminPanelSettings as RoleIcon,
  FitnessCenter as WorkoutIcon,
  RestaurantMenu as DietIcon,
  QrCodeScanner as AttendanceIcon,
  Payments as PaymentIcon,
  ReceiptLong as ExpenseIcon,
  Inventory as InventoryIcon,
  LocalShipping as SupplierIcon,
  Fastfood as FoodIcon,
  ShowChart as ProgressIcon,
  Assessment as ReportIcon,
  Campaign as NotificationIcon,
  Settings as SettingIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const drawerWidth = 260;

const menuItems = [
  { title: "Dashboard", icon: <DashboardIcon />, path: "/dashboard", permission: "DASHBOARD_VIEW" },
  { title: "Members", icon: <MemberIcon />, path: "/members", permission: "MEMBER_VIEW" },
  { title: "Memberships", icon: <MembershipIcon />, path: "/memberships", permission: "MEMBERSHIP_VIEW" },
  { title: "Branches", icon: <BranchIcon />, path: "/branches", permission: "BRANCH_VIEW" },
  { title: "Employees", icon: <EmployeeIcon />, path: "/employees", permission: "USER_VIEW" },
  { title: "Roles & Permissions", icon: <RoleIcon />, path: "/roles", permission: "ROLE_VIEW" },
  { title: "Workouts", icon: <WorkoutIcon />, path: "/workouts", permission: "WORKOUT_VIEW" },
  { title: "Diet Plans", icon: <DietIcon />, path: "/diets", permission: "DIET_VIEW" },
  { title: "Attendance & Check-in", icon: <AttendanceIcon />, path: "/attendance", permission: "ATTENDANCE_VIEW" },
  { title: "Payments & Fees", icon: <PaymentIcon />, path: "/payments", permission: "PAYMENT_VIEW" },
  { title: "Expenses", icon: <ExpenseIcon />, path: "/expenses", permission: "EXPENSE_VIEW" },
  { title: "Products & Inventory", icon: <InventoryIcon />, path: "/inventory", permission: "INVENTORY_VIEW" },
  { title: "Suppliers", icon: <SupplierIcon />, path: "/suppliers", permission: "SUPPLIER_VIEW" },
  { title: "Food Database", icon: <FoodIcon />, path: "/food", permission: "FOOD_VIEW" },
  { title: "Progress Tracking", icon: <ProgressIcon />, path: "/progress", permission: "PROGRESS_VIEW" },
  { title: "Reports", icon: <ReportIcon />, path: "/reports", permission: "REPORT_VIEW" },
  { title: "Gym Settings", icon: <SettingIcon />, path: "/settings", permission: "SETTINGS_VIEW" },
  { title: "My Profile", icon: <ProfileIcon />, path: "/profile", permission: null },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user, hasPermission } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const visibleMenuItems = menuItems.filter(
    (item) => !item.permission || (typeof hasPermission === "function" && hasPermission(item.permission))
  );

  const drawer = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#0F172A",
        color: "#fff",
      }}
    >
      <Toolbar sx={{ justifyContent: "center", py: 2 }}>
        <WorkoutIcon sx={{ mr: 1.5, color: "#10B981", fontSize: 28 }} />
        <Box>
          <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
            FitCoach ERP
          </Typography>
          <Typography variant="caption" color="#94A3B8" sx={{ letterSpacing: 0.5 }}>
            {user?.gym?.gymName || "Gym Admin ERP"}
          </Typography>
        </Box>
      </Toolbar>

      <Divider sx={{ borderColor: "#334155" }} />

      <Box sx={{ flexGrow: 1, overflowY: "auto", py: 1 }}>
        <List>
          {visibleMenuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItemButton
                key={item.title}
                selected={isActive}
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{
                  mx: 1.5,
                  my: 0.2,
                  borderRadius: 2,
                  "&.Mui-selected": {
                    bgcolor: "#10B981",
                    color: "#fff",
                    "&:hover": {
                      bgcolor: "#059669",
                    },
                    "& .MuiListItemIcon-root": {
                      color: "#fff",
                    },
                  },
                  "&:hover": {
                    bgcolor: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                <ListItemIcon sx={{ color: isActive ? "#fff" : "#94A3B8", minWidth: 38 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: 13.5,
                    fontWeight: isActive ? 600 : 400,
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>


      <Divider sx={{ borderColor: "#334155" }} />

      <Box sx={{ p: 1.5 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            color: "#EF4444",
            "&:hover": { bgcolor: "rgba(239, 68, 68, 0.12)" },
          }}
        >
          <ListItemIcon sx={{ color: "#EF4444", minWidth: 38 }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText
            primary="Logout"
            primaryTypographyProps={{ fontSize: 13.5, fontWeight: 600 }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <>
      <IconButton
        color="inherit"
        edge="start"
        onClick={() => setMobileOpen(true)}
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          top: 12,
          left: 12,
          zIndex: 2000,
          bgcolor: "#fff",
          boxShadow: 2,
        }}
      >
        <MenuIcon />
      </IconButton>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: drawerWidth,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "none",
          },
        }}
        open
      >
        {drawer}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Sidebar;
