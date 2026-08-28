const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  createProgress,
  getProgress,
  getClientProgress,
  getSingleProgress,
  updateProgress,
  deleteProgress,
} = require("../controllers/progressController");

// Protect All Routes
router.use(authMiddleware);

// Trainer Progress Routes
router.post("/", createProgress);
router.get("/", getProgress);
router.get("/client/:clientId", getClientProgress);
router.get("/:id", getSingleProgress);
router.put("/:id", updateProgress);
router.delete("/:id", deleteProgress);

module.exports = router;