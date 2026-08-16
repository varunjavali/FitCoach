import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
} from "@mui/material";
import { WarningAmber as WarningIcon } from "@mui/icons-material";

const ConfirmDialog = ({ open, title = "Are you sure?", message, confirmText = "Confirm", cancelText = "Cancel", color = "error", onConfirm, onCancel, loading = false }) => (
    <Dialog open={open} onClose={() => !loading && onCancel()} maxWidth="xs" fullWidth>
        <Box sx={{ p: 3, textAlign: "center" }}>
            <Box
                sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    bgcolor: `${color}.50`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                }}
            >
                <WarningIcon sx={{ fontSize: 28, color: `${color}.main` }} />
            </Box>
            <DialogTitle sx={{ p: 0, fontSize: 18, fontWeight: 700 }}>
                {title}
            </DialogTitle>
            {message && (
                <DialogContent sx={{ p: 0, mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        {message}
                    </Typography>
                </DialogContent>
            )}
            <DialogActions sx={{ justifyContent: "center", mt: 3, p: 0 }}>
                <Button onClick={onCancel} disabled={loading} variant="outlined">
                    {cancelText}
                </Button>
                <Button
                    onClick={onConfirm}
                    disabled={loading}
                    variant="contained"
                    color={color}
                    sx={{ ml: 1 }}
                >
                    {confirmText}
                </Button>
            </DialogActions>
        </Box>
    </Dialog>
);

export default ConfirmDialog;