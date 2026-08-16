import React from "react";
import { Box, Typography, Button, Alert, AlertTitle } from "@mui/material";
import { Error as ErrorIcon, Refresh as RefreshIcon } from "@mui/icons-material";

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
        bgcolor: "error.light",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 2,
    },
    icon: { fontSize: 36, color: "error.main" },
    description: { mt: 1, maxWidth: 400 },
    action: { mt: 3 },
};

const ErrorState = ({
    title = "Something went wrong",
    message,
    onRetry,
    retryText = "Try Again",
    severity = "error",
    variant = "filled",
}) => {
    const defaultMessage = "An unexpected error occurred. Please try again.";

    return (
        <Box sx={styles.root}>
            <Box sx={styles.iconCircle}>
                <ErrorIcon sx={styles.icon} />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
                {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={styles.description}>
                {message || defaultMessage}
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
    );
};

// Inline error alert for forms and smaller areas
export const InlineErrorAlert = ({ message, onDismiss }) => (
    <Alert
        severity="error"
        sx={{ mb: 2, borderRadius: 2 }}
        onClose={onDismiss}
        action={
            onDismiss ? (
                <Button size="small" color="inherit" onClick={onDismiss}>
                    Dismiss
                </Button>
            ) : null
        }
    >
        <AlertTitle>Error</AlertTitle>
        {message}
    </Alert>
);

export default ErrorState;