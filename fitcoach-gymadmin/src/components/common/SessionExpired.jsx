import React, { useEffect } from "react";
import { Box, Typography, Button, Alert, AlertTitle } from "@mui/material";
import { Lock as LockIcon, Login as LoginIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";

const styles = {
    root: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        textAlign: "center",
        p: 4,
    },
    iconCircle: {
        width: 72,
        height: 72,
        borderRadius: "50%",
        bgcolor: "warning.light",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 2,
    },
    icon: { fontSize: 36, color: "warning.main" },
    description: { mt: 1, maxWidth: 400 },
    actions: { mt: 3, display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" },
};

const SessionExpired = ({
    title = "Session Expired",
    message = "Your session has expired. Please log in again to continue.",
    onLogin,
    onRefresh,
    loginText = "Log In Again",
    refreshText = "Refresh Page",
    redirectDelay = 0,
    preserveDestination = true,
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (redirectDelay > 0) {
            const timer = setTimeout(() => {
                handleLogin();
            }, redirectDelay);
            return () => clearTimeout(timer);
        }
    }, [redirectDelay]);

    const handleLogin = () => {
        // Clear any remaining auth data
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (onLogin) {
            onLogin();
        } else if (preserveDestination && location.pathname !== "/login") {
            // Store the intended destination
            sessionStorage.setItem("redirectAfterLogin", location.pathname + location.search);
            navigate("/login", { replace: true });
        } else {
            navigate("/login", { replace: true });
        }
    };

    const handleRefresh = () => {
        if (onRefresh) {
            onRefresh();
        } else {
            window.location.reload();
        }
    };

    return (
        <Box sx={styles.root}>
            <Box sx={styles.iconCircle}>
                <LockIcon sx={styles.icon} />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
                {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={styles.description}>
                {message}
            </Typography>

            {redirectDelay > 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Redirecting to login in {Math.ceil(redirectDelay / 1000)} seconds...
                </Typography>
            )}

            <Box sx={styles.actions}>
                <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={handleRefresh}
                >
                    {refreshText}
                </Button>
                <Button
                    variant="contained"
                    startIcon={<LoginIcon />}
                    onClick={handleLogin}
                >
                    {loginText}
                </Button>
            </Box>
        </Box>
    );
};

// Banner notification for session expiring soon
export const SessionExpiringBanner = ({
    onExtend,
    onLogin,
    secondsRemaining = 60,
    extendText = "Extend Session",
    loginText = "Log In Again"
}) => {
    return (
        <Alert
            severity="warning"
            sx={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1400,
                borderRadius: 0,
                mb: 0,
                py: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                flexWrap: "wrap",
            }}
            action={
                <Box sx={{ display: "flex", gap: 1 }}>
                    <Button size="small" variant="outlined" color="inherit" onClick={onExtend}>
                        {extendText}
                    </Button>
                    <Button size="small" variant="contained" color="inherit" onClick={onLogin}>
                        {loginText}
                    </Button>
                </Box>
            }
        >
            <LockIcon />
            <AlertTitle>Session Expiring Soon</AlertTitle>
            Your session will expire in {secondsRemaining} seconds. Extend your session or log in again.
        </Alert>
    );
};

// Hook for handling session expiry globally
export const useSessionExpiry = (onSessionExpired) => {
    useEffect(() => {
        const handleSessionExpired = () => {
            if (onSessionExpired) {
                onSessionExpired();
            }
        };

        window.addEventListener("session-expired", handleSessionExpired);
        return () => window.removeEventListener("session-expired", handleSessionExpired);
    }, [onSessionExpired]);
};

export default SessionExpired;