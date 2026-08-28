const mongoose = require("mongoose");

const gymSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        gymCode: {
            type: String,
            unique: true,
            trim: true,
        },
        address: {
            street: { type: String, default: "" },
            city: { type: String, default: "" },
            state: { type: String, default: "" },
            zipCode: { type: String, default: "" },
            country: { type: String, default: "" },
        },
        logo: {
            type: String,
            default: "",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        subscriptionPlan: {
            type: String,
            enum: ["Basic", "Pro", "Enterprise"],
            default: "Basic",
        },
        subscriptionStatus: {
            type: String,
            enum: ["Active", "Expired", "Cancelled", "Trial"],
            default: "Trial",
        },
        subscriptionStartDate: {
            type: Date,
            default: Date.now,
        },
        subscriptionEndDate: {
            type: Date,
            default: null,
        },
        settings: {
            allowClientRegistration: { type: Boolean, default: true },
            allowTrainerRegistration: { type: Boolean, default: true },
            defaultMembershipDuration: { type: Number, default: 1 },
            timezone: { type: String, default: "UTC" },
        },
        // Primary Gym Admin Metadata
        adminName: {
            type: String,
            default: "",
            trim: true,
        },
        adminPhone: {
            type: String,
            default: "",
            trim: true,
        },
        // Account Management
        accountStatus: {
            type: String,
            enum: ["Active", "PendingActivation", "Suspended", "Inactive"],
            default: "Active",
        },
        mustChangePassword: {
            type: Boolean,
            default: false,
        },
        // Activation Token (for secure onboarding)
        activationToken: {
            type: String,
            default: null,
            select: false, // Don't return by default
        },
        activationTokenExpiry: {
            type: Date,
            default: null,
        },
        // Temporary Password Flag
        isTemporaryPassword: {
            type: Boolean,
            default: false,
        },
        // Audit Fields
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SuperAdmin",
            default: null,
        },
        lastLogin: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Gym", gymSchema);