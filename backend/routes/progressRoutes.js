const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createProgress,
  getProgress,
  getSingleProgress,
  getProgressByMember,
  getLatestProgress,
  searchProgress,
  updateProgress,
  deleteProgress,
  getProgressStatistics,
} = require("../controllers/progressController");

// =====================================================
// Protect All Routes
// =====================================================

router.use(authMiddleware);

// =====================================================
// Create Progress
// POST /api/progress
// =====================================================

router.post("/", createProgress);

// =====================================================
// Search Progress
// GET /api/progress/search
// =====================================================

router.get("/search", searchProgress);

// =====================================================
// Progress Statistics
// GET /api/progress/statistics
// =====================================================

router.get("/statistics", getProgressStatistics);

// =====================================================
// Latest Progress By Member
// GET /api/progress/latest/:memberId
// =====================================================

router.get("/latest/:memberId", getLatestProgress);

// =====================================================
// Progress History By Member
// GET /api/progress/member/:memberId
// =====================================================

router.get("/member/:memberId", getProgressByMember);

// =====================================================
// Get All Progress
// GET /api/progress
// =====================================================

router.get("/", getProgress);

// =====================================================
// Get Single Progress
// GET /api/progress/:id
// =====================================================

router.get("/:id", getSingleProgress);

// =====================================================
// Update Progress
// PUT /api/progress/:id
// =====================================================

router.put("/:id", updateProgress);

// =====================================================
// Delete Progress (Soft Delete)
// DELETE /api/progress/:id
// =====================================================

router.delete("/:id", deleteProgress);

module.exports = router;