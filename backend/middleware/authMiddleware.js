const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Role = require("../models/Role");
const RolePermission = require("../models/RolePermission");

// =====================================================
// Authentication Middleware
// =====================================================

const authMiddleware = async (req, res, next) => {
  try {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token missing.",
      });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    const user = await User.findOne({
      _id: decoded.id,
      isDeleted: false,
    })
      .populate("role")
      .populate("gym")
      .populate("branch");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: `Account is ${user.status}.`,
      });
    }

    // ==========================================
    // Load Permissions
    // ==========================================

    const rolePermissions =
      await RolePermission.find({
        role: user.role._id,
        isAllowed: true,
      }).populate("permission");

    let permissions =
      rolePermissions
        .map((item) => item.permission)
        .filter(Boolean)
        .map((permission) => permission.code);

    if (permissions.length === 0 && Array.isArray(user.role?.permissions)) {
      permissions = user.role.permissions;
    }


    req.user = {
      _id: user._id,

      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,

      email: user.email,
      phone: user.phone,

      employeeId: user.employeeId,

      designation: user.designation,

      role: user.role,

      gym: user.gym,

      branch: user.branch,

      permissions,

      status: user.status,
    };

    next();

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

module.exports = authMiddleware;