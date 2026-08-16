import React from "react";
import { Box, CircularProgress, Typography, Skeleton, Card, CardContent } from "@mui/material";

const styles = {
    root: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "200px",
        textAlign: "center",
        p: 4,
    },
    card: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "200px",
        textAlign: "center",
        p: 4,
    },
    spinner: { color: "primary.main", mb: 2 },
    text: { mt: 1, color: "text.secondary" },
};

const LoadingState = ({
    message = "Loading...",
    size = "medium",
    variant = "spinner", // 'spinner' | 'skeleton' | 'card'
    fullScreen = false,
    overlay = false,
}) => {
    if (variant === "skeleton") {
        return (
            <Box sx={{ p: 2 }}>
                <Skeleton variant="rectangular" width="100%" height={40} animation="wave" sx={{ mb: 2, borderRadius: 2 }} />
                <Skeleton variant="rectangular" width="80%" height={24} animation="wave" sx={{ mb: 1, borderRadius: 1 }} />
                <Skeleton variant="rectangular" width="60%" height={24} animation="wave" sx={{ mb: 1, borderRadius: 1 }} />
                <Skeleton variant="rectangular" width="100%" height={120} animation="wave" sx={{ borderRadius: 2 }} />
            </Box>
        );
    }

    if (variant === "card") {
        return (
            <Card sx={styles.card}>
                <CardContent>
                    <CircularProgress size={size === "small" ? 24 : size === "large" ? 48 : 36} sx={styles.spinner} />
                    <Typography variant="body2" sx={styles.text}>
                        {message}
                    </Typography>
                </CardContent>
            </Card>
        );
    }

    // Default spinner variant
    const content = (
        <Box sx={styles.root}>
            <CircularProgress size={size === "small" ? 24 : size === "large" ? 48 : 36} sx={styles.spinner} />
            <Typography variant="body2" sx={styles.text}>
                {message}
            </Typography>
        </Box>
    );

    if (fullScreen) {
        return (
            <Box
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    bgcolor: "background.paper",
                    zIndex: 1300,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {content}
            </Box>
        );
    }

    if (overlay) {
        return (
            <Box
                sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    bgcolor: "rgba(255,255,255,0.8)",
                    backdropFilter: "blur(2px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 10,
                    borderRadius: "inherit",
                }}
            >
                {content}
            </Box>
        );
    }

    return content;
};

// Page-level skeleton loader
export const PageSkeleton = ({ sections = 3 }) => (
    <Box sx={{ p: 3 }}>
        <Skeleton variant="rectangular" width="30%" height={32} animation="wave" sx={{ mb: 3, borderRadius: 2 }} />
        {Array.from({ length: sections }).map((_, i) => (
            <Box key={i} sx={{ mb: 3 }}>
                <Skeleton variant="rectangular" width="100%" height={160} animation="wave" sx={{ borderRadius: 2 }} />
            </Box>
        ))}
    </Box>
);

// Card skeleton
export const CardSkeleton = () => (
    <Card sx={{ p: 3, minHeight: 120 }}>
        <Skeleton variant="rectangular" width="40%" height={24} animation="wave" sx={{ mb: 2, borderRadius: 1 }} />
        <Skeleton variant="rectangular" width="80%" height={16} animation="wave" sx={{ mb: 1, borderRadius: 1 }} />
        <Skeleton variant="rectangular" width="60%" height={16} animation="wave" sx={{ borderRadius: 1 }} />
    </Card>
);

// Stat card skeleton
export const StatCardSkeleton = () => (
    <Card sx={{ p: 3 }}>
        <Skeleton variant="rectangular" width="60%" height={16} animation="wave" sx={{ mb: 2, borderRadius: 1 }} />
        <Skeleton variant="rectangular" width="40%" height={32} animation="wave" sx={{ borderRadius: 1 }} />
    </Card>
);

export default LoadingState;