import React from "react";
import { Box, Typography, Button, Alert, AlertTitle } from "@mui/material";
import { WifiOff as WifiOffIcon, Wifi as WifiIcon, Refresh as RefreshIcon } from "@mui/icons-material";

const styles = {
    root: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "300px",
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
    onlineIcon: { fontSize: 36, color: "success.main" },
    onlineCircle: {
        width: 72,
        height: 72,
        borderRadius: "50%",
        bgcolor: "success.light",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 2,
    },
    description: { mt: 1, maxWidth: 400 },
    action: { mt: 3 },
    banner: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1400,
        bgcolor: "warning.main",
        color: "white",
        px: 2,
        py: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
    },
};

const OfflineState = ({
    title = "No Internet Connection",
    message = "You're currently offline. Please check your internet connection and try again.",
    onRetry,
    retryText = "Retry",
    showBanner = false,
    isOnline = false,
    onOnline = null,
}) => {
    // Show "back online" state
    if (isOnline && onOnline) {
        return (
            <Alert
                severity="success"
                sx={{
                    ...styles.banner,
                    bgcolor: "success.main",
                    animation: "slideDown 0.3s ease-out",
                }}
                action={
                    <Button
                        size="small"
                        variant="outlined"
                        color="inherit"
                        onClick={() => onOnline(true)}
                        sx={{ borderColor: "white", color: "white" }}
                    >
                        Dismiss
                    </Button>
                }
            >
                <WifiIcon sx={styles.onlineIcon} />
                <AlertTitle>Back Online!</AlertTitle>
                Your connection has been restored. Data will refresh automatically.
            </Alert>
        );
    }

    return (
        <>
            {showBanner && (
                <Alert severity="warning" sx={styles.banner}>
                    <WifiOffIcon />
                    <AlertTitle>Offline</AlertTitle>
                    No internet connection. Some features may be unavailable.
                </Alert>
            )}
            <Box sx={styles.root}>
                <Box sx={isOnline ? styles.onlineCircle : styles.iconCircle}>
                    {isOnline ? <WifiIcon sx={styles.onlineIcon} /> : <WifiOffIcon sx={styles.icon} />}
                </Box>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                    {title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={styles.description}>
                    {message}
                </Typography>
                {onRetry && (
                    <Button
                        variant="contained"
                        startIcon={<RefreshIcon />}
                        onClick={onRetry}
                        sx={styles.action}
                    >
                        {retryText}
                    </Button>
                )}
            </Box>
        </>
    );
};

// Network status banner component for top of app
export const NetworkStatusBanner = ({ isOnline, isSlow, onRetry }) => {
    if (isOnline && !isSlow) return null;

    return (
        <Alert
            severity={isOnline ? "warning" : "error"}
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
                onRetry && (
                    <Button size="small" variant="outlined" color="inherit" onClick={onRetry} sx={{ borderColor: "inherit", color: "inherit" }}>
                        Retry
                    </Button>
                )
            }
        >
            {isSlow ? (
                <>
                    <AlertTitle>Slow Connection</AlertTitle>
                    Taking longer than expected. Please wait...
                </>
            ) : (
                <>
                    <WifiOffIcon />
                    <AlertTitle>Offline</AlertTitle>
                    No internet connection. Changes will sync when reconnected.
                </>
            )}
        </Alert>
    );
};

export default OfflineState;