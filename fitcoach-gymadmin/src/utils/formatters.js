import dayjs from "dayjs";

// =====================================================
// Formatting Helpers
// =====================================================

export const formatCurrency = (value = 0) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })}`;

export const formatDate = (date, format = "DD MMM YYYY") =>
    date ? dayjs(date).format(format) : "—";

export const formatDateTime = (date) =>
    date ? dayjs(date).format("DD MMM YYYY, hh:mm A") : "—";

export const formatTime = (date) =>
    date ? dayjs(date).format("hh:mm A") : "—";

export const initials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

export const truncate = (str = "", len = 40) =>
    str.length > len ? `${str.slice(0, len)}…` : str;

export const toTitleCase = (str = "") =>
    str
        .replace(/([A-Z])/g, " $1")
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim();

export const formatDuration = (minutes = 0) => {
    if (!minutes) return "0m";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
};