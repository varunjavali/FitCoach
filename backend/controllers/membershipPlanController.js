const MembershipPlan = require("../models/MembershipPlan");
const { getAuthGymId, toGymId, assertGymScope } = require("../utils/authHelpers");

// ======================================
// Create Membership Plan
// ======================================
const createMembershipPlan = async (req, res) => {
  try {
    const {
      planName,
      description,
      durationInDays,
      price,
      admissionFee,
      tax,
      discountAllowed,
      freezeAllowed,
      maxFreezeDays,
      personalTrainingIncluded,
      dietConsultationIncluded,
      status,
    } = req.body;

    const authGymId = toGymId(getAuthGymId(req));

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    if (!planName || !durationInDays || !price) {
      return res.status(400).json({
        success: false,
        message: "Plan Name, Duration, and Price are required.",
      });
    }

    // Check if a plan with the same name exists for this gym
    const existing = await MembershipPlan.findOne({
      gym: authGymId,
      planName: { $regex: new RegExp(`^${planName}$`, "i") },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Membership plan '${planName}' already exists.`,
      });
    }

    const plan = new MembershipPlan({
      gym: authGymId,
      branch: req.user.branch, // Default to creator's branch, though plans are gym-wide
      planName,
      description,
      durationInDays,
      price,
      admissionFee: admissionFee || 0,
      tax: tax || 0,
      discountAllowed,
      freezeAllowed,
      maxFreezeDays: maxFreezeDays || 30,
      personalTrainingIncluded,
      dietConsultationIncluded,
      status: status || "Active",
      createdBy: req.user._id,
    });

    await plan.save();

    res.status(201).json({
      success: true,
      message: "Membership plan created successfully.",
      data: plan,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// Get All Membership Plans
// ======================================
const getMembershipPlans = async (req, res) => {
  try {
    const authGymId = toGymId(getAuthGymId(req));

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    let filter = { gym: authGymId };
    
    // Allow filtering by status
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    // Search
    if (req.query.search) {
      filter.planName = { $regex: req.query.search, $options: "i" };
    }

    const plans = await MembershipPlan.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// Get Single Membership Plan
// ======================================
const getMembershipPlan = async (req, res) => {
  try {
    const plan = await MembershipPlan.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    const scope = assertGymScope(req, plan.gym);
    if (!scope.allowed) {
      return res.status(scope.status).json({
        success: false,
        message: scope.message,
      });
    }

    res.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// Update Membership Plan
// ======================================
const updateMembershipPlan = async (req, res) => {
  try {
    const {
      planName,
      description,
      durationInDays,
      price,
      admissionFee,
      tax,
      discountAllowed,
      freezeAllowed,
      maxFreezeDays,
      personalTrainingIncluded,
      dietConsultationIncluded,
      status,
    } = req.body;

    let plan = await MembershipPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    const scope = assertGymScope(req, plan.gym);
    if (!scope.allowed) {
      return res.status(scope.status).json({
        success: false,
        message: scope.message,
      });
    }

    // Check name conflict if name changed
    if (planName && planName !== plan.planName) {
      const existing = await MembershipPlan.findOne({
        gym: plan.gym,
        planName: { $regex: new RegExp(`^${planName}$`, "i") },
        _id: { $ne: plan._id },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Membership plan '${planName}' already exists.`,
        });
      }
    }

    plan.planName = planName || plan.planName;
    plan.description = description !== undefined ? description : plan.description;
    plan.durationInDays = durationInDays !== undefined ? durationInDays : plan.durationInDays;
    plan.price = price !== undefined ? price : plan.price;
    plan.admissionFee = admissionFee !== undefined ? admissionFee : plan.admissionFee;
    plan.tax = tax !== undefined ? tax : plan.tax;
    plan.discountAllowed = discountAllowed !== undefined ? discountAllowed : plan.discountAllowed;
    plan.freezeAllowed = freezeAllowed !== undefined ? freezeAllowed : plan.freezeAllowed;
    plan.maxFreezeDays = maxFreezeDays !== undefined ? maxFreezeDays : plan.maxFreezeDays;
    plan.personalTrainingIncluded = personalTrainingIncluded !== undefined ? personalTrainingIncluded : plan.personalTrainingIncluded;
    plan.dietConsultationIncluded = dietConsultationIncluded !== undefined ? dietConsultationIncluded : plan.dietConsultationIncluded;
    plan.status = status || plan.status;

    await plan.save();

    res.json({
      success: true,
      message: "Membership plan updated successfully.",
      data: plan,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// Delete Membership Plan
// ======================================
const deleteMembershipPlan = async (req, res) => {
  try {
    const plan = await MembershipPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    const scope = assertGymScope(req, plan.gym);
    if (!scope.allowed) {
      return res.status(scope.status).json({
        success: false,
        message: scope.message,
      });
    }

    // We should probably check if there are any active memberships linked to this plan
    // For now, soft delete isn't explicitly on the schema, but we can physically delete or just set status to Inactive.
    // Let's actually delete it for simplicity, or change it to inactive if relationships are an issue.
    // For now physical delete:
    await plan.deleteOne();

    res.json({
      success: true,
      message: "Membership plan deleted successfully.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = {
  createMembershipPlan,
  getMembershipPlans,
  getMembershipPlan,
  updateMembershipPlan,
  deleteMembershipPlan,
};
