import { Box, AppBar, Toolbar, Typography, Avatar, IconButton, Stack, Chip } from "@mui/material";
import { Outlet } from "react-router-dom";
import { Notifications as NotifIcon } from "@mui/icons-material";
import Sidebar from "./Sidebar";
import { useAuth } from "../../context/AuthContext";

const drawerWidth = 260;

const MainLayout = () => {
  const { user } = useAuth();

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F1F5F9" }}>
      {/* Sidebar */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Sidebar />
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Navbar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "#fff",
            borderBottom: "1px solid #E2E8F0",
            color: "#0F172A",
          }}
        >
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="#0F172A">
                {user?.gym?.gymName || "Gym Admin Portal"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.fullName || "Gym Admin"}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Chip
                label={user?.role?.name || "Gym Admin"}
                size="small"
                sx={{ bgcolor: "#F0FDF4", color: "#15803D", fontWeight: 600 }}
              />
              <IconButton size="small">
                <NotifIcon />
              </IconButton>
              <Avatar
                sx={{ width: 36, height: 36, bgcolor: "#10B981", fontSize: 14, fontWeight: 700 }}
              >
                {user?.fullName?.[0] || "G"}
              </Avatar>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Page Content */}
        <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
