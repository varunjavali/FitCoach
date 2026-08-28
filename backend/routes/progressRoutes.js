const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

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

// Protect All Routes
router.use(authMiddleware);

// Create Progress
router.post("/", authorizePermission("PROGRESS_CREATE"), createProgress);

// Read / Search / Statistics
router.get("/search", authorizePermission("PROGRESS_VIEW"), searchProgress);
router.get("/statistics", authorizePermission("PROGRESS_VIEW"), getProgressStatistics);
router.get("/latest/:memberId", authorizePermission("PROGRESS_VIEW"), getLatestProgress);
router.get("/member/:memberId", authorizePermission("PROGRESS_VIEW"), getProgressByMember);
router.get("/", authorizePermission("PROGRESS_VIEW"), getProgress);
router.get("/:id", authorizePermission("PROGRESS_VIEW"), getSingleProgress);

// Update / Delete
router.put("/:id", authorizePermission("PROGRESS_UPDATE"), updateProgress);
router.delete("/:id", authorizePermission("PROGRESS_DELETE"), deleteProgress);

module.exports = router;