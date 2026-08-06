const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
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
    // Supplier Details
    // =====================================

    supplierCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    supplierName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    companyName: {
      type: String,
      trim: true,
      default: "",
    },

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    contactPerson: {
      type: String,
      trim: true,
      default: "",
    },

    // =====================================
    // Contact Information
    // =====================================

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    alternatePhone: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    // =====================================
    // Address
    // =====================================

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

    // =====================================
    // Banking Details
    // =====================================

    bankName: {
      type: String,
      default: "",
    },

    accountHolderName: {
      type: String,
      default: "",
    },

    accountNumber: {
      type: String,
      default: "",
    },

    ifscCode: {
      type: String,
      default: "",
      uppercase: true,
    },

    upiId: {
      type: String,
      default: "",
    },

    // =====================================
    // Business Details
    // =====================================

    supplierType: {
      type: String,
      enum: [
        "Equipment",
        "Supplement",
        "Accessories",
        "Furniture",
        "Electronics",
        "Cleaning",
        "General",
      ],
      default: "General",
    },

    paymentTerms: {
      type: String,
      enum: [
        "Cash",
        "Credit",
        "Net 7",
        "Net 15",
        "Net 30",
        "Net 45",
        "Net 60",
      ],
      default: "Cash",
    },

    creditLimit: {
      type: Number,
      default: 0,
      min: 0,
    },

    notes: {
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

supplierSchema.virtual("displayName").get(function () {
  return `${this.supplierCode} - ${this.supplierName}`;
});

// =====================================
// Indexes
// =====================================

supplierSchema.index({
  gym: 1,
  branch: 1,
  supplierCode: 1,
});

supplierSchema.index({
  gym: 1,
  branch: 1,
  supplierName: 1,
});

supplierSchema.index({
  phone: 1,
});

supplierSchema.index({
  email: 1,
});

supplierSchema.index({
  supplierType: 1,
});

supplierSchema.index({
  isActive: 1,
});

supplierSchema.index({
  isDeleted: 1,
});

module.exports = mongoose.model(
  "Supplier",
  supplierSchema
);