const express = require("express");
const router = express.Router();
const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const requirePermission = require("../middleware/requirePermission");

const {
  renewMembership,
  getMembershipHistory,
  getCurrentMembership,
  cancelMembership,
} = require("../controllers/membershipController");

router.use(gymAuthMiddleware);

router.post("/renew/:clientId", requirePermission("memberships.renew"), renewMembership);
router.get("/history/:clientId", requirePermission("memberships.view"), getMembershipHistory);
router.get("/current/:clientId", requirePermission("memberships.view"), getCurrentMembership);
router.put("/cancel/:membershipId", requirePermission("memberships.renew"), cancelMembership);

module.exports = router;