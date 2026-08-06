const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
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
    // Supplier
    // =====================================

    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
      index: true,
    },

    // =====================================
    // Item Details
    // =====================================

    itemCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    itemName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    brand: {
      type: String,
      trim: true,
      default: "",
    },

    model: {
      type: String,
      trim: true,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    // =====================================
    // Category
    // =====================================

    category: {
      type: String,
      enum: [
        "Equipment",
        "Supplement",
        "Accessory",
        "Merchandise",
        "Furniture",
        "Electronics",
        "Cleaning",
        "Office Supplies",
        "Others",
      ],
      required: true,
    },

    // =====================================
    // Pricing
    // =====================================

    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    taxPercentage: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =====================================
    // Stock
    // =====================================

    currentStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    minimumStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    maximumStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    unit: {
      type: String,
      enum: [
        "Piece",
        "Kg",
        "Gram",
        "Litre",
        "Bottle",
        "Box",
        "Packet",
        "Set",
      ],
      default: "Piece",
    },

    // =====================================
    // Item Location
    // =====================================

    storageLocation: {
      type: String,
      default: "",
    },

    rackNumber: {
      type: String,
      default: "",
    },

    // =====================================
    // Barcode / QR
    // =====================================

    barcode: {
      type: String,
      default: "",
    },

    qrCode: {
      type: String,
      default: "",
    },

    // =====================================
    // Equipment Details
    // =====================================

    serialNumber: {
      type: String,
      default: "",
    },

    warrantyExpiry: {
      type: Date,
    },

    purchaseDate: {
      type: Date,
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
// Virtuals
// =====================================

inventorySchema.virtual("stockValue").get(function () {
  return this.currentStock * this.purchasePrice;
});

inventorySchema.virtual("isLowStock").get(function () {
  return this.currentStock <= this.minimumStock;
});

inventorySchema.virtual("isOutOfStock").get(function () {
  return this.currentStock === 0;
});

inventorySchema.virtual("profitPerUnit").get(function () {
  return this.sellingPrice - this.purchasePrice;
});

// =====================================
// Indexes
// =====================================

inventorySchema.index({
  gym: 1,
  branch: 1,
  itemCode: 1,
});

inventorySchema.index({
  gym: 1,
  branch: 1,
  itemName: 1,
});

// inventorySchema.index({
//   supplier: 1,
// });

inventorySchema.index({
  category: 1,
});

inventorySchema.index({
  brand: 1,
});

inventorySchema.index({
  barcode: 1,
});

inventorySchema.index({
  currentStock: 1,
});

inventorySchema.index({
  isActive: 1,
});

inventorySchema.index({
  isDeleted: 1,
});

module.exports = mongoose.model(
  "Inventory",
  inventorySchema
);