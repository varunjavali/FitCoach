const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/superAdminAuthMiddleware");

const {
  createGym,
  getGyms,
  getGym,
  updateGym,
  deleteGym,
  updateGymStatus,
} = require("../controllers/gymController");

// Protect all routes
router.use(authMiddleware);

// Create Gym
router.post("/", createGym);

// Get All Gyms
router.get("/", getGyms);

// Get Single Gym
router.get("/:id", getGym);

// Update Gym
router.put("/:id", updateGym);

// Update Gym Status
router.patch("/:id/status", updateGymStatus);

// Delete Gym
router.delete("/:id", deleteGym);

module.exports = router;