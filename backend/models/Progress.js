const mongoose = require("mongoose");

// =====================================================
// Progress Schema
// =====================================================

const progressSchema = new mongoose.Schema(
  {
    // =====================================================
    // Organization
    // =====================================================

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
      index: true,
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },

    // =====================================================
    // Member Information
    // =====================================================

    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    membership: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      required: true,
      index: true,
    },

    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // =====================================================
    // Progress Date
    // =====================================================

    progressDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    // =====================================================
    // Basic Measurements
    // =====================================================

    height: {
      type: Number,
      required: true,
      min: 0,
    },

    weight: {
      type: Number,
      required: true,
      min: 0,
    },

    // =====================================================
    // Body Composition
    // =====================================================

    bodyFat: {
      type: Number,
      default: 0,
      min: 0,
    },

    muscleMass: {
      type: Number,
      default: 0,
      min: 0,
    },

    visceralFat: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================================
    // Body Measurements (cm)
    // =====================================================

    chest: {
      type: Number,
      default: 0,
      min: 0,
    },

    waist: {
      type: Number,
      default: 0,
      min: 0,
    },

    hip: {
      type: Number,
      default: 0,
      min: 0,
    },

    shoulders: {
      type: Number,
      default: 0,
      min: 0,
    },

    neck: {
      type: Number,
      default: 0,
      min: 0,
    },

    leftArm: {
      type: Number,
      default: 0,
      min: 0,
    },

    rightArm: {
      type: Number,
      default: 0,
      min: 0,
    },

    leftForearm: {
      type: Number,
      default: 0,
      min: 0,
    },

    rightForearm: {
      type: Number,
      default: 0,
      min: 0,
    },

    leftThigh: {
      type: Number,
      default: 0,
      min: 0,
    },

    rightThigh: {
      type: Number,
      default: 0,
      min: 0,
    },

    leftCalf: {
      type: Number,
      default: 0,
      min: 0,
    },

    rightCalf: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================================
    // Progress Photos
    // =====================================================

    frontPhoto: {
      type: String,
      default: "",
      trim: true,
    },

    backPhoto: {
      type: String,
      default: "",
      trim: true,
    },

    leftSidePhoto: {
      type: String,
      default: "",
      trim: true,
    },

    rightSidePhoto: {
      type: String,
      default: "",
      trim: true,
    },

    // =====================================================
    // Notes
    // =====================================================

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    // =====================================================
    // Extra
    // =====================================================

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

// =====================================================
// Virtual BMI
// BMI = weight / (height in meters)^2
// Height is stored in centimeters
// =====================================================

progressSchema.virtual("bmi").get(function () {
  if (!this.height || !this.weight) {
    return 0;
  }

  const heightInMeters = this.height / 100;

  return Number(
    (this.weight / (heightInMeters * heightInMeters)).toFixed(2)
  );
});

// =====================================================
// Virtual Total Measurements
// =====================================================

progressSchema.virtual("measurementCount").get(function () {
  return 13;
});

// =====================================================
// Compound Indexes
// =====================================================

// Member Progress History
progressSchema.index({
  member: 1,
  progressDate: -1,
});

// Trainer Progress
progressSchema.index({
  trainer: 1,
  progressDate: -1,
});

// Branch Progress
progressSchema.index({
  branch: 1,
  progressDate: -1,
});

// Latest Progress Lookup
progressSchema.index({
  member: 1,
  createdAt: -1,
});

// =====================================================
// Export
// =====================================================

module.exports = mongoose.model(
  "Progress",
  progressSchema
);