const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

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

// Dashboard Summary
router.get("/", getDashboardSummary);

// Charts
router.get("/revenue", getRevenueChart);

router.get("/member-growth", getMemberGrowthChart);

router.get("/attendance", getAttendanceChart);

router.get(
  "/membership-distribution",
  getMembershipDistribution
);

// Recent Activities
router.get("/recent-members", getRecentMembers);

router.get("/recent-payments", getRecentPayments);

router.get("/recent-attendance", getRecentAttendance);

module.exports = router;