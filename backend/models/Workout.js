const mongoose = require("mongoose");

// =====================================================
// Exercise Schema
// =====================================================

const exerciseSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    muscleGroup: {
      type: String,
      default: "",
      trim: true,
    },

    equipment: {
      type: String,
      default: "",
      trim: true,
    },

    sets: {
      type: Number,
      required: true,
      min: 1,
    },

    reps: {
      type: Number,
      required: true,
      min: 1,
    },

    weight: {
      type: Number,
      default: 0,
      min: 0,
    },

    rest: {
      type: Number,
      default: 60,
      min: 0,
    },

    tempo: {
      type: String,
      default: "",
      trim: true,
    },

    instructions: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  }
);

// =====================================================
// Workout Schema
// =====================================================

const workoutSchema = new mongoose.Schema(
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
    // Member
    // =====================================================

    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    currentMembership: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      default: null,
      index: true,
    },

    assignedTrainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // =====================================================
    // Workout Information
    // =====================================================

    workoutName: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    goal: {
      type: String,
      enum: [
        "Weight Loss",
        "Muscle Gain",
        "Strength",
        "Endurance",
        "General Fitness",
      ],
      default: "General Fitness",
      index: true,
    },

    difficulty: {
      type: String,
      enum: [
        "Beginner",
        "Intermediate",
        "Advanced",
      ],
      default: "Beginner",
      index: true,
    },
    // =====================================================
    // Schedule
    // =====================================================

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    day: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      required: true,
      index: true,
    },

    durationMinutes: {
      type: Number,
      default: 60,
      min: 1,
    },

    // =====================================================
    // Exercises
    // =====================================================

    exercises: {
      type: [exerciseSchema],
      default: [],
    },

    // =====================================================
    // Status
    // =====================================================

    status: {
      type: String,
      enum: [
        "Active",
        "Completed",
        "Cancelled",
      ],
      default: "Active",
      index: true,
    },

    completedDate: {
      type: Date,
      default: null,
    },

    isApproved: {
      type: Boolean,
      default: true,
    },

    visibility: {
      type: String,
      enum: [
        "Private",
        "Trainer",
        "Gym",
      ],
      default: "Trainer",
    },

    version: {
      type: Number,
      default: 1,
    },

    parentWorkout: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
      default: null,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    // =====================================================
    // Audit
    // =====================================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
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
// Virtual Fields
// =====================================================

workoutSchema.virtual("totalExercises").get(function () {
  return this.exercises.length;
});

// =====================================================
// Compound Indexes
// =====================================================

// Member Workout History
workoutSchema.index({
  member: 1,
  createdAt: -1,
});

// Assigned Trainer Workouts
workoutSchema.index({
  assignedTrainer: 1,
  status: 1,
});

// Gym Schedule
workoutSchema.index({
  gym: 1,
  day: 1,
});

// Branch Schedule
workoutSchema.index({
  branch: 1,
  day: 1,
});

// Branch Trainer Workouts
workoutSchema.index({
  branch: 1,
  assignedTrainer: 1,
});

// Member Daily Workout
workoutSchema.index({
  member: 1,
  day: 1,
  status: 1,
});

// Active Workout Lookup
workoutSchema.index({
  member: 1,
  status: 1,
  isDeleted: 1,
});

// Membership Lookup
workoutSchema.index({
  currentMembership: 1,
});

// Goal Lookup
workoutSchema.index({
  goal: 1,
});

// Difficulty Lookup
workoutSchema.index({
  difficulty: 1,
});

// =====================================================
// Export
// =====================================================

module.exports = mongoose.model(
  "Workout",
  workoutSchema
);