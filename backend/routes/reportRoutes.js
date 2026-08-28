const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  getRevenueReport,
  getPaymentReport,
  getAttendanceReport,
  getMembershipReport,
  getWorkoutReport,
  getDietReport,
  getProgressReport,
} = require("../controllers/reportController");

router.use(authMiddleware);

router.get("/", authorizePermission("REPORT_VIEW"), getRevenueReport);
router.get("/revenue", authorizePermission("REPORT_VIEW"), getRevenueReport);
router.get("/payments", authorizePermission("REPORT_VIEW", "PAYMENT_VIEW"), getPaymentReport);
router.get("/attendance", authorizePermission("REPORT_VIEW", "ATTENDANCE_VIEW"), getAttendanceReport);
router.get("/memberships", authorizePermission("REPORT_VIEW", "MEMBERSHIP_VIEW"), getMembershipReport);
router.get("/workouts", authorizePermission("REPORT_VIEW", "WORKOUT_VIEW"), getWorkoutReport);
router.get("/diets", authorizePermission("REPORT_VIEW", "DIET_VIEW"), getDietReport);
router.get("/progress", authorizePermission("REPORT_VIEW", "PROGRESS_VIEW"), getProgressReport);

module.exports = router;