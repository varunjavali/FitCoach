const BranchRequest = require("../models/BranchRequest");
const Branch = require("../models/Branch");
const Gym = require("../models/Gym");
const Plan = require("../models/Plan");
const AuditLog = require("../models/AuditLog");

// Generate Branch Code (same logic as branchController)
const generateBranchCode = async (gymId) => {
    const gym = await Gym.findById(gymId);
    if (!gym) {
        throw new Error("Gym not found.");
    }
    const count = await Branch.countDocuments({
        gym: gymId,
        isDeleted: false,
    });
    return `${gym.gymCode}-BR${String(count + 1).padStart(2, "0")}`;
};

// =====================================================
// Create Branch Request (Gym Admin)
// =====================================================
const createBranchRequest = async (req, res) => {
    try {
        let {
            branchName,
            email,
            phone,
            alternatePhone,
            address,
            city,
            state,
            country,
            pincode,
            latitude,
            longitude,
            openingTime,
            closingTime,
            image,
            manager,
            reason,
            priority,
        } = req.body;

        const gymId = req.user.gym?._id || req.user.gym;

        if (!branchName || !gymId) {
            return res.status(400).json({
                success: false,
                message: "Branch name and Gym context are required.",
            });
        }

        // Check if gym exists
        const gym = await Gym.findById(gymId).populate("plan");
        if (!gym) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        // Check if branch name already exists for this gym
        const branchExists = await Branch.findOne({
            gym: gymId,
            branchName,
            isDeleted: false,
        });
        if (branchExists) {
            return res.status(400).json({
                success: false,
                message: "Branch with this name already exists.",
            });
        }

        // Check if there's already a pending request for this branch name
        const pendingRequest = await BranchRequest.findOne({
            gym: gymId,
            branchName,
            status: "Pending",
        });
        if (pendingRequest) {
            return res.status(400).json({
                success: false,
                message: "A pending request for this branch name already exists.",
            });
        }

        // Check plan limits
        const currentBranchCount = await Branch.countDocuments({
            gym: gymId,
            isDeleted: false,
        });

        const isPlanLimitRequest =
            gym.plan &&
            gym.plan.maxBranches > 0 &&
            currentBranchCount >= gym.plan.maxBranches;

        // Create the branch request
        const branchRequest = await BranchRequest.create({
            gym: gymId,
            requestedBy: req.user._id,
            branchName,
            email,
            phone,
            alternatePhone,
            address,
            city,
            state,
            country,
            pincode,
            latitude,
            longitude,
            openingTime: openingTime || "06:00",
            closingTime: closingTime || "22:00",
            image,
            manager,
            reason,
            priority: priority || "Medium",
            isPlanLimitRequest,
        });

        await AuditLog.create({
            action: "Branch Request Created",
            actorId: req.user._id,
            actorModel: "User",
            actorName: req.user.fullName,
            gym: gymId,
            details: `Requested new branch '${branchName}'${isPlanLimitRequest ? ' (Plan limit reached)' : ''}`,
            ipAddress: req.ip || "127.0.0.1",
        });

        return res.status(201).json({
            success: true,
            message: isPlanLimitRequest
                ? "Branch request submitted for approval (plan limit reached)."
                : "Branch request submitted for approval.",
            data: branchRequest,
        });
    } catch (error) {
        console.error("Create Branch Request Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Get Branch Requests for Gym (Gym Admin)
// =====================================================
const getMyBranchRequests = async (req, res) => {
    try {
        const gymId = req.user.gym?._id || req.user.gym;

        if (!gymId) {
            return res.status(403).json({
                success: false,
                message: "Gym context is required.",
            });
        }

        const { status, page = 1, limit = 20 } = req.query;

        let query = { gym: gymId };
        if (status) {
            query.status = status;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [requests, total] = await Promise.all([
            BranchRequest.find(query)
                .populate("requestedBy", "fullName email")
                .populate("reviewedBy", "name")
                .populate("createdBranch", "branchName branchCode")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            BranchRequest.countDocuments(query),
        ]);

        return res.status(200).json({
            success: true,
            count: requests.length,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            data: requests,
        });
    } catch (error) {
        console.error("Get My Branch Requests Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Get All Branch Requests (SuperAdmin)
// =====================================================
const getAllBranchRequests = async (req, res) => {
    try {
        const { status, gymId, page = 1, limit = 20 } = req.query;

        let query = {};
        if (status) {
            query.status = status;
        }
        if (gymId) {
            query.gym = gymId;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [requests, total] = await Promise.all([
            BranchRequest.find(query)
                .populate("gym", "gymName gymCode")
                .populate("requestedBy", "fullName email phone")
                .populate("reviewedBy", "name")
                .populate("createdBranch", "branchName branchCode")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            BranchRequest.countDocuments(query),
        ]);

        return res.status(200).json({
            success: true,
            count: requests.length,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            data: requests,
        });
    } catch (error) {
        console.error("Get All Branch Requests Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Get Single Branch Request
// =====================================================
const getBranchRequest = async (req, res) => {
    try {
        const request = await BranchRequest.findById(req.params.id)
            .populate("gym", "gymName gymCode")
            .populate("requestedBy", "fullName email phone")
            .populate("reviewedBy", "name")
            .populate("createdBranch", "branchName branchCode")
            .populate("manager", "fullName email phone");

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Branch request not found.",
            });
        }

        // Check authorization
        const authGymId = req.user.gym?._id || req.user.gym;
        const isSuperAdmin = req.admin || req.user.isSuperAdmin;

        if (!isSuperAdmin && authGymId && String(authGymId) !== String(request.gym._id)) {
            return res.status(403).json({
                success: false,
                message: "Access denied.",
            });
        }

        return res.status(200).json({
            success: true,
            data: request,
        });
    } catch (error) {
        console.error("Get Branch Request Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Approve Branch Request (SuperAdmin)
// =====================================================
const approveBranchRequest = async (req, res) => {
    try {
        const { reviewNotes } = req.body;

        const branchRequest = await BranchRequest.findById(req.params.id)
            .populate("gym");

        if (!branchRequest) {
            return res.status(404).json({
                success: false,
                message: "Branch request not found.",
            });
        }

        if (branchRequest.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Request is already ${branchRequest.status.toLowerCase()}.`,
            });
        }

        // Create the actual branch
        const branchCode = await generateBranchCode(branchRequest.gym._id);

        const branch = await Branch.create({
            branchCode,
            branchName: branchRequest.branchName,
            gym: branchRequest.gym._id,
            email: branchRequest.email,
            phone: branchRequest.phone,
            alternatePhone: branchRequest.alternatePhone,
            address: branchRequest.address,
            city: branchRequest.city,
            state: branchRequest.state,
            country: branchRequest.country,
            pincode: branchRequest.pincode,
            latitude: branchRequest.latitude,
            longitude: branchRequest.longitude,
            openingTime: branchRequest.openingTime,
            closingTime: branchRequest.closingTime,
            image: branchRequest.image,
            manager: branchRequest.manager,
            createdBy: branchRequest.requestedBy,
        });

        // Update gym branch count
        await Gym.findByIdAndUpdate(
            branchRequest.gym._id,
            {
                $inc: {
                    totalBranches: 1,
                },
            }
        );

        // Update the request
        branchRequest.status = "Approved";
        branchRequest.reviewedBy = req.admin._id;
        branchRequest.reviewedAt = new Date();
        branchRequest.reviewNotes = reviewNotes || "";
        branchRequest.createdBranch = branch._id;
        await branchRequest.save();

        await AuditLog.create({
            action: "Branch Request Approved",
            actorId: req.admin._id,
            actorModel: "SuperAdmin",
            actorName: req.admin.name,
            gym: branchRequest.gym._id,
            details: `Approved branch request for '${branchRequest.branchName}' - created branch ${branchCode}`,
            ipAddress: req.ip || "127.0.0.1",
        });

        return res.status(200).json({
            success: true,
            message: "Branch request approved and branch created.",
            data: {
                request: branchRequest,
                branch,
            },
        });
    } catch (error) {
        console.error("Approve Branch Request Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Reject Branch Request (SuperAdmin)
// =====================================================
const rejectBranchRequest = async (req, res) => {
    try {
        const { reviewNotes } = req.body;

        if (!reviewNotes || reviewNotes.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Review notes are required when rejecting a request.",
            });
        }

        const branchRequest = await BranchRequest.findById(req.params.id)
            .populate("gym");

        if (!branchRequest) {
            return res.status(404).json({
                success: false,
                message: "Branch request not found.",
            });
        }

        if (branchRequest.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Request is already ${branchRequest.status.toLowerCase()}.`,
            });
        }

        branchRequest.status = "Rejected";
        branchRequest.reviewedBy = req.admin._id;
        branchRequest.reviewedAt = new Date();
        branchRequest.reviewNotes = reviewNotes;
        await branchRequest.save();

        await AuditLog.create({
            action: "Branch Request Rejected",
            actorId: req.admin._id,
            actorModel: "SuperAdmin",
            actorName: req.admin.name,
            gym: branchRequest.gym._id,
            details: `Rejected branch request for '${branchRequest.branchName}'. Reason: ${reviewNotes}`,
            ipAddress: req.ip || "127.0.0.1",
        });

        return res.status(200).json({
            success: true,
            message: "Branch request rejected.",
            data: branchRequest,
        });
    } catch (error) {
        console.error("Reject Branch Request Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Cancel Branch Request (Gym Admin - only if pending)
// =====================================================
const cancelBranchRequest = async (req, res) => {
    try {
        const gymId = req.user.gym?._id || req.user.gym;

        const branchRequest = await BranchRequest.findOne({
            _id: req.params.id,
            gym: gymId,
        });

        if (!branchRequest) {
            return res.status(404).json({
                success: false,
                message: "Branch request not found.",
            });
        }

        if (branchRequest.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel a ${branchRequest.status.toLowerCase()} request.`,
            });
        }

        branchRequest.status = "Cancelled";
        await branchRequest.save();

        await AuditLog.create({
            action: "Branch Request Cancelled",
            actorId: req.user._id,
            actorModel: "User",
            actorName: req.user.fullName,
            gym: gymId,
            details: `Cancelled branch request for '${branchRequest.branchName}'`,
            ipAddress: req.ip || "127.0.0.1",
        });

        return res.status(200).json({
            success: true,
            message: "Branch request cancelled.",
            data: branchRequest,
        });
    } catch (error) {
        console.error("Cancel Branch Request Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =====================================================
// Get Branch Request Stats (SuperAdmin Dashboard)
// =====================================================
const getBranchRequestStats = async (req, res) => {
    try {
        const stats = await BranchRequest.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                },
            },
        ]);

        const formattedStats = {
            pending: 0,
            approved: 0,
            rejected: 0,
            cancelled: 0,
            total: 0,
        };

        stats.forEach((stat) => {
            const key = stat._id.toLowerCase();
            if (formattedStats.hasOwnProperty(key)) {
                formattedStats[key] = stat.count;
            }
            formattedStats.total += stat.count;
        });

        // Get recent pending requests count
        const pendingCount = await BranchRequest.countDocuments({ status: "Pending" });

        return res.status(200).json({
            success: true,
            data: {
                ...formattedStats,
                pendingCount,
            },
        });
    } catch (error) {
        console.error("Get Branch Request Stats Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createBranchRequest,
    getMyBranchRequests,
    getAllBranchRequests,
    getBranchRequest,
    approveBranchRequest,
    rejectBranchRequest,
    cancelBranchRequest,
    getBranchRequestStats,
};