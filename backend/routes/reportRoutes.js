const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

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

router.get("/revenue", getRevenueReport);

router.get("/payments", getPaymentReport);

router.get("/attendance", getAttendanceReport);

router.get("/memberships", getMembershipReport);

router.get("/workouts", getWorkoutReport);

router.get("/diets", getDietReport);

router.get("/progress", getProgressReport);

module.exports = router;