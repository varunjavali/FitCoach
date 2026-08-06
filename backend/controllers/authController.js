const User = require("../models/User");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const RolePermission = require("../models/RolePermission");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// =====================================================
// Generate JWT Token
// =====================================================

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

// =====================================================
// Generate Refresh Token
// =====================================================

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

// =====================================================
// Load User Permissions
// =====================================================

const getUserPermissions = async (roleId) => {
  const rolePermissions = await RolePermission.find({
    role: roleId,
    isAllowed: true,
  }).populate("permission");

  return rolePermissions
    .map((rp) => rp.permission)
    .filter(Boolean)
    .map((permission) => ({
      id: permission._id,
      module: permission.module,
      action: permission.action,
      code: permission.code,
    }));
};

// =====================================================
// Register User
// =====================================================

exports.registerUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      gender,
      dob,
      email,
      phone,
      password,
      gym,
      branch,
      role,
      employeeId,
      designation,
      salary,
      address,
      city,
      state,
      country,
      pincode,
      emergencyContactName,
      emergencyContactPhone,
    } = req.body;

    // Check Existing Email

    const emailExists = await User.findOne({
      email,
      isDeleted: false,
    });

    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: "Email already exists.",
      });
    }

    // Check Existing Phone

    const phoneExists = await User.findOne({
      phone,
      isDeleted: false,
    });

    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: "Phone already exists.",
      });
    }

    // Employee ID

    if (employeeId) {
      const employeeExists = await User.findOne({
        employeeId,
        isDeleted: false,
      });

      if (employeeExists) {
        return res.status(400).json({
          success: false,
          message: "Employee ID already exists.",
        });
      }
    }

    // Check Role

    const roleData = await Role.findById(role);

    if (!roleData) {
      return res.status(404).json({
        success: false,
        message: "Role not found.",
      });
    }

    const user = new User({
      firstName,
      lastName,
      gender,
      dob,
      email,
      phone,
      password,
      gym,
      branch,
      role,
      employeeId,
      designation,
      salary,
      address,
      city,
      state,
      country,
      pincode,
      emergencyContactName,
      emergencyContactPhone,
      createdBy: req.user._id,
    });

    await user.save();

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================================
// Login User
// =====================================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find User

    const user = await User.findOne({
      email,
      isDeleted: false,
    })
      .populate("role")
      .populate("gym")
      .populate("branch");
      console.log("Login Email:", email);
