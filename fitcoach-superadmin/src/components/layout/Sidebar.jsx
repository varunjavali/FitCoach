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
  Dashboard,
  FitnessCenter,
  Business,
  Apartment,
  People,
  CardMembership,
  Payments,
  Assessment,
  Settings,
  Person,
  Logout,
  Menu,
} from "@mui/icons-material";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const drawerWidth = 260;

const menuItems = [
  {
    title: "Dashboard",
    icon: <Dashboard />,
    path: "/dashboard",
  },
  {
    title: "Plans",
    icon: <CardMembership />,
    path: "/plans",
  },
  {
    title: "Gyms",
    icon: <FitnessCenter />,
    path: "/gyms",
  },
  {
    title: "Branches",
    icon: <Business />,
    path: "/branches",
  },
  {
    title: "Users",
    icon: <People />,
    path: "/users",
  },
  {
    title: "Subscriptions",
    icon: <Apartment />,
    path: "/subscriptions",
  },
  {
    title: "Revenue",
    icon: <Payments />,
    path: "/revenue",
  },
  {
    title: "Reports",
    icon: <Assessment />,
    path: "/reports",
  },
  {
    title: "Settings",
    icon: <Settings />,
    path: "/settings",
  },
  {
    title: "Profile",
    icon: <Person />,
    path: "/profile",
  },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { logout } = useAuth();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const drawer = (
    <Box
      sx={{
        height: "100%",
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
        <FitnessCenter
          sx={{
            mr: 1,
            color: "#3B82F6",
          }}
        />

        <Typography
          variant="h6"
          fontWeight="bold"
        >
          FitCoach ERP
        </Typography>
      </Toolbar>

      <Divider
        sx={{
          borderColor: "#334155",
        }}
      />

      <List sx={{ mt: 1 }}>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.title}
            selected={
              location.pathname === item.path
            }
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
          >
            <ListItemIcon
              sx={{
                color: "#fff",
                minWidth: 40,
              }}
            >
              {item.icon}
            </ListItemIcon>

            <ListItemText
              primary={item.title}
            />
          </ListItemButton>
        ))}
      </List>

      <Divider
        sx={{
          borderColor: "#334155",
          mt: 2,
        }}
      />

      <List>
        <ListItemButton
          onClick={handleLogout}
        >
          <ListItemIcon
            sx={{
              color: "#fff",
            }}
          >
            <Logout />
          </ListItemIcon>

          <ListItemText
            primary="Logout"
          />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <>
      {/* Mobile Menu */}

      <IconButton
        color="inherit"
        edge="start"
        onClick={() =>
          setMobileOpen(true)
        }
        sx={{
          display: {
            xs: "block",
            md: "none",
          },
          position: "fixed",
          top: 12,
          left: 12,
          zIndex: 2000,
          bgcolor: "#fff",
          boxShadow: 2,
        }}
      >
        <Menu />
      </IconButton>

      {/* Desktop */}

      <Drawer
        variant="permanent"
        sx={{
          display: {
            xs: "none",
            md: "block",
          },
          width: drawerWidth,

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
        open
      >
        {drawer}
      </Drawer>

      {/* Mobile */}

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() =>
          setMobileOpen(false)
        }
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: {
            xs: "block",
            md: "none",
          },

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