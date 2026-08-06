const mongoose = require("mongoose");

const exerciseSchema = new mongoose.Schema(
  {
    // =====================================
    // Organization
    // =====================================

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

    // =====================================
    // Exercise Details
    // =====================================

    exerciseName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    muscleGroup: {
      type: String,
      required: true,
      enum: [
        "Chest",
        "Back",
        "Shoulders",
        "Biceps",
        "Triceps",
        "Forearms",
        "Abs",
        "Obliques",
        "Quadriceps",
        "Hamstrings",
        "Glutes",
        "Calves",
        "Full Body",
        "Cardio",
      ],
    },

    equipment: {
      type: String,
      required: true,
      enum: [
        "Bodyweight",
        "Dumbbell",
        "Barbell",
        "Machine",
        "Cable",
        "Kettlebell",
        "Resistance Band",
        "Smith Machine",
        "EZ Bar",
        "Medicine Ball",
        "TRX",
        "Bench",
      ],
    },

    difficulty: {
      type: String,
      enum: [
        "Beginner",
        "Intermediate",
        "Advanced",
      ],
      default: "Beginner",
    },

    category: {
      type: String,
      enum: [
        "Strength",
        "Hypertrophy",
        "Powerlifting",
        "CrossFit",
        "Cardio",
        "Mobility",
        "Stretching",
        "Functional Training",
      ],
      default: "Strength",
    },

    // =====================================
    // Default Workout Configuration
    // =====================================

    defaultSets: {
      type: Number,
      min: 1,
      default: 3,
    },

    defaultReps: {
      type: Number,
      min: 1,
      default: 10,
    },

    defaultWeight: {
      type: Number,
      min: 0,
      default: 0,
    },

    defaultRest: {
      type: Number,
      min: 0,
      default: 60,
    },

    tempo: {
      type: String,
      trim: true,
      default: "",
    },

    // =====================================
    // Media
    // =====================================

    image: {
      type: String,
      default: "",
    },

    videoUrl: {
      type: String,
      default: "",
    },

    // =====================================
    // Instructions
    // =====================================

    instructions: {
      type: String,
      default: "",
    },

    tips: {
      type: String,
      default: "",
    },

    warnings: {
      type: String,
      default: "",
    },

    // =====================================
    // Status
    // =====================================

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================
// Virtual
// =====================================

exerciseSchema.virtual("displayName").get(function () {
  return `${this.exerciseName} (${this.muscleGroup})`;
});

// =====================================
// Indexes
// =====================================

exerciseSchema.index({
  gym: 1,
  branch: 1,
  exerciseName: 1,
});

exerciseSchema.index({
  muscleGroup: 1,
});

exerciseSchema.index({
  equipment: 1,
});

exerciseSchema.index({
  category: 1,
});

exerciseSchema.index({
  difficulty: 1,
});

exerciseSchema.index({
  isActive: 1,
});

exerciseSchema.index({
  isDeleted: 1,
});

module.exports = mongoose.model(
  "Exercise",
  exerciseSchema
);