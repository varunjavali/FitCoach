const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/SuperAdmin");

// Controller Imports
const superAdminController = require("../controllers/superAdminController");
const superAdminGymController = require("../controllers/superAdminGymController");
const subscriptionPlanController = require("../controllers/subscriptionPlanController");
const erpPaymentController = require("../controllers/erpPaymentController");
const supportTicketController = require("../controllers/supportTicketController");
const cloudManagementController = require("../controllers/cloudManagementController");
const licenseController = require("../controllers/licenseController");
const superAdminNotificationController = require("../controllers/superAdminNotificationController");
const superAdminReportController = require("../controllers/superAdminReportController");
const systemSettingController = require("../controllers/systemSettingController");
const auditLogController = require("../controllers/auditLogController");
const branchRequestController = require("../controllers/branchRequestController");

// Authentication Middleware
const superAdminAuthMiddleware = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Access denied. No token provided." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await SuperAdmin.findById(decoded.id).select("-password");

    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: "Invalid or inactive super admin." });
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error("SuperAdmin Auth Middleware Error:", error);
    return res.status(401).json({ success: false, message: "Unauthorized access.", error: error.message });
  }
};

// =====================================================
// Public Auth Routes
// =====================================================
router.post("/register", superAdminController.registerSuperAdmin);
router.post("/login", superAdminController.loginSuperAdmin);

// =====================================================
// Protected SaaS Super Admin Routes
// =====================================================
router.use(superAdminAuthMiddleware);

// Profile
router.get("/profile", superAdminController.getProfile);
router.put("/change-password", superAdminController.changePassword);

// SaaS Dashboard Overview
router.get("/dashboard-stats", superAdminController.getDashboardStats);

// Gym Management (SaaS Customer Lifecycle)
router.get("/gyms", superAdminGymController.getGyms);
router.post("/gyms", superAdminGymController.createGym);
router.get("/gyms/:id", superAdminGymController.getGymById);
router.put("/gyms/:id/approve", superAdminGymController.approveGym);
router.put("/gyms/:id/suspend", superAdminGymController.suspendGym);
router.put("/gyms/:id/activate", superAdminGymController.activateGym);
router.delete("/gyms/:id", superAdminGymController.deleteGym);
router.put("/gyms/:id/assign-admin", superAdminGymController.assignGymAdmin);
router.put("/gyms/:id/storage", superAdminGymController.updateGymStorage);

// Subscription Plans & Gym Subscriptions
router.get("/plans", subscriptionPlanController.getPlans);
router.post("/plans", subscriptionPlanController.createPlan);
router.put("/plans/:id", subscriptionPlanController.updatePlan);
router.delete("/plans/:id", subscriptionPlanController.deletePlan);

router.get("/subscriptions", subscriptionPlanController.getGymSubscriptions);
router.post("/subscriptions/renew", subscriptionPlanController.renewSubscription);
router.post("/subscriptions/change-plan", subscriptionPlanController.changeSubscriptionPlan);

// ERP Payments & Invoices (Gym Owner ↔ FitCoach ERP)
router.get("/invoices", erpPaymentController.getInvoices);
router.post("/invoices", erpPaymentController.createInvoice);
router.get("/payments", erpPaymentController.getPayments);
router.post("/payments/refund", erpPaymentController.refundPayment);

// Support Ticket Management
router.get("/tickets", supportTicketController.getTickets);
router.post("/tickets", supportTicketController.createTicket);
router.post("/tickets/:id/reply", supportTicketController.replyTicket);
router.put("/tickets/:id/status", supportTicketController.updateTicketStatus);

// Cloud Storage & Backup Management
router.get("/cloud/analytics", cloudManagementController.getCloudAnalytics);
router.put("/cloud/quota", cloudManagementController.updateStorageQuota);
router.post("/cloud/backup", cloudManagementController.triggerBackup);
router.get("/cloud/backups", cloudManagementController.getBackupHistory);
router.delete("/cloud/backups/:id", cloudManagementController.deleteBackup);

// License Management
router.get("/licenses", licenseController.getLicenses);
router.post("/licenses/generate", licenseController.generateLicense);

// Notifications & Broadcast Announcements
router.get("/notifications", superAdminNotificationController.getNotifications);
router.post("/notifications/send", superAdminNotificationController.sendNotification);

// Reports & SaaS Analytics
router.get("/reports", superAdminReportController.getReports);

// Global System Settings
router.get("/settings", systemSettingController.getSettings);
router.post("/settings", systemSettingController.updateSettings);

// Audit Logs
router.get("/audit-logs", auditLogController.getAuditLogs);

// Branch Requests (SuperAdmin)
router.get("/branch-requests", branchRequestController.getAllBranchRequests);
router.get("/branch-requests/stats", branchRequestController.getBranchRequestStats);
router.get("/branch-requests/:id", branchRequestController.getBranchRequest);
router.patch("/branch-requests/:id/approve", branchRequestController.approveBranchRequest);
router.patch("/branch-requests/:id/reject", branchRequestController.rejectBranchRequest);

module.exports = router;
