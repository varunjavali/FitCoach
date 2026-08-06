const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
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
    // Food Details
    // =====================================

    foodName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Vegetables",
        "Fruits",
        "Grains",
        "Dairy",
        "Meat",
        "Seafood",
        "Eggs",
        "Nuts",
        "Seeds",
        "Beverages",
        "Snacks",
        "Supplements",
        "Others",
      ],
    },

    servingSize: {
      type: Number,
      required: true,
      default: 100,
      min: 1,
    },

    servingUnit: {
      type: String,
      enum: [
        "g",
        "kg",
        "ml",
        "L",
        "Piece",
        "Cup",
        "Tbsp",
        "Tsp",
      ],
      default: "g",
    },

    // =====================================
    // Nutrition
    // =====================================

    calories: {
      type: Number,
      required: true,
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

    fiber: {
      type: Number,
      default: 0,
      min: 0,
    },

    sugar: {
      type: Number,
      default: 0,
      min: 0,
    },

    sodium: {
      type: Number,
      default: 0,
      min: 0,
    },

    cholesterol: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================
    // Media
    // =====================================

    image: {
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

foodSchema.virtual("displayName").get(function () {
  return `${this.foodName} (${this.servingSize}${this.servingUnit})`;
});

// =====================================
// Indexes
// =====================================

foodSchema.index({
  gym: 1,
  branch: 1,
  foodName: 1,
});

foodSchema.index({
  category: 1,
});

foodSchema.index({
  calories: 1,
});

foodSchema.index({
  isActive: 1,
});

foodSchema.index({
  isDeleted: 1,
});

module.exports = mongoose.model(
  "Food",
  foodSchema
);