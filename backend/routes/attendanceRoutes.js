const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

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

// Protect All Routes
router.use(authMiddleware);

// Check In / Check Out
router.post("/checkin", authorizePermission("ATTENDANCE_CREATE"), checkIn);
router.post("/check-in", authorizePermission("ATTENDANCE_CREATE"), checkIn);
router.patch("/:id/checkout", authorizePermission("ATTENDANCE_UPDATE"), checkOut);

// Read / Statistics
router.get("/statistics", authorizePermission("ATTENDANCE_VIEW"), getAttendanceStatistics);
router.get("/today", authorizePermission("ATTENDANCE_VIEW"), getTodayAttendance);
router.get("/member/:memberId", authorizePermission("ATTENDANCE_VIEW"), getAttendanceByMember);
router.get("/", authorizePermission("ATTENDANCE_VIEW"), getAttendances);
router.get("/:id", authorizePermission("ATTENDANCE_VIEW"), getAttendance);

// Update / Delete
router.put("/:id", authorizePermission("ATTENDANCE_UPDATE"), updateAttendance);
router.delete("/:id", authorizePermission("ATTENDANCE_DELETE"), deleteAttendance);

module.exports = router;