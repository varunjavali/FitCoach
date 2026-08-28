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
  FitnessCenter as GymIcon,
  CardMembership as PlanIcon,
  ReceiptLong as InvoiceIcon,
  ConfirmationNumber as TicketIcon,
  CloudQueue as CloudIcon,
  VpnKey as LicenseIcon,
  Campaign as NotificationIcon,
  Assessment as ReportIcon,
  History as AuditIcon,
  Settings as SettingIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  Business as BranchIcon,
} from "@mui/icons-material";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const drawerWidth = 260;

const menuItems = [
  { title: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
  { title: "Gym Management", icon: <GymIcon />, path: "/gyms" },
  { title: "Branch Requests", icon: <BranchIcon />, path: "/branch-requests" },
  { title: "Subscriptions & Plans", icon: <PlanIcon />, path: "/subscriptions" },
  { title: "ERP Payments & Invoices", icon: <InvoiceIcon />, path: "/payments" },
  { title: "Support Center", icon: <TicketIcon />, path: "/support" },
  { title: "Cloud Management", icon: <CloudIcon />, path: "/cloud" },
  { title: "Licenses", icon: <LicenseIcon />, path: "/licenses" },
  { title: "Notifications", icon: <NotificationIcon />, path: "/notifications" },
  { title: "Reports & Analytics", icon: <ReportIcon />, path: "/reports" },
  { title: "Audit Logs", icon: <AuditIcon />, path: "/audit-logs" },
  { title: "System Settings", icon: <SettingIcon />, path: "/settings" },
  { title: "Profile", icon: <ProfileIcon />, path: "/profile" },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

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
      <Toolbar
        sx={{
          justifyContent: "center",
          py: 2,
        }}
      >
        <GymIcon
          sx={{
            mr: 1.5,
            color: "#3B82F6",
            fontSize: 28,
          }}
        />
        <Box>
          <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
            FitCoach ERP
          </Typography>
          <Typography variant="caption" color="#94A3B8" sx={{ letterSpacing: 0.5 }}>
            SaaS Platform Owner
          </Typography>
        </Box>
      </Toolbar>

      <Divider sx={{ borderColor: "#334155" }} />

      <Box sx={{ flexGrow: 1, overflowY: "auto", py: 1 }}>
        <List>
          {menuItems.map((item) => {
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
                  my: 0.3,
                  borderRadius: 2,
                  "&.Mui-selected": {
                    bgcolor: "#2563EB",
                    color: "#fff",
                    "&:hover": {
                      bgcolor: "#1D4ED8",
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
                <ListItemIcon
                  sx={{
                    color: isActive ? "#fff" : "#94A3B8",
                    minWidth: 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: 14,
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
            "&:hover": {
              bgcolor: "rgba(239, 68, 68, 0.12)",
            },
          }}
        >
          <ListItemIcon sx={{ color: "#EF4444", minWidth: 40 }}>
            <LogoutIcon />
          </ListItemIcon>

          <ListItemText
            primary="Logout"
            primaryTypographyProps={{
              fontSize: 14,
              fontWeight: 600,
            }}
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
          "& .MuiDrawer-paper": {
            width: drawerWidth,
          },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Sidebar;