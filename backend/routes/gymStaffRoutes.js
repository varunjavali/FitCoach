const express = require("express");
const router = express.Router();
const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const requirePermission = require("../middleware/requirePermission");
const {
  createStaff,
  getStaffList,
  getStaff,
  updateStaff,
  toggleStaffStatus,
  deleteStaff,
} = require("../controllers/gymStaffController");

router.use(gymAuthMiddleware);

router.get("/", requirePermission("staff.view"), getStaffList);
router.get("/:id", requirePermission("staff.view"), getStaff);

router.post("/", requirePermission("staff.manage"), createStaff);
router.put("/:id", requirePermission("staff.manage"), updateStaff);
router.put("/:id/toggle-status", requirePermission("staff.manage"), toggleStaffStatus);
router.delete("/:id", requirePermission("staff.manage"), deleteStaff);

module.exports = router;
