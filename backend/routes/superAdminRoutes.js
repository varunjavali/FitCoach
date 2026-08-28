const express = require("express");
const router = express.Router();

const superAdminAuthMiddleware = require("../middleware/superAdminAuthMiddleware");
const {
  login,
  getProfile,
  updateProfile,
  getDashboard,
  getAllGyms,
  onboardGym,
  createGym,
  getGymDetails,
  updateGym,
  toggleGymStatus,
  getAnalytics,
} = require("../controllers/superAdminController");

// Public routes
router.post("/login", login);

// Protected routes
router.use(superAdminAuthMiddleware);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);

// Dashboard & Analytics
router.get("/dashboard", getDashboard);
router.get("/analytics", getAnalytics);

// Gym Management
router.get("/gyms", getAllGyms);
router.post("/gyms/onboard", onboardGym);
router.post("/gyms", createGym);
router.get("/gyms/:id", getGymDetails);
router.put("/gyms/:id", updateGym);
router.put("/gyms/:id/status", toggleGymStatus);

module.exports = router;
