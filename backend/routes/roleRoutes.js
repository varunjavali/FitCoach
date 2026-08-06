const express = require("express");

const router = express.Router();

const superAdminAuthMiddleware = require("../middleware/superAdminAuthMiddleware");

const {
  createRole,
  getRoles,
  getRole,
  updateRole,
  updateRoleStatus,
  deleteRole,
} = require("../controllers/roleController");

// Protect all routes
router.use(superAdminAuthMiddleware);

// Create Role
router.post("/", createRole);

// Get All Roles
router.get("/", getRoles);

// Get Single Role
router.get("/:id", getRole);

// Update Role
router.put("/:id", updateRole);

// Update Role Status
router.patch("/:id/status", updateRoleStatus);

// Delete Role
router.delete("/:id", deleteRole);

module.exports = router;