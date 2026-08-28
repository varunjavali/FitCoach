const express = require("express");
const router = express.Router();

const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const {
    getDashboard,
    getAnalytics,
    getExpiringMemberships,
} = require("../controllers/gymDashboardController");

router.use(gymAuthMiddleware);

// Get Dashboard Stats
router.get("/", getDashboard);

// Get Analytics
router.get("/analytics", getAnalytics);

// Get Expiring Memberships
router.get("/expiring-memberships", getExpiringMemberships);

module.exports = router;