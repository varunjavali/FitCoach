const User = require("../models/User");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const RolePermission = require("../models/RolePermission");
const Branch = require("../models/Branch");
const Member = require("../models/Member");
const Workout = require("../models/Workout");
const Diet = require("../models/Diet");
const Membership = require("../models/Membership");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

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

  // Return plain permission code strings so the frontend can do
  // simple array.includes("PAYMENT_VIEW") checks.
  return rolePermissions
    .map((rp) => rp.permission)
    .filter(Boolean)
    .map((permission) => permission.code)
    .filter(Boolean);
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

    // =====================================================
    // Tenant isolation: never trust body-supplied gym/branch.
    // The authenticated user's gym is the only allowed tenant.
    // =====================================================
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    // Resolve the gym for the new user from the authenticated tenant.
    const resolvedGym = gym || authGymId;

    if (String(resolvedGym) !== String(authGymId)) {
      return res.status(403).json({
        success: false,
        message: "Cannot create users for another gym.",
      });
    }

    // Resolve the branch for the new user from the authenticated tenant.
    const resolvedBranch = branch || req.user.branch;

    if (!resolvedBranch) {
      return res.status(400).json({
        success: false,
        message: "Branch is required.",
      });
    }

    const branchExists = await Branch.findOne({
      _id: resolvedBranch,
      gym: authGymId,
    });

    if (!branchExists) {
      return res.status(400).json({
        success: false,
        message: "Branch does not belong to your gym.",
      });
    }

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
      gym: resolvedGym,
      branch: resolvedBranch,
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

    const trainer = await Trainer.findOne({ email }).populate("gym");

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

    if (!trainer.isActive || trainer.status !== "Active") {
      return res.status(403).json({
        message: "Account is inactive or suspended. Please contact gym admin.",
      });
    }

    if (!trainer.gym || !trainer.gym.isActive) {
      return res.status(403).json({
        message: "Gym is not active. Please contact support.",
      });
    }

    const match = await bcrypt.compare(password, trainer.password);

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

    trainer.lastLogin = new Date();
    await trainer.save();

    const token = jwt.sign(
      {
        id: trainer._id,
        gymId: trainer.gym._id,
        role: "trainer",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const trainerResponse = trainer.toObject();
    delete trainerResponse.password;

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      trainer: trainerResponse,
      gym: trainer.gym,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};