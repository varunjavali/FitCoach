const mongoose = require("mongoose");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const RolePermission = require("../models/RolePermission");

// ======================================
// RolePermission Sync Helper
// ======================================
const syncRolePermissions = async (roleId, permissionCodes = []) => {
  if (!Array.isArray(permissionCodes)) return [];
  await RolePermission.deleteMany({ role: roleId });
  if (permissionCodes.length === 0) return [];

  const validObjectIds = permissionCodes.filter((id) => mongoose.Types.ObjectId.isValid(id));

  const permissions = await Permission.find({
    $or: [
      { code: { $in: permissionCodes } },
      ...(validObjectIds.length > 0 ? [{ _id: { $in: validObjectIds } }] : []),
    ],
    status: "Active",
  });

  const docs = permissions.map((p) => ({
    role: roleId,
    permission: p._id,
    isAllowed: true,
  }));

  if (docs.length > 0) {
    await RolePermission.insertMany(docs);
  }

  return permissions.map((p) => p._id);
};


// ======================================
// Tenant Scope Helper
// ======================================
// Returns the authenticated user's gym id (mirrors `req.user.gym` shape used by authMiddleware).
const getAuthGymId = (req) => req.user.gym?._id || req.user.gym;

// Normalizes a Gym reference (ObjectId or populated document) to its string id.
const toGymId = (gymRef) => {
  if (!gymRef) return null;
  if (typeof gymRef === "object" && gymRef._id) return String(gymRef._id);
  return String(gymRef);
};

// Verifies an acting gym staff member is operating inside their own tenant.
const assertGymScope = (req, targetGymId) => {
  const authGymId = toGymId(getAuthGymId(req));
  const targetGym = toGymId(targetGymId);

  if (!authGymId) {
    return {
      allowed: false,
      status: 403,
      message: "Gym context is required.",
    };
  }

  if (targetGym && authGymId !== targetGym) {
    return {
      allowed: false,
      status: 403,
      message: "Cannot access resources from another gym.",
    };
  }

  return { allowed: true };
};


// Create Role
const createRole = async (req, res) => {
  try {
    const { name, description, permissions, isSystemRole } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Role name is required.",
      });
    }

    // Tenant isolation: custom roles are always scoped to the authenticated gym.
    const gymId = req.user.gym?._id || req.user.gym;

    if (!gymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const roleExists = await Role.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
      $or: [{ gym: gymId }, { gym: null }],
    });

    if (roleExists) {
      return res.status(400).json({
        success: false,
        message: "Role already exists.",
      });
    }

    const role = new Role({
      name,
      description,
      permissions: [],
      isSystemRole: isSystemRole || false,
      gym: gymId,
      createdBy: req.user._id,
    });

    await role.save();
    const permObjectIds = await syncRolePermissions(role._id, permissions || []);
    role.permissions = permObjectIds;
    await role.save();

    res.status(201).json({
      success: true,
      message: "Role created successfully.",
      data: role,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// Get All Roles
const getRoles = async (req, res) => {
  try {
    const gymId = req.user.gym?._id || req.user.gym;

    if (!gymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    // Tenant isolation: return this gym's custom roles + platform system roles.
    const roles = await Role.find({
      isDeleted: false,
      $or: [{ gym: gymId }, { gym: null }],
    })
      .populate("createdBy", "name email")
      .populate("permissions")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: roles.length,
      data: roles,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get Single Role
const getRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("permissions");

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    // Tenant isolation: platform/system roles are globally visible; custom roles are gym-owned.
    const isPlatformRole = !role.gym;
    if (!isPlatformRole) {
      const scope = assertGymScope(req, role.gym);
      if (!scope.allowed) {
        return res.status(scope.status).json({
          success: false,
          message: scope.message,
        });
      }
    }

    res.json({
      success: true,
      data: role,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Update Role
const updateRole = async (req, res) => {
  try {
    const { name, description, permissions } = req.body;

    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    // Protect system role name from being modified, but allow permissions customization
    if (role.isSystemRole && name && name !== role.name) {
      return res.status(403).json({
        success: false,
        message: "System role names cannot be modified.",
      });
    }

    // Tenant isolation
    if (role.gym) {
      const scope = assertGymScope(req, role.gym);
      if (!scope.allowed) {
        return res.status(scope.status).json({
          success: false,
          message: scope.message,
        });
      }
    }

    if (name && name !== role.name && !role.isSystemRole) {
      const exists = await Role.findOne({
        name: { $regex: `^${name}$`, $options: "i" },
        _id: { $ne: role._id },
        $or: [{ gym: role.gym }, { gym: null }],
      });

      if (exists) {
        return res.status(400).json({
          success: false,
          message: "Role name already exists.",
        });
      }

      role.name = name;
    }

    if (description !== undefined) {
      role.description = description;
    }

    if (permissions !== undefined) {
      const permObjectIds = await syncRolePermissions(role._id, permissions);
      role.permissions = permObjectIds;
    }

    await role.save();


    res.json({
      success: true,
      message: "Role updated successfully.",
      data: role,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};


// Update Role Status
const updateRoleStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status.",
      });
    }

    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    if (role.isSystemRole) {
      return res.status(403).json({
        success: false,
        message: "System roles cannot be deactivated.",
      });
    }

    // Tenant isolation
    const scope = assertGymScope(req, role.gym);
    if (!scope.allowed) {
      return res.status(scope.status).json({
        success: false,
        message: scope.message,
      });
    }

    role.status = status;

    await role.save();

    res.json({
      success: true,
      message: "Role status updated successfully.",
      data: role,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Delete Role
const deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    if (role.isSystemRole) {
      return res.status(403).json({
        success: false,
        message: "System roles cannot be deleted.",
      });
    }

    // Tenant isolation
    const scope = assertGymScope(req, role.gym);
    if (!scope.allowed) {
      return res.status(scope.status).json({
        success: false,
        message: scope.message,
      });
    }

    await role.deleteOne();

    res.json({
      success: true,
      message: "Role deleted successfully.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get All System Permissions (grouped by module)
const getPermissions = async (req, res) => {

  try {
    const permissions = await Permission.find({ status: "Active" }).sort({ displayOrder: 1, module: 1 });

    const grouped = permissions.reduce((acc, perm) => {
      const mod = perm.module || "General";
      if (!acc[mod]) {
        acc[mod] = [];
      }
      acc[mod].push(perm);
      return acc;
    }, {});

    res.json({
      success: true,
      count: permissions.length,
      data: permissions,
      grouped,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  createRole,
  getRoles,
  getRole,
  updateRole,
  updateRoleStatus,
  deleteRole,
  getPermissions,
};