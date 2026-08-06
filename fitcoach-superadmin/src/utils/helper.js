import dayjs from "dayjs";

// =====================================================
// Currency
// =====================================================

export const formatCurrency = (value = 0) => {
  const amount = Number(value) || 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCompactNumber = (value = 0) => {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);
};

// =====================================================
// Dates
// =====================================================

export const formatDate = (date, format = "DD MMM YYYY") => {
  if (!date) return "-";
  return dayjs(date).format(format);
};

export const formatDateTime = (date, format = "DD MMM YYYY, hh:mm A") => {
  if (!date) return "-";
  return dayjs(date).format(format);
};

export const formatTime = (date, format = "hh:mm A") => {
  if (!date) return "-";
  return dayjs(date).format(format);
};

// =====================================================
// Names
// =====================================================

export const getFullName = (entity) => {
  if (!entity) return "-";

  const first = entity.firstName || "";
  const last = entity.lastName || "";

  const name = `${first} ${last}`.trim();

  return name || "-";
};

// =====================================================
// Status -> Chip Color Mapping
// =====================================================

export const getStatusColor = (status) => {
  const map = {
    Active: "success",
    Paid: "success",
    Completed: "success",
    Present: "success",

    Pending: "warning",
    Trial: "warning",
    Partial: "warning",

    Expired: "error",
    Suspended: "error",
    Failed: "error",
    Absent: "error",

    Inactive: "default",
    Freeze: "info",
    Refunded: "info",
  };

  return map[status] || "default";
};
export const computeTrend = (current = 0, previous = 0) => {
    if (!previous) {
      return { direction: "flat", percent: 0 };
    }
  
    const diff = ((current - previous) / previous) * 100;
  
    return {
      direction: diff > 0 ? "up" : diff < 0 ? "down" : "flat",
      percent: Math.abs(Math.round(diff * 10) / 10),
    };
  };
  
  export const getInitials = (entity) => {
    const first = entity?.firstName?.[0] || "";
    const last = entity?.lastName?.[0] || "";
    return `${first}${last}`.toUpperCase() || "?";
  };
