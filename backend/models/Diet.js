const mongoose = require("mongoose");

// =====================================================
// Meal Schema
// =====================================================

const mealSchema = new mongoose.Schema(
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
      enum: [
        "Breakfast",
        "Mid-Morning",
        "Lunch",
        "Evening Snack",
        "Dinner",
        "Bedtime Snack",
      ],
    },

    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unit: {
      type: String,
      default: "g",
    },

    calories: {
      type: Number,
      default: 0,
    },

    protein: {
      type: Number,
      default: 0,
    },

    carbs: {
      type: Number,
      default: 0,
    },

    fat: {
      type: Number,
      default: 0,
    },

    instructions: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  }
);

// =====================================================
// Diet Schema
// =====================================================

const dietSchema = new mongoose.Schema(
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
      required: false,
      index: true,
    },

    // =====================================================
    // Member
    // =====================================================

    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: false,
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
    // Diet Information
    // =====================================================

    dietName: {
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
        "Fat Loss",
        "Maintenance",
        "General Fitness",
      ],
      default: "General Fitness",
      index: true,
    },

    // =====================================================
    // Schedule
    // =====================================================

    startDate: {
      type: Date,
      required: false,
    },

    endDate: {
      type: Date,
      required: false,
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
      required: false,
      index: true,
    },

    // =====================================================
    // Nutrition Summary
    // =====================================================

    totalCalories: {
      type: Number,
      default: 0,
      min: 0,
    },

    protein: {
      type: Number,
      default: 0,
      min: 0,
    },

    carbs: {
      type: Number,
      default: 0,
      min: 0,
    },

    fat: {
      type: Number,
      default: 0,
      min: 0,
    },

    waterIntake: {
      type: Number,
      default: 3,
      min: 0,
    },

    // =====================================================
    // Diet Plan Template Fields (library/template diets)
    // =====================================================

    dietType: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================================
    // Meals
    // =====================================================

    meals: {
      type: [mealSchema],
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

    parentDiet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Diet",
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
// Virtuals
// =====================================================

dietSchema.virtual("totalMeals").get(function () {
  return this.meals.length;
});

// =====================================================
// Pre Save Hook
// Auto Calculate Nutrition
// =====================================================

dietSchema.pre("save", async function () {

  this.totalCalories = this.meals.reduce(
    (sum, meal) => sum + (meal.calories || 0),
    0
  );

  this.protein = this.meals.reduce(
    (sum, meal) => sum + (meal.protein || 0),
    0
  );

  this.carbs = this.meals.reduce(
    (sum, meal) => sum + (meal.carbs || 0),
    0
  );

  this.fat = this.meals.reduce(
    (sum, meal) => sum + (meal.fat || 0),
    0
  );

});

// =====================================================
// Compound Indexes
// =====================================================

// Member Diet History
dietSchema.index({
  member: 1,
  createdAt: -1,
});

// Assigned Trainer Diets
dietSchema.index({
  assignedTrainer: 1,
  status: 1,
});

// Gym Schedule
dietSchema.index({
  gym: 1,
  day: 1,
});

// Branch Schedule
dietSchema.index({
  branch: 1,
  day: 1,
});

// Branch Trainer Diets
dietSchema.index({
  branch: 1,
  assignedTrainer: 1,
});

// Member Daily Diet
dietSchema.index({
  member: 1,
  day: 1,
  status: 1,
});

// Active Diet Lookup
dietSchema.index({
  member: 1,
  status: 1,
  isDeleted: 1,
});

// Membership Lookup
dietSchema.index({
  currentMembership: 1,
});

// Goal Lookup
dietSchema.index({
  goal: 1,
});

// Visibility Lookup
dietSchema.index({
  visibility: 1,
});

// Version Lookup
dietSchema.index({
  version: 1,
});

// =====================================================
// Export
// =====================================================

module.exports = mongoose.model(
  "Diet",
  dietSchema
);