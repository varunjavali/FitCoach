const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createMembershipPlan,
  getMembershipPlans,
  getMembershipPlan,
  updateMembershipPlan,
  deleteMembershipPlan,
} = require("../controllers/membershipPlanController");

// Protect all routes
router.use(authMiddleware);

// Create Plan
router.post("/", authorizePermission("MEMBERSHIP_CREATE"), createMembershipPlan);

// Read
router.get("/", authorizePermission("MEMBERSHIP_VIEW"), getMembershipPlans);
router.get("/:id", authorizePermission("MEMBERSHIP_VIEW"), getMembershipPlan);

// Update / Actions
router.put("/:id", authorizePermission("MEMBERSHIP_UPDATE"), updateMembershipPlan);

// Delete
router.delete("/:id", authorizePermission("MEMBERSHIP_DELETE"), deleteMembershipPlan);

module.exports = router;
