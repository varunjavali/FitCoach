import { Chip } from "@mui/material";

const statusColors = {
    Active: { color: "success", label: "Active" },
    active: { color: "success", label: "Active" },
    Trial: { color: "info", label: "Trial" },
    Pending: { color: "warning", label: "Pending" },
    Pending_Renewal: { color: "warning", label: "Pending Renewal" },
    Expired: { color: "error", label: "Expired" },
    Suspended: { color: "error", label: "Suspended" },
    Inactive: { color: "default", label: "Inactive" },
    Deactivated: { color: "default", label: "Deactivated" },
    Freeze: { color: "info", label: "Frozen" },
    Frozen: { color: "info", label: "Frozen" },
    Paid: { color: "success", label: "Paid" },
    Partial: { color: "warning", label: "Partial" },
    Success: { color: "success", label: "Success" },
    Refunded: { color: "info", label: "Refunded" },
    Failed: { color: "error", label: "Failed" },
    "Checked In": { color: "info", label: "Checked In" },
    "Checked Out": { color: "success", label: "Checked Out" },
    Absent: { color: "error", label: "Absent" },
    Cancelled: { color: "error", label: "Cancelled" },
    Open: { color: "info", label: "Open" },
    In_Progress: { color: "warning", label: "In Progress" },
    Resolved: { color: "success", label: "Resolved" },
    Closed: { color: "default", label: "Closed" },
    Low: { color: "warning", label: "Low" },
    In_Stock: { color: "success", label: "In Stock" },
    Out_Of_Stock: { color: "error", label: "Out of Stock" },
};

const StatusChip = ({ status, label, size = "small" }) => {
    const lookup =
        statusColors[status] ||
        statusColors[label] || {
            color: "default",
            label: label || status || "—",
        };

    return (
        <Chip
            label={lookup.label}
            size={size}
            color={lookup.color}
            sx={{ fontWeight: 600 }}
        />
    );
};

export default StatusChip;