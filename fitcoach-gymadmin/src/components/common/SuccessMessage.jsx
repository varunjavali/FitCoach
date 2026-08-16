import React, { useEffect, useState } from "react";
import { Box, Typography, Button, Alert, AlertTitle, Snackbar, Slide } from "@mui/material";
import { CheckCircle as CheckIcon, Close as CloseIcon } from "@mui/icons-material";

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
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: "50%",
        bgcolor: "success.light",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 2,
    },
    icon: { fontSize: 32, color: "success.main" },
    description: { mt: 1, maxWidth: 400 },
    action: { mt: 2.5 },
};

const SuccessMessage = ({
    title = "Success!",
    message,
    onClose,
    onAction,
    actionText,
    autoClose = 5000,
    variant = "inline", // 'inline' | 'snackbar' | 'toast'
    severity = "success",
}) => {
    const [open, setOpen] = useState(true);

    useEffect(() => {
        if (autoClose > 0 && variant !== "inline") {
            const timer = setTimeout(() => {
                setOpen(false);
                onClose?.();
            }, autoClose);
            return () => clearTimeout(timer);
        }
    }, [autoClose, variant, onClose]);

    const handleClose = (event, reason) => {
        if (reason === "clickaway") return;
        setOpen(false);
        onClose?.();
    };

    const handleAction = () => {
        onAction?.();
        setOpen(false);
        onClose?.();
    };

    // Snackbar variant
    if (variant === "snackbar" && open) {
        return (
            <Snackbar
                open={open}
                autoHideDuration={autoClose}
                onClose={handleClose}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
                TransitionComponent={Slide}
                TransitionProps={{ timeout: 300 }}
            >
                <Alert
                    severity={severity}
                    sx={{ width: "100%", maxWidth: 400, boxShadow: 3, borderRadius: 2 }}
                    action={
                        <Box sx={{ display: "flex", gap: 1, ml: "auto" }}>
                            {actionText && onAction && (
                                <Button size="small" color="inherit" onClick={handleAction}>
                                    {actionText}
                                </Button>
                            )}
                            <IconButton size="small" color="inherit" onClick={handleClose}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    }
                >
                    <AlertTitle>{title}</AlertTitle>
                    {message}
                </Alert>
            </Snackbar>
        );
    }

    // Toast variant (simpler snackbar)
    if (variant === "toast" && open) {
        return (
            <Snackbar
                open={open}
                autoHideDuration={autoClose}
                onClose={handleClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                TransitionComponent={Slide}
                TransitionProps={{ timeout: 300 }}
            >
                <Alert
                    severity={severity}
                    variant="filled"
                    sx={{ width: "100%", maxWidth: 350, boxShadow: 3, borderRadius: 2 }}
                    action={
                        <Box sx={{ display: "flex", gap: 1, ml: "auto" }}>
                            {actionText && onAction && (
                                <Button size="small" color="inherit" onClick={handleAction}>
                                    {actionText}
                                </Button>
                            )}
                            <IconButton size="small" color="inherit" onClick={handleClose}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    }
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CheckIcon sx={{ color: "success.main" }} />
                        <Typography variant="body2" fontWeight={600}>
                            {title}
                        </Typography>
                    </Box>
                    {message && <Typography variant="caption" sx={{ ml: 3 }}>{message}</Typography>}
                </Alert>
            </Snackbar>
        );
    }

    // Inline variant (full page/card message)
    if (!open) return null;

    return (
        <Box sx={styles.root}>
            <Box sx={styles.iconCircle}>
                <CheckIcon sx={styles.icon} />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
                {title}
            </Typography>
            {message && (
                <Typography variant="body2" color="text.secondary" sx={styles.description}>
                    {message}
                </Typography>
            )}
            {actionText && onAction && (
                <Button variant="contained" onClick={handleAction} sx={styles.action}>
                    {actionText}
                </Button>
            )}
        </Box>
    );
};

// Success toast hook for easy use in components
export const useSuccessToast = () => {
    const [toasts, setToasts] = useState([]);

    const showToast = (message, options = {}) => {
        const id = Date.now();
        const toast = {
            id,
            message,
            title: options.title || "Success",
            severity: options.severity || "success",
            actionText: options.actionText,
            onAction: options.onAction,
            autoClose: options.autoClose ?? 5000,
            ...options,
        };
        setToasts((prev) => [...prev, toast]);
        return id;
    };

    const dismissToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    const dismissAll = () => {
        setToasts([]);
    };

    return {
        toasts,
        showToast,
        dismissToast,
        dismissAll,
    };
};

// Predefined success messages for common operations
export const SUCCESS_MESSAGES = {
    CREATED: (entity = "Item") => `${entity} created successfully.`,
    UPDATED: (entity = "Item") => `${entity} updated successfully.`,
    DELETED: (entity = "Item") => `${entity} deleted successfully.`,
    SAVED: (entity = "Changes") => `${entity} saved successfully.`,
    ASSIGNED: (entity = "Item") => `${entity} assigned successfully.`,
    UPLOADED: (entity = "File") => `${entity} uploaded successfully.`,
    SENT: (entity = "Message") => `${entity} sent successfully.`,
    PAID: (entity = "Payment") => `${entity} recorded successfully.`,
    EXPORTED: (entity = "Report") => `${entity} exported successfully.`,
    IMPORTED: (entity = "Data") => `${entity} imported successfully.`,
};

export default SuccessMessage;