console.log("User Found:", user);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Account Status

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: `Account is ${user.status}.`,
      });
    }

    // Account Locked

    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(423).json({
        success: false,
        message:
          "Account is temporarily locked. Please try again later.",
      });
    }

    // Password Check

    const match = await user.comparePassword(password);
    console.log("Stored Password:", user.password);
    console.log("Password Match:", match);
    if (!match) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(
          Date.now() + 30 * 60 * 1000
        );
      }

      await user.save();

      return res.status(400).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Reset Login Attempts

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();

    // Refresh Token

    const refreshToken = generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save();

    // Access Token

    const token = generateAccessToken(user);

    // Permissions

    const permissions =
      await getUserPermissions(user.role._id);

    return res.status(200).json({
      success: true,

      message: "Login successful.",

      token,

      refreshToken,

      firstLogin: user.isFirstLogin,

      user: {
        _id: user._id,

        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,

        email: user.email,
        phone: user.phone,

        profileImage: user.profileImage,

        employeeId: user.employeeId,

        designation: user.designation,

        status: user.status,

        gym: user.gym,

        branch: user.branch,

        role: {
          _id: user.role._id,
          name: user.role.name,
        },

        permissions,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:");
    console.error(error);
  
    return res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};
// =====================================================
// Logout
// =====================================================

exports.logout = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.refreshToken = "";

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Refresh Access Token
// =====================================================

exports.refreshToken = async (req, res) => {

  try {

    const { refreshToken } = req.body;

    if (!refreshToken) {

      return res.status(400).json({
        success: false,
        message: "Refresh token is required.",
      });

    }

    const user = await User.findOne({
      refreshToken,
      isDeleted: false,
    })
      .populate("role")
      .populate("gym")
      .populate("branch");

    if (!user) {

      return res.status(401).json({
        success: false,
        message: "Invalid refresh token.",
      });

    }

    const newAccessToken =
      generateAccessToken(user);

    const newRefreshToken =
      generateRefreshToken();

    user.refreshToken = newRefreshToken;

    await user.save();

    const permissions =
      await getUserPermissions(
        user.role._id
      );

    return res.status(200).json({

      success: true,

      token: newAccessToken,

      refreshToken: newRefreshToken,

      user: {

        _id: user._id,

        firstName: user.firstName,

        lastName: user.lastName,

        fullName: user.fullName,

        email: user.email,

        phone: user.phone,

        employeeId: user.employeeId,

        designation: user.designation,

        gym: user.gym,

        branch: user.branch,

        role: {
          _id: user.role._id,
          name: user.role.name,
        },

        permissions,

      },

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};

// =====================================================
// Change Password
// =====================================================

exports.changePassword = async (req, res) => {

  try {

    const {

      currentPassword,

      newPassword,

      confirmPassword,

    } = req.body;

    if (!currentPassword ||
        !newPassword ||
        !confirmPassword) {

      return res.status(400).json({

        success: false,

        message:
          "All password fields are required.",

      });

    }

    if (newPassword !== confirmPassword) {

      return res.status(400).json({

        success: false,

        message:
          "Passwords do not match.",

      });

    }

    const user = await User.findById(
      req.user._id
    );

    if (!user) {

      return res.status(404).json({

        success: false,

        message: "User not found.",

      });

    }

    const match =
      await user.comparePassword(
        currentPassword
      );

    if (!match) {

      return res.status(400).json({

        success: false,

        message:
          "Current password is incorrect.",

      });

    }

    user.password = newPassword;

    user.isFirstLogin = false;

    user.refreshToken = "";

    await user.save();

    return res.status(200).json({

      success: true,

      message:
        "Password changed successfully.",

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};
// =====================================================
// Forgot Password
// =====================================================

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({
      email,
      isDeleted: false,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    user.resetPasswordToken = resetToken;

    user.resetPasswordExpires = new Date(
      Date.now() + 60 * 60 * 1000
    );

    await user.save();

    // TODO:
    // Send Email
    // https://yourdomain.com/reset-password/${resetToken}

    return res.status(200).json({
      success: true,
      message:
        "Password reset link generated successfully.",
      resetToken,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Reset Password
// =====================================================

exports.resetPassword = async (req, res) => {

  try {

    const {
      token,
      password,
      confirmPassword,
    } = req.body;

    if (password !== confirmPassword) {

      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });

    }

    const user = await User.findOne({
      resetPasswordToken: token,
      isDeleted: false,
    });

    if (!user) {

      return res.status(404).json({
        success: false,
        message: "Invalid reset token.",
      });

    }

    if (
      !user.resetPasswordExpires ||
      user.resetPasswordExpires < new Date()
    ) {

      return res.status(400).json({
        success: false,
        message: "Reset token expired.",
      });

    }

    user.password = password;

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.refreshToken = "";

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Get Profile
// =====================================================

exports.getProfile = async (req, res) => {

  try {

    const user = await User.findById(req.user._id)
      .populate("gym")
      .populate("branch")
      .populate("role");

    if (!user) {

      return res.status(404).json({
        success: false,
        message: "User not found.",
      });

    }

    const permissions =
      await getUserPermissions(user.role._id);

    return res.status(200).json({

      success: true,

      data: {
        ...user.toObject(),
        permissions,
      },

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Update Profile
// =====================================================

exports.updateProfile = async (req, res) => {

  try {

    const user = await User.findById(
      req.user._id
    );

    if (!user) {

      return res.status(404).json({
        success: false,
        message: "User not found.",
      });

    }

    const {
      firstName,
      lastName,
      gender,
      dob,
      phone,
      address,
      city,
      state,
      country,
      pincode,
      emergencyContactName,
      emergencyContactPhone,
      profileImage,
    } = req.body;

    user.firstName =
      firstName ?? user.firstName;

    user.lastName =
      lastName ?? user.lastName;

    user.gender =
      gender ?? user.gender;

    user.dob =
      dob ?? user.dob;

    user.phone =
      phone ?? user.phone;

    user.address =
      address ?? user.address;

    user.city =
      city ?? user.city;

    user.state =
      state ?? user.state;

    user.country =
      country ?? user.country;

    user.pincode =
      pincode ?? user.pincode;

    user.emergencyContactName =
      emergencyContactName ??
      user.emergencyContactName;

    user.emergencyContactPhone =
      emergencyContactPhone ??
      user.emergencyContactPhone;

    user.profileImage =
      profileImage ??
      user.profileImage;

    user.updatedBy = req.user._id;

    await user.save();

    return res.status(200).json({

      success: true,

      message:
        "Profile updated successfully.",

      data: user,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};

// =====================================================
// Exports
// =====================================================

module.exports = {
  registerUser: exports.registerUser,
  login: exports.login,
  logout: exports.logout,
  refreshToken: exports.refreshToken,
  changePassword: exports.changePassword,
  forgotPassword: exports.forgotPassword,
  resetPassword: exports.resetPassword,
  getProfile: exports.getProfile,
  updateProfile: exports.updateProfile,
};