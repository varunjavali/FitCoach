const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  getDashboardSummary,
  getRevenueChart,
  getMemberGrowthChart,
  getAttendanceChart,
  getMembershipDistribution,
  getRecentMembers,
  getRecentPayments,
  getRecentAttendance,
} = require("../controllers/dashboardController");

// Protect All Routes
router.use(authMiddleware);

// Dashboard Summary & Charts
router.get("/", authorizePermission("DASHBOARD_VIEW"), getDashboardSummary);
router.get("/revenue", authorizePermission("DASHBOARD_VIEW"), getRevenueChart);
router.get("/member-growth", authorizePermission("DASHBOARD_VIEW"), getMemberGrowthChart);
router.get("/attendance", authorizePermission("DASHBOARD_VIEW"), getAttendanceChart);
router.get("/membership-distribution", authorizePermission("DASHBOARD_VIEW"), getMembershipDistribution);

// Recent Activities
router.get("/recent-members", authorizePermission("DASHBOARD_VIEW"), getRecentMembers);
router.get("/recent-payments", authorizePermission("DASHBOARD_VIEW"), getRecentPayments);
router.get("/recent-attendance", authorizePermission("DASHBOARD_VIEW"), getRecentAttendance);

module.exports = router;