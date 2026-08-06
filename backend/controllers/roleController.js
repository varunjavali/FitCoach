const Role = require("../models/Role");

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

    const roleExists = await Role.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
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
      permissions: permissions || [],
      isSystemRole: isSystemRole || false,
      createdBy: req.admin._id,
    });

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
    const roles = await Role.find()
      .populate("createdBy", "name email")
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
      .populate("createdBy", "name email");

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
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

    if (role.isSystemRole) {
      return res.status(403).json({
        success: false,
        message: "System roles cannot be modified.",
      });
    }

    if (name && name !== role.name) {
      const exists = await Role.findOne({
        name: { $regex: `^${name}$`, $options: "i" },
        _id: { $ne: role._id },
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
      role.permissions = permissions;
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

module.exports = {
  createRole,
  getRoles,
  getRole,
  updateRole,
  updateRoleStatus,
  deleteRole,
};