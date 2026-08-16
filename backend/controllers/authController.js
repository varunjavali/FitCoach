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
// Member/Client Login
// =====================================================

exports.clientLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const member = await Member.findOne({
      email,
      isDeleted: false,
    }).populate("gym").populate("branch");

    if (!member) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (member.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: `Account is ${member.status}.`,
      });
    }

    const match = await member.comparePassword(password);
    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    member.lastLogin = new Date();
    await member.save();

    const token = jwt.sign(
      { id: member._id, type: "member" },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      member: {
        _id: member._id,
        memberCode: member.memberCode,
        firstName: member.firstName,
        lastName: member.lastName,
        fullName: member.fullName,
        email: member.email,
        phone: member.phone,
        profileImage: member.profileImage,
        gym: member.gym,
        branch: member.branch,
        assignedTrainer: member.assignedTrainer,
        currentMembership: member.currentMembership,
        status: member.status,
        fitnessGoal: member.fitnessGoal,
        height: member.height,
        weight: member.weight,
        bmi: member.bmi,
        isFirstLogin: member.isFirstLogin,
      },
    });
  } catch (error) {
    console.error("CLIENT LOGIN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Member/Client Change Password
// =====================================================

exports.clientChangePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const member = await Member.findById(req.member._id);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    const match = await member.comparePassword(currentPassword);
    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    member.password = newPassword;
    member.isFirstLogin = false;
    await member.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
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
// Get Member Profile
// =====================================================

exports.getMemberProfile = async (req, res) => {
  try {
    const member = await Member.findById(req.member._id)
      .populate("gym")
      .populate("branch")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("currentMembership")
      .select("-password");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: member,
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
// Update Member Profile
// =====================================================

exports.updateMemberProfile = async (req, res) => {
  try {
    const member = await Member.findById(req.member._id);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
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
      fitnessGoal,
      height,
      weight,
      bloodGroup,
      medicalNotes,
      allergies,
    } = req.body;

    if (firstName !== undefined) member.firstName = firstName;
    if (lastName !== undefined) member.lastName = lastName;
    if (gender !== undefined) member.gender = gender;
    if (dob !== undefined) member.dateOfBirth = dob;
    if (phone !== undefined) member.phone = phone;
    if (address !== undefined) member.address = address;
    if (city !== undefined) member.city = city;
    if (state !== undefined) member.state = state;
    if (country !== undefined) member.country = country;
    if (pincode !== undefined) member.pincode = pincode;
    if (emergencyContactName !== undefined) member.emergencyContactName = emergencyContactName;
    if (emergencyContactPhone !== undefined) member.emergencyContactPhone = emergencyContactPhone;
    if (profileImage !== undefined) member.profileImage = profileImage;
    if (fitnessGoal !== undefined) member.fitnessGoal = fitnessGoal;
    if (height !== undefined) member.height = height;
    if (weight !== undefined) member.weight = weight;
    if (bloodGroup !== undefined) member.bloodGroup = bloodGroup;
    if (medicalNotes !== undefined) member.medicalNotes = medicalNotes;
    if (allergies !== undefined) member.allergies = allergies;

    member.updatedBy = req.member._id;
    await member.save();

    const updatedMember = await Member.findById(member._id)
      .populate("gym")
      .populate("branch")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("currentMembership")
      .select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: updatedMember,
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
// Get Member Dashboard
// =====================================================

exports.getMemberDashboard = async (req, res) => {
  try {
    const member = await Member.findById(req.member._id)
      .populate("gym")
      .populate("branch")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("currentMembership")
      .select("-password");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    const WEEKDAYS = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const today = WEEKDAYS[new Date().getDay()];

    // Latest workout for today (assigned by trainer)
    const todayWorkoutDoc = await Workout.findOne({
      member: member._id,
      day: today,
    }).sort({ createdAt: -1 });

    // Latest diet for today (assigned by trainer)
    const todayDietDoc = await Diet.findOne({
      member: member._id,
      day: today,
    }).sort({ createdAt: -1 });

    // Current active membership
    const membershipDoc = await Membership.findOne({
      member: member._id,
      status: "Active",
    }).sort({ createdAt: -1 });

    const todayWorkout = todayWorkoutDoc
      ? {
        id: todayWorkoutDoc._id,
        title: todayWorkoutDoc.title,
        exerciseCount: todayWorkoutDoc.exercises.length,
      }
      : null;

    const todayDiet = todayDietDoc
      ? {
        id: todayDietDoc._id,
        title: todayDietDoc.title,
        calories: todayDietDoc.meals.reduce(
          (sum, meal) => sum + (meal.calories || 0),
          0
        ),
      }
      : null;

    const membership = membershipDoc
      ? {
        id: membershipDoc._id,
        badge: membershipDoc.badge || membershipDoc.membershipBadge,
        durationMonths: membershipDoc.durationMonths,
        startDate: membershipDoc.startDate,
        endDate: membershipDoc.endDate,
        totalFees: membershipDoc.totalFees,
        amountPaid: membershipDoc.amountPaid,
        balanceDue: membershipDoc.balanceDue,
        status: membershipDoc.status,
        remarks: membershipDoc.remarks,
      }
      : null;

    return res.status(200).json({
      success: true,
      data: {
        member: {
          id: member._id,
          memberCode: member.memberCode,
          name: member.fullName,
          firstName: member.firstName,
          lastName: member.lastName,
          email: member.email,
          phone: member.phone,
          age: member.age,
          gender: member.gender,
          height: member.height,
          weight: member.weight,
          goal: member.fitnessGoal,
          joiningDate: member.joiningDate,
          profileImage: member.profileImage,
        },
        today,
        todayWorkout,
        todayDiet,
        membership,
        notifications: [],
        upcomingSession: null,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: err.message,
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
  clientLogin: exports.clientLogin,
  clientChangePassword: exports.clientChangePassword,
  getMemberProfile: exports.getMemberProfile,
  updateMemberProfile: exports.updateMemberProfile,
  getMemberDashboard: exports.getMemberDashboard,
};
