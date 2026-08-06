const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  checkIn,
  checkOut,
  getAttendances,
  getAttendance,
  getAttendanceByMember,
  getTodayAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceStatistics,
} = require("../controllers/attendanceController");

// =====================================================
// Protect All Routes
// =====================================================

router.use(authMiddleware);

// =====================================================
// Member Check In
// POST /api/attendance/checkin
// =====================================================

router.post("/checkin", checkIn);

// =====================================================
// Member Check Out
// PATCH /api/attendance/:id/checkout
// =====================================================

router.patch("/:id/checkout", checkOut);

// =====================================================
// Get Attendance Statistics
// GET /api/attendance/statistics
// =====================================================

router.get("/statistics", getAttendanceStatistics);

// =====================================================
// Get Today's Attendance
// GET /api/attendance/today
// =====================================================

router.get("/today", getTodayAttendance);

// =====================================================
// Get Attendance By Member
// GET /api/attendance/member/:memberId
// =====================================================

router.get(
  "/member/:memberId",
  getAttendanceByMember
);

// =====================================================
// Get All Attendances
// GET /api/attendance
// =====================================================

router.get("/", getAttendances);

// =====================================================
// Get Single Attendance
// GET /api/attendance/:id
// =====================================================

router.get("/:id", getAttendance);

// =====================================================
// Update Attendance
// PUT /api/attendance/:id
// =====================================================

router.put("/:id", updateAttendance);

// =====================================================
// Delete Attendance (Soft Delete)
// DELETE /api/attendance/:id
// =====================================================

router.delete("/:id", deleteAttendance);

module.exports = router;