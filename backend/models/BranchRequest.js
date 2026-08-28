const mongoose = require("mongoose");

const branchRequestSchema = new mongoose.Schema(
    {
        // Reference to the gym requesting the branch
        gym: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Gym",
            required: true,
        },

        // Requested by (Gym Admin)
        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Branch Details
        branchName: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
        },
        phone: {
            type: String,
            trim: true,
        },
        alternatePhone: {
            type: String,
            trim: true,
        },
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
        latitude: {
            type: Number,
        },
        longitude: {
            type: Number,
        },
        openingTime: {
            type: String,
            default: "06:00",
        },
        closingTime: {
            type: String,
            default: "22:00",
        },
        image: {
            type: String,
            default: "",
        },
        manager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        // Request Reason/Notes
        reason: {
            type: String,
            default: "",
        },

        // Status workflow
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected", "Cancelled"],
            default: "Pending",
        },

        // Approved/Rejected by SuperAdmin
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SuperAdmin",
        },
        reviewedAt: {
            type: Date,
        },
        reviewNotes: {
            type: String,
            default: "",
        },

        // When approved, the created branch reference
        createdBranch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Branch",
        },

        // Track if request was created due to plan limit
        isPlanLimitRequest: {
            type: Boolean,
            default: false,
        },

        // Priority
        priority: {
            type: String,
            enum: ["Low", "Medium", "High", "Urgent"],
            default: "Medium",
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for faster queries
branchRequestSchema.index({ gym: 1, status: 1 });
branchRequestSchema.index({ status: 1, createdAt: -1 });
branchRequestSchema.index({ requestedBy: 1 });

module.exports = mongoose.model("BranchRequest", branchRequestSchema);