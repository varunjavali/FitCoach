const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
    {
        action: {
            type: String,
            enum: [
                "ONBOARD_GYM",
                "CREATE_GYM_ADMIN",
                "ACTIVATE_GYM",
                "UPDATE_GYM",
                "DEACTIVATE_GYM",
                "CHANGE_PASSWORD",
                "SUSPEND_GYM",
                "CREATE_TRAINER",
                "CREATE_CLIENT",
                "UPDATE_SUBSCRIPTION",
                "OTHER",
            ],
            required: true,
        },
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SuperAdmin",
            default: null, // Null if action was system-triggered
        },
        gym: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Gym",
            default: null,
        },
        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        status: {
            type: String,
            enum: ["SUCCESS", "FAILED"],
            default: "SUCCESS",
        },
        errorMessage: {
            type: String,
            default: null,
        },
        ipAddress: {
            type: String,
            default: null,
        },
        userAgent: {
            type: String,
            default: null,
        },
        changes: {
            before: mongoose.Schema.Types.Mixed,
            after: mongoose.Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

// Index for fast querying by gym and timestamp
auditLogSchema.index({ gym: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
