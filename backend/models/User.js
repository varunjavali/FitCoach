const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // =====================================================
    // Personal Information
    // =====================================================

    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      default: "",
      trim: true,
    },

    fullName: {
      type: String,
      trim: true,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },

    dob: {
      type: Date,
      default: null,
    },

    profileImage: {
      type: String,
      default: "",
    },

    // =====================================================
    // Login Information
    // =====================================================

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    refreshToken: {
      type: String,
      default: "",
    },

    // =====================================================
    // Organization
    // =====================================================

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      default: null,
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },

    // =====================================================
    // Role
    // =====================================================

    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },

    // =====================================================
    // Employee Information
    // =====================================================

    employeeId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    designation: {
      type: String,
      default: "",
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    salary: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================================
    // Address
    // =====================================================

    address: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    country: {
      type: String,
      default: "India",
    },

    pincode: {
      type: String,
      default: "",
    },

    // =====================================================
    // Emergency Contact
    // =====================================================

    emergencyContactName: {
      type: String,
      default: "",
    },

    emergencyContactPhone: {
      type: String,
      default: "",
    },

    // =====================================================
    // Device Information
    // =====================================================

    deviceToken: {
      type: String,
      default: "",
    },

    // =====================================================
    // Account Status
    // =====================================================

    status: {
      type: String,
      enum: [
        "Active",
        "Inactive",
        "Suspended",
      ],
      default: "Active",
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isFirstLogin: {
      type: Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
    resetPasswordToken: {
        type: String,
        default: null,
      },
      
      resetPasswordExpires: {
        type: Date,
        default: null,
      },

    // =====================================================
    // Security
    // =====================================================

    failedLoginAttempts: {
      type: Number,
      default: 0,
    },

    lockUntil: {
      type: Date,
      default: null,
    },

    // =====================================================
    // Audit
    // =====================================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// Generate Full Name
// =====================================================

userSchema.pre("save", function () {
  this.fullName =
    `${this.firstName} ${this.lastName}`.trim();
});

// =====================================================
// Hash Password
// =====================================================

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(this.password, salt);
});

// =====================================================
// Compare Passwords
// =====================================================

userSchema.methods.comparePassword =
  async function (password) {

    return await bcrypt.compare(
      password,
      this.password
    );

};

// =====================================================
// Virtual
// =====================================================

userSchema.virtual("isLocked").get(function () {

  return !!(
    this.lockUntil &&
    this.lockUntil > Date.now()
  );

});

// =====================================================
// Indexes
// =====================================================

userSchema.index({
  gym: 1,
});

userSchema.index({
  branch: 1,
});

userSchema.index({
  role: 1,
});

userSchema.index({
  status: 1,
});

userSchema.index({
  isDeleted: 1,
});

module.exports = mongoose.model(
  "User",
  userSchema
);