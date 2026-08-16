const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createMembership,
  getMemberships,
  getMembership,
  getMembershipsByMember,
  renewMembership,
  freezeMembership,
  unfreezeMembership,
  cancelMembership,
  updateMembership,
  updateMembershipStatus,
  deleteMembership,
} = require("../controllers/membershipController");

// Protect all routes
router.use(authMiddleware);

// Create Membership
router.post("/", authorizePermission("MEMBERSHIP_CREATE"), createMembership);

// Read
router.get("/", authorizePermission("MEMBERSHIP_VIEW"), getMemberships);
router.get("/member/:memberId", authorizePermission("MEMBERSHIP_VIEW"), getMembershipsByMember);
router.get("/:id", authorizePermission("MEMBERSHIP_VIEW"), getMembership);

// Update / Actions
router.put("/:id", authorizePermission("MEMBERSHIP_UPDATE"), updateMembership);
router.patch("/:id/status", authorizePermission("MEMBERSHIP_UPDATE"), updateMembershipStatus);
router.post("/:id/renew", authorizePermission("MEMBERSHIP_UPDATE"), renewMembership);
router.patch("/:id/freeze", authorizePermission("MEMBERSHIP_UPDATE"), freezeMembership);
router.patch("/:id/unfreeze", authorizePermission("MEMBERSHIP_UPDATE"), unfreezeMembership);
router.patch("/:id/cancel", authorizePermission("MEMBERSHIP_UPDATE"), cancelMembership);

// Delete
router.delete("/:id", authorizePermission("MEMBERSHIP_DELETE"), deleteMembership);

module.exports = router;