import React from "react";
import { Card, CardContent, Typography, Stack, Box, Chip } from "@mui/material";

const styles = {
    card: { height: "100%" },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 2.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
};

const StatCard = ({ title, value, icon, color = "#10B981", subtitle, chip }) => {
    return (
        <Card sx={styles.card}>
            <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            {title.toUpperCase()}
                        </Typography>
                        <Typography variant="h4" fontWeight={800}>
                            {value ?? 0}
                        </Typography>
                        {subtitle && (
                            <Typography variant="caption" color="text.secondary">
                                {subtitle}
                            </Typography>
                        )}
                        {chip && <Chip label={chip.label} size="small" color={chip.color || "default"} />}
                    </Box>
                    <Box sx={{ ...styles.iconBox, bgcolor: `${color}18` }}>
                        {icon}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};

export default StatCard;