const mongoose = require("mongoose");

// =====================================================
// Progress Schema
// =====================================================

const progressSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    date: {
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
    height: {
      type: Number,
      required: true,
    },
    bmi: {
      type: Number,
      required: true,
    },
    bodyFat: {
      type: Number,
      default: 0,
      min: 0,
    },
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
    biceps: {
      type: Number,
      default: 0,
      min: 0,
    },
    forearm: {
      type: Number,
      default: 0,
    },
    thigh: {
      type: Number,
      default: 0,
    },
    shoulder: {
      type: Number,
      default: 0,
      min: 0,
    },
    neck: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    photo: {
      type: String,
      default: "",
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