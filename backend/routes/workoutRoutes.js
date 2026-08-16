const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createWorkout,
  getWorkouts,
  getWorkout,
  getWorkoutsByMember,
  searchWorkouts,
  updateWorkout,
  completeWorkout,
  cancelWorkout,
  deleteWorkout,
  getWorkoutStatistics,
  getTodayWorkouts,
} = require("../controllers/workoutController");

// =====================================================
// Create Workout
// =====================================================

router.post(
  "/",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("WORKOUT_CREATE"),
  createWorkout
);

// =====================================================
// Search Workouts
// =====================================================

router.get(
  "/search",
  authMiddleware,
  authorizePermission("WORKOUT_VIEW"),
  searchWorkouts
);

// =====================================================
// Workout Statistics
// =====================================================

router.get(
  "/statistics",
  authMiddleware,
  authorizePermission("WORKOUT_VIEW"),
  getWorkoutStatistics
);

// =====================================================
// Today's Workouts
// =====================================================

router.get(
  "/today",
  authMiddleware,
  authorizePermission("WORKOUT_VIEW"),
  getTodayWorkouts
);

// =====================================================
// Get Workouts By Member
// =====================================================

router.get(
  "/member/:memberId",
  authMiddleware,
  authorizePermission("WORKOUT_VIEW"),
  getWorkoutsByMember
);

// =====================================================
// Get All Workouts
// =====================================================

router.get(
  "/",
  authMiddleware,
  authorizePermission("WORKOUT_VIEW"),
  getWorkouts
);

// =====================================================
// Get Single Workout
// =====================================================

router.get(
  "/:id",
  authMiddleware,
  authorizePermission("WORKOUT_VIEW"),
  getWorkout
);

// =====================================================
// Update Workout
// =====================================================

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("WORKOUT_UPDATE"),
  updateWorkout
);

// =====================================================
// Complete Workout
// =====================================================

router.patch(
  "/:id/complete",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("WORKOUT_UPDATE"),
  completeWorkout
);

// =====================================================
// Cancel Workout
// =====================================================

router.patch(
  "/:id/cancel",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin",
    "Trainer"
  ),
  authorizePermission("WORKOUT_UPDATE"),
  cancelWorkout
);

// =====================================================
// Delete Workout
// =====================================================

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "SuperAdmin",
    "Gym Admin"
  ),
  authorizePermission("WORKOUT_DELETE"),
  deleteWorkout
);

module.exports = router;