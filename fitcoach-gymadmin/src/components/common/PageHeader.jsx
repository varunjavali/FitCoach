import React from "react";
import { Box, Typography, Stack } from "@mui/material";

const el = React.createElement;

const PageHeader = ({ title, subtitle, actions }) =>
    el(
        Stack,
        {
            direction: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            spacing: 2,
            sx: { mb: 3 },
        },
        el(
            Box,
            null,
            el(Typography, { variant: "h4", fontWeight: 800, letterSpacing: -0.5 }, title),
            subtitle
                ? el(
                    Typography,
                    { variant: "body2", color: "text.secondary" },
                    subtitle
                )
                : null
        ),
        actions
            ? el(
                Stack,
                { direction: "row", spacing: 1, alignItems: "center" },
                actions
            )
            : null
    );

export default PageHeader;