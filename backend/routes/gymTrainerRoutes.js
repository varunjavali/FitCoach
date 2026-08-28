const express = require("express");
const router = express.Router();
const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const requirePermission = require("../middleware/requirePermission");
const {
  createTrainer,
  getTrainers,
  getTrainer,
  updateTrainer,
  toggleTrainerStatus,
  deleteTrainer,
  getActiveTrainers,
} = require("../controllers/gymTrainerController");

router.use(gymAuthMiddleware);

// Get All Trainers
router.get("/", requirePermission("trainers.view"), getTrainers);

// Get Active Trainers
router.get("/active", requirePermission("trainers.view"), getActiveTrainers);

// Create Trainer
router.post("/", requirePermission("trainers.create"), createTrainer);

// Get Single Trainer
router.get("/:id", requirePermission("trainers.view"), getTrainer);

// Update Trainer
router.put("/:id", requirePermission("trainers.edit"), updateTrainer);

// Toggle Trainer Status
router.put("/:id/toggle-status", requirePermission("trainers.edit"), toggleTrainerStatus);

// Delete Trainer
router.delete("/:id", requirePermission("trainers.delete"), deleteTrainer);

module.exports = router;