import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Box, Typography, Button } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useNavigate } from "react-router-dom";

const AccessDenied = () => {
  const navigate = useNavigate();
  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        p: 4,
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          bgcolor: "#FEF2F2",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 1,
        }}
      >
        <LockOutlinedIcon sx={{ color: "#EF4444", fontSize: 36 }} />
      </Box>
      <Typography variant="h5" fontWeight={700} color="#1E293B">
        Access Denied
      </Typography>
      <Typography variant="body2" color="text.secondary" textAlign="center" maxWidth={360}>
        You don't have permission to view this page. Please contact your administrator to request access.
      </Typography>
      <Button
        variant="outlined"
        size="small"
        onClick={() => navigate(-1)}
        sx={{ mt: 1, borderColor: "#CBD5E1", color: "#64748B" }}
      >
        Go Back
      </Button>
    </Box>
  );
};

const PermissionGuard = ({ permission }) => {
  const { hasPermission, isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Still loading user / permissions from server — don't block yet
  if (!user) {
    return null;
  }

  if (permission && !hasPermission(permission)) {
    return <AccessDenied />;
  }

  return <Outlet />;
};

export default PermissionGuard;
