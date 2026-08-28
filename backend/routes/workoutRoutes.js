const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  createWorkout,
  getWorkouts,
  getWorkout,
  updateWorkout,
  deleteWorkout,
  getClientWorkouts,
} = require("../controllers/workoutController");

// Trainer Workout Routes
router.post("/", authMiddleware, createWorkout);
router.get("/", authMiddleware, getWorkouts);
router.get("/client/:clientId", authMiddleware, getClientWorkouts);
router.get("/:id", authMiddleware, getWorkout);
router.put("/:id", authMiddleware, updateWorkout);
router.delete("/:id", authMiddleware, deleteWorkout);

module.exports = router;