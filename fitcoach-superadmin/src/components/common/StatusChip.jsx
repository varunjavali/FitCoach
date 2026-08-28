import React from "react";
import { Chip } from "@mui/material";

const colorMap = {
  active: { bg: "rgba(16, 185, 129, 0.15)", color: "#10B981", border: "rgba(16, 185, 129, 0.3)" },
  approved: { bg: "rgba(16, 185, 129, 0.15)", color: "#10B981", border: "rgba(16, 185, 129, 0.3)" },
  pending: { bg: "rgba(245, 158, 11, 0.15)", color: "#F59E0B", border: "rgba(245, 158, 11, 0.3)" },
  suspended: { bg: "rgba(239, 68, 68, 0.15)", color: "#EF4444", border: "rgba(239, 68, 68, 0.3)" },
  rejected: { bg: "rgba(239, 68, 68, 0.15)", color: "#EF4444", border: "rgba(239, 68, 68, 0.3)" },
  inactive: { bg: "rgba(156, 163, 175, 0.15)", color: "#9CA3AF", border: "rgba(156, 163, 175, 0.3)" },
};

const StatusChip = ({ status = "", label, size = "small" }) => {
  const normalized = status.toString().toLowerCase();
  const config = colorMap[normalized] || colorMap.inactive;

  return (
    <Chip
      label={label || status}
      size={size}
      sx={{
        bgcolor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        fontWeight: 600,
        textTransform: "capitalize",
        fontSize: "0.75rem",
        borderRadius: "6px",
      }}
    />
  );
};

export default StatusChip;
