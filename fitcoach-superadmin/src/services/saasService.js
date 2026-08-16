import API from "./api";

// Dashboard
export const getDashboardStats = async () => {
  const res = await API.get("/super-admin/dashboard-stats");
  return res.data;
};

// Gyms
export const getGyms = async (status = "All", search = "") => {
  const res = await API.get(`/super-admin/gyms?status=${status}&search=${search}`);
  return res.data;
};

export const createGym = async (gymData) => {
  const res = await API.post("/super-admin/gyms", gymData);
  return res.data;
};

export const approveGym = async (id) => {
  const res = await API.put(`/super-admin/gyms/${id}/approve`);
  return res.data;
};

export const suspendGym = async (id) => {
  const res = await API.put(`/super-admin/gyms/${id}/suspend`);
  return res.data;
};

export const activateGym = async (id) => {
  const res = await API.put(`/super-admin/gyms/${id}/activate`);
  return res.data;
};

export const deleteGym = async (id) => {
  const res = await API.delete(`/super-admin/gyms/${id}`);
  return res.data;
};

export const assignGymAdmin = async (gymId, userId) => {
  const res = await API.put(`/super-admin/gyms/${gymId}/assign-admin`, { userId });
  return res.data;
};

export const updateGymStorageQuota = async (gymId, storageLimitGB) => {
  const res = await API.put(`/super-admin/gyms/${gymId}/storage`, { storageLimitGB });
  return res.data;
};

// Plans & Subscriptions
export const getPlans = async () => {
  const res = await API.get("/super-admin/plans");
  return res.data;
};

export const createPlan = async (planData) => {
  const res = await API.post("/super-admin/plans", planData);
  return res.data;
};

export const updatePlan = async (id, planData) => {
  const res = await API.put(`/super-admin/plans/${id}`, planData);
  return res.data;
};

export const deletePlan = async (id) => {
  const res = await API.delete(`/super-admin/plans/${id}`);
  return res.data;
};

export const getSubscriptions = async () => {
  const res = await API.get("/super-admin/subscriptions");
  return res.data;
};

export const renewSubscription = async (gymId, durationDays = 30) => {
  const res = await API.post("/super-admin/subscriptions/renew", { gymId, durationDays });
  return res.data;
};

export const changeSubscriptionPlan = async (gymId, newPlanId, actionType) => {
  const res = await API.post("/super-admin/subscriptions/change-plan", { gymId, newPlanId, actionType });
  return res.data;
};

// ERP Payments & Invoices
export const getInvoices = async () => {
  const res = await API.get("/super-admin/invoices");
  return res.data;
};

export const createInvoice = async (invoiceData) => {
  const res = await API.post("/super-admin/invoices", invoiceData);
  return res.data;
};

export const getPayments = async () => {
  const res = await API.get("/super-admin/payments");
  return res.data;
};

export const refundPayment = async (paymentId, refundAmount, reason) => {
  const res = await API.post("/super-admin/payments/refund", { paymentId, refundAmount, reason });
  return res.data;
};

// Support Center
export const getTickets = async (filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  const res = await API.get(`/super-admin/tickets?${query}`);
  return res.data;
};

export const createTicket = async (ticketData) => {
  const res = await API.post("/super-admin/tickets", ticketData);
  return res.data;
};

export const replyTicket = async (ticketId, message, status) => {
  const res = await API.post(`/super-admin/tickets/${ticketId}/reply`, { message, status });
  return res.data;
};

export const updateTicketStatus = async (ticketId, data) => {
  const res = await API.put(`/super-admin/tickets/${ticketId}/status`, data);
  return res.data;
};

// Cloud Management
export const getCloudAnalytics = async () => {
  const res = await API.get("/super-admin/cloud/analytics");
  return res.data;
};

export const triggerBackup = async (gymId) => {
  const res = await API.post("/super-admin/cloud/backup", { gymId });
  return res.data;
};

export const getBackups = async (gymId = "") => {
  const res = await API.get(`/super-admin/cloud/backups?gymId=${gymId}`);
  return res.data;
};

export const deleteBackup = async (id) => {
  const res = await API.delete(`/super-admin/cloud/backups/${id}`);
  return res.data;
};

// Licenses
export const getLicenses = async () => {
  const res = await API.get("/super-admin/licenses");
  return res.data;
};

export const generateLicense = async (gymId, validityDays = 365) => {
  const res = await API.post("/super-admin/licenses/generate", { gymId, validityDays });
  return res.data;
};

// Notifications
export const getNotifications = async () => {
  const res = await API.get("/super-admin/notifications");
  return res.data;
};

export const sendNotification = async (notificationData) => {
  const res = await API.post("/super-admin/notifications/send", notificationData);
  return res.data;
};

// Reports
export const getReports = async () => {
  const res = await API.get("/super-admin/reports");
  return res.data;
};

// Settings
export const getSettings = async () => {
  const res = await API.get("/super-admin/settings");
  return res.data;
};

export const updateSettings = async (category, settings) => {
  const res = await API.post("/super-admin/settings", { category, settings });
  return res.data;
};

// Audit Logs
export const getAuditLogs = async (search = "") => {
  const res = await API.get(`/super-admin/audit-logs?search=${search}`);
  return res.data;
};

// Profile & Auth
export const getProfile = async () => {
  const res = await API.get("/super-admin/profile");
  return res.data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const res = await API.put("/super-admin/change-password", { currentPassword, newPassword });
  return res.data;
};

// Branch Requests (SuperAdmin)
export const getAllBranchRequests = async (params = {}) => {
  const res = await API.get("/super-admin/branch-requests", { params });
  return res.data;
};

export const getBranchRequest = async (id) => {
  const res = await API.get(`/super-admin/branch-requests/${id}`);
  return res.data;
};

export const approveBranchRequest = async (id, reviewNotes = "") => {
  const res = await API.patch(`/super-admin/branch-requests/${id}/approve`, { reviewNotes });
  return res.data;
};

export const rejectBranchRequest = async (id, reviewNotes) => {
  const res = await API.patch(`/super-admin/branch-requests/${id}/reject`, { reviewNotes });
  return res.data;
};

export const getBranchRequestStats = async () => {
  const res = await API.get("/super-admin/branch-requests/stats");
  return res.data;
};
