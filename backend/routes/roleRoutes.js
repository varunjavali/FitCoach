const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const {
  createRole,
  getRoles,
  getRole,
  updateRole,
  updateRoleStatus,
  deleteRole,
  getPermissions,
} = require("../controllers/roleController");

// =====================================================
// Get System Permissions
// =====================================================
router.get(
  "/permissions",
  authMiddleware,
  getPermissions
);

// =====================================================
// Create Role
// =====================================================
router.post(
  "/",
  authMiddleware,
  authorizePermission("USER_CREATE", "ROLE_CREATE"),
  createRole
);

// =====================================================
// Get All Roles (dropdowns + roles page)
// =====================================================
router.get(
  "/",
  authMiddleware,
  authorizePermission("USER_VIEW", "ROLE_VIEW"),
  getRoles
);


// =====================================================
// Get Single Role
// =====================================================
router.get(
  "/:id",
  authMiddleware,
  authorizePermission("USER_VIEW"),
  getRole
);

// =====================================================
// Update Role
// =====================================================
router.put(
  "/:id",
  authMiddleware,
  authorizePermission("USER_UPDATE"),
  updateRole
);

// =====================================================
// Update Role Status
// =====================================================
router.patch(
  "/:id/status",
  authMiddleware,
  authorizePermission("USER_UPDATE"),
  updateRoleStatus
);

// =====================================================
// Delete Role
// =====================================================
router.delete(
  "/:id",
  authMiddleware,
  authorizePermission("USER_DELETE"),
  deleteRole
);

module.exports = router;