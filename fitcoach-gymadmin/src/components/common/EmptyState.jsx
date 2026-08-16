import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { Inbox as InboxIcon } from "@mui/icons-material";

const styles = {
    root: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 6,
        px: 2,
        textAlign: "center",
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: "50%",
        bgcolor: "grey.100",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 2,
    },
    icon: { fontSize: 30, color: "grey.400" },
    description: { mt: 0.5, maxWidth: 360 },
    action: { mt: 2.5, bgcolor: "#10B981" },
};

const EmptyState = ({ title = "No data found", description, actionText, onAction, icon }) => (
    <Box sx={styles.root}>
        <Box sx={styles.iconCircle}>
            {icon || <InboxIcon sx={styles.icon} />}
        </Box>
        <Typography variant="h6" fontWeight={700}>
            {title}
        </Typography>
        {description && (
            <Typography variant="body2" color="text.secondary" sx={styles.description}>
                {description}
            </Typography>
        )}
        {actionText && (
            <Button variant="contained" onClick={onAction} sx={styles.action}>
                {actionText}
            </Button>
        )}
    </Box>
);

export default EmptyState;