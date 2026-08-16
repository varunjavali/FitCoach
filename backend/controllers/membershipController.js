const Membership = require("../models/Membership");
const MembershipPlan = require("../models/MembershipPlan");
const Member = require("../models/Member");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const User = require("../models/User");

// ======================================================
// Tenant Scope Helper
// ======================================================
// Normalizes a Gym reference (ObjectId or populated document) to its string id.
const toGymId = (gymRef) => {
  if (!gymRef) return null;
  if (typeof gymRef === "object" && gymRef._id) return String(gymRef._id);
  return String(gymRef);
};

// Gym-scoped membership lookup by id + ownership verification (§7).
const findOwnedMembership = async (req, id) => {
  const authGymId = toGymId(req.user?.gym?._id || req.user?.gym);

  if (!authGymId) {
    return { error: { status: 403, message: "Gym context is required." } };
  }

  const membership = await Membership.findOne({
    _id: id,
    gym: authGymId,
    isDeleted: false,
  });

  if (!membership) {
    return { error: { status: 404, message: "Membership not found." } };
  }

  return { membership };
};

// ======================================================
// Generate Membership Number
// Format: MEM-2026-000001
// ======================================================
// Tenant isolation: membership numbers are sequential per gym (§7).
const generateMembershipNumber = async (gymId) => {
  const year = new Date().getFullYear();

  const count = await Membership.countDocuments({
    gym: gymId,
    isDeleted: false,
  });

  return `MEM-${year}-${String(count + 1).padStart(6, "0")}`;
};

// ======================================================
// Create Membership
// ======================================================
const createMembership = async (req, res) => {
  try {
    const {
      gym,
      branch,
      member,
      trainer,
      membershipPlan,
      startDate,
      admissionFee,
      membershipFee,
      tax,
      discount,
      paidAmount,
      notes,
    } = req.body;

    // Required Fields
    if (
      !gym ||
      !branch ||
      !member ||
      !membershipPlan ||
      !startDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    // Tenant isolation: gym staff may only create memberships inside their own gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    if (String(authGymId) !== String(gym)) {
      return res.status(403).json({
        success: false,
        message: "Cannot create membership for another gym.",
      });
    }

    // Validate Gym
    const gymExists = await Gym.findById(gym);

    if (!gymExists) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    // Validate Branch
    const branchExists = await Branch.findOne({
      _id: branch,
      gym,
    });

    if (!branchExists) {
      return res.status(404).json({
        success: false,
        message: "Branch not found for selected gym.",
      });
    }

    // Validate Member
    const memberExists = await Member.findOne({
      _id: member,
      gym,
      branch,
    });

    if (!memberExists) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }
    // ---------------------------------------
    // Prevent Multiple Active Memberships
    // ---------------------------------------
    const activeMembership = await Membership.findOne({
      member,
      gym: authGymId,
      status: "Active",
      isDeleted: false,
    });

    if (activeMembership) {
      return res.status(400).json({
        success: false,
        message: "Member already has an active membership.",
      });
    }

    // ---------------------------------------
    // Validate Membership Plan
    // ---------------------------------------
    const plan = await MembershipPlan.findOne({
      _id: membershipPlan,
      gym,
      status: "Active",
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    // ---------------------------------------
    // Validate Trainer (Optional)
    // ---------------------------------------
    if (trainer) {
      const trainerExists = await User.findOne({
        _id: trainer,
        gym: authGymId,
      });

      if (!trainerExists) {
        return res.status(404).json({
          success: false,
          message: "Trainer not found.",
        });
      }
    }

    // ---------------------------------------
    // Calculate Membership Dates
    // ---------------------------------------
    const start = new Date(startDate);
    const end = new Date(start);

    switch (plan.durationType) {
      case "Days":
        end.setDate(end.getDate() + plan.duration);
        break;

      case "Months":
        end.setMonth(end.getMonth() + plan.duration);
        break;

      case "Years":
        end.setFullYear(end.getFullYear() + plan.duration);
        break;
    }

    const durationInDays = Math.ceil(
      (end.getTime() - start.getTime()) /
      (1000 * 60 * 60 * 24)
    );

    // ---------------------------------------
    // Pricing
    // ---------------------------------------
    const admission = Number(admissionFee ?? 0);

    const fee = Number(
      membershipFee ?? plan.amount
    );

    const taxAmount = Number(
      tax ?? plan.tax
    );

    const discountAmount = Number(
      discount ?? plan.discount
    );

    const totalAmount =
      admission +
      fee +
      taxAmount -
      discountAmount;

    const paid = Number(paidAmount ?? 0);

    // ---------------------------------------
    // Membership Number (gym-scoped)
    // ---------------------------------------
    const membershipNumber =
      await generateMembershipNumber(authGymId);
    // ---------------------------------------
    // Create Membership
    // ---------------------------------------
    const membership = await Membership.create({
      gym,
      branch,
      member,
      trainer: trainer || null,
      membershipPlan,

      membershipNumber,

      startDate: start,
      endDate: end,
      durationInDays,

      admissionFee: admission,
      membershipFee: fee,
      tax: taxAmount,
      discount: discountAmount,

      totalAmount,
      paidAmount: paid,

      notes,

      createdBy: req.user._id,
    });

    // ---------------------------------------
    // Update Member
    // ---------------------------------------
    memberExists.membership = membership._id;
    memberExists.status = "Active";

    if (trainer) {
      memberExists.trainer = trainer;
    }

    await memberExists.save();

    // ---------------------------------------
    // Fetch Complete Membership
    // ---------------------------------------
    const data = await Membership.findById(membership._id)
      .populate("gym", "gymName gymCode")
      .populate("branch", "branchName branchCode")
      .populate(
        "member",
        "memberCode fullName phone email"
      )
      .populate(
        "trainer",
        "employeeId fullName email"
      )
      .populate(
        "membershipPlan",
        "planCode planName duration durationType amount finalAmount"
      )
      .populate(
        "createdBy",
        "employeeId fullName"
      );

    // ---------------------------------------
    // Success Response
    // ---------------------------------------
    return res.status(201).json({
      success: true,
      message: "Membership created successfully.",
      data,
    });

  } catch (error) {
    console.error("Create Membership Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
// ======================================================
// Get All Memberships
// ======================================================
const getMemberships = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const {
      search,
      branch,
      member,
      trainer,
      status,
      paymentStatus,
    } = req.query;

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      gym: authGymId,
    };

    // -----------------------------------
    // Filters
    // -----------------------------------

    if (branch) filter.branch = branch;

    if (member) filter.member = member;

    if (trainer) filter.trainer = trainer;

    if (status) filter.status = status;

    if (paymentStatus)
      filter.paymentStatus = paymentStatus;

    // -----------------------------------
    // Search
    // -----------------------------------

    if (search) {
      filter.membershipNumber = {
        $regex: search,
        $options: "i",
      };
    }

    // -----------------------------------
    // Total Count
    // -----------------------------------

    const total =
      await Membership.countDocuments(filter);

    // -----------------------------------
    // Membership List
    // -----------------------------------

    const memberships = await Membership.find(
      filter
    )
      .populate(
        "gym",
        "gymCode gymName"
      )
      .populate(
        "branch",
        "branchCode branchName"
      )
      .populate(
        "member",
        "memberCode fullName phone"
      )
      .populate(
        "trainer",
        "employeeId fullName"
      )
      .populate(
        "membershipPlan",
        "planCode planName duration amount"
      )
      .populate(
        "createdBy",
        "employeeId fullName"
      )
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    // -----------------------------------
    // Response
    // -----------------------------------

    return res.status(200).json({
      success: true,
      totalRecords: total,
      currentPage: page,
      totalPages: Math.ceil(
        total / limit
      ),
      pageSize: limit,
      data: memberships,
    });

  } catch (error) {
    console.error(
      "Get Memberships Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
// ======================================================
// Get Single Membership
// ======================================================
const getMembership = async (req, res) => {
  try {
    // Tenant isolation: membership records are read strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const membership = await Membership.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("gym", "gymCode gymName")
      .populate("branch", "branchCode branchName")
      .populate(
        "member",
        "memberCode fullName phone email"
      )
      .populate(
        "trainer",
        "employeeId fullName email"
      )
      .populate("membershipPlan")
      .populate(
        "createdBy",
        "employeeId fullName"
      );

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: membership,
    });

  } catch (error) {
    console.error(
      "Get Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// ======================================================
// Get Memberships By Member
// ======================================================
const getMembershipsByMember = async (
  req,
  res
) => {
  try {
    // Tenant isolation: member-scoped memberships are gym-scoped (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const memberships =
      await Membership.find({
        member: req.params.memberId,
        gym: authGymId,
        isDeleted: false,
      })
        .populate(
          "gym",
          "gymCode gymName"
        )
        .populate(
          "branch",
          "branchCode branchName"
        )
        .populate(
          "trainer",
          "employeeId fullName"
        )
        .populate(
          "membershipPlan",
          "planCode planName duration amount"
        )
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: memberships.length,
      data: memberships,
    });

  } catch (error) {
    console.error(
      "Get Member Memberships Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
// ======================================================
// Renew Membership
// ======================================================
const renewMembership = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      startDate,
      membershipPlan,
      trainer,
      admissionFee,
      membershipFee,
      tax,
      discount,
      paidAmount,
      notes,
    } = req.body;

    // ---------------------------------------
    // Find Existing Membership (tenant-scoped)
    // ---------------------------------------
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const oldMembership = await Membership.findOne({
      _id: id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!oldMembership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found.",
      });
    }

    // ---------------------------------------
    // Validate Membership Plan (gym-scoped)
    // ---------------------------------------
    const plan = await MembershipPlan.findOne({
      _id: membershipPlan || oldMembership.membershipPlan,
      gym: authGymId,
      status: "Active",
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    // ---------------------------------------
    // Validate Trainer (gym-scoped)
    // ---------------------------------------
    if (trainer) {
      const trainerExists = await User.findOne({
        _id: trainer,
        gym: authGymId,
      });

      if (!trainerExists) {
        return res.status(404).json({
          success: false,
          message: "Trainer not found.",
        });
      }
    }

    // ---------------------------------------
    // Expire Previous Membership
    // ---------------------------------------
    oldMembership.status = "Expired";
    oldMembership.renewalDate = new Date();

    await oldMembership.save();

    // ---------------------------------------
    // Calculate Dates
    // ---------------------------------------
    const start = startDate
      ? new Date(startDate)
      : new Date();

    const end = new Date(start);

    switch (plan.durationType) {
      case "Days":
        end.setDate(end.getDate() + plan.duration);
        break;

      case "Months":
        end.setMonth(end.getMonth() + plan.duration);
        break;

      case "Years":
        end.setFullYear(end.getFullYear() + plan.duration);
        break;
    }

    const durationInDays = Math.ceil(
      (end.getTime() - start.getTime()) /
      (1000 * 60 * 60 * 24)
    );

    // ---------------------------------------
    // Pricing
    // ---------------------------------------
    const admission = Number(admissionFee ?? 0);

    const fee = Number(
      membershipFee ?? plan.amount
    );

    const taxAmount = Number(
      tax ?? plan.tax
    );

    const discountAmount = Number(
      discount ?? plan.discount
    );

    const totalAmount =
      admission +
      fee +
      taxAmount -
      discountAmount;

    const paid = Number(paidAmount ?? 0);

    // ---------------------------------------
    // Membership Number (gym-scoped)
    // ---------------------------------------
    const membershipNumber =
      await generateMembershipNumber(authGymId);
    // ---------------------------------------
    // Create Renewed Membership
    // ---------------------------------------
    const renewedMembership =
      await Membership.create({
        gym: authGymId,
        branch: oldMembership.branch,
        member: oldMembership.member,

        trainer:
          trainer || oldMembership.trainer,

        membershipPlan:
          membershipPlan ||
          oldMembership.membershipPlan,

        membershipNumber,

        startDate: start,
        endDate: end,
        durationInDays,

        admissionFee: admission,
        membershipFee: fee,
        tax: taxAmount,
        discount: discountAmount,

        totalAmount,
        paidAmount: paid,

        renewedFrom: oldMembership._id,

        notes:
          notes ||
          oldMembership.notes,

        createdBy: req.user._id,
      });

    // ---------------------------------------
    // Update Member
    // ---------------------------------------
    await Member.findByIdAndUpdate(
      oldMembership.member,
      {
        membership: renewedMembership._id,
        trainer:
          trainer || oldMembership.trainer,
        status: "Active",
      }
    );

    // ---------------------------------------
    // Return Response
    // ---------------------------------------
    const data =
      await Membership.findById(
        renewedMembership._id
      )
        .populate(
          "gym",
          "gymCode gymName"
        )
        .populate(
          "branch",
          "branchCode branchName"
        )
        .populate(
          "member",
          "memberCode fullName phone email"
        )
        .populate(
          "trainer",
          "employeeId fullName"
        )
        .populate(
          "membershipPlan",
          "planCode planName duration amount"
        )
        .populate(
          "renewedFrom",
          "membershipNumber startDate endDate"
        );

    return res.status(201).json({
      success: true,
      message:
        "Membership renewed successfully.",
      data,
    });

  } catch (error) {
    console.error(
      "Renew Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// ======================================================
// Freeze Membership
// ======================================================
const freezeMembership = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      freezeReason,
      freezeStartDate,
      freezeEndDate,
    } = req.body;

    const { membership, error } = await findOwnedMembership(req, id);

    if (error) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    if (membership.status !== "Active") {
      return res.status(400).json({
        success: false,
        message:
          "Only active memberships can be frozen.",
      });
    }

    membership.isFrozen = true;
    membership.status = "Frozen";

    membership.freezeReason =
      freezeReason || "";

    membership.freezeStartDate =
      freezeStartDate;

    membership.freezeEndDate =
      freezeEndDate;

    await membership.save();

    return res.status(200).json({
      success: true,
      message:
        "Membership frozen successfully.",
      data: membership,
    });

  } catch (error) {
    console.error(
      "Freeze Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
// ======================================================
// Unfreeze Membership
// ======================================================
const unfreezeMembership = async (req, res) => {
  try {
    const { id } = req.params;

    const { membership, error } = await findOwnedMembership(req, id);

    if (error) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    if (!membership.isFrozen) {
      return res.status(400).json({
        success: false,
        message: "Membership is not frozen.",
      });
    }

    membership.isFrozen = false;
    membership.status = "Active";

    membership.freezeReason = "";
    membership.freezeStartDate = null;
    membership.freezeEndDate = null;

    await membership.save();

    return res.status(200).json({
      success: true,
      message: "Membership unfrozen successfully.",
      data: membership,
    });

  } catch (error) {
    console.error(
      "Unfreeze Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// ======================================================
// Cancel Membership
// ======================================================
const cancelMembership = async (req, res) => {
  try {
    const { id } = req.params;

    const { notes } = req.body;

    const { membership, error } = await findOwnedMembership(req, id);

    if (error) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    if (membership.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Membership is already cancelled.",
      });
    }

    membership.status = "Cancelled";

    if (notes) {
      membership.notes = notes;
    }

    await membership.save();

    // Update Member Status
    await Member.findByIdAndUpdate(
      membership.member,
      {
        status: "Inactive",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Membership cancelled successfully.",
      data: membership,
    });

  } catch (error) {
    console.error(
      "Cancel Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
// ======================================================
// Update Membership
// ======================================================
const updateMembership = async (req, res) => {
  try {
    const { id } = req.params;

    const { membership, error } = await findOwnedMembership(req, id);

    if (error) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    const {
      trainer,
      membershipPlan,
      admissionFee,
      membershipFee,
      tax,
      discount,
      paidAmount,
      notes,
    } = req.body;

    // ---------------------------------------
    // Validate Trainer (gym-scoped)
    // ---------------------------------------
    if (trainer) {
      const authGymId = membership.gym?._id || membership.gym;

      const trainerExists = await User.findOne({
        _id: trainer,
        gym: authGymId,
      });

      if (!trainerExists) {
        return res.status(404).json({
          success: false,
          message: "Trainer not found.",
        });
      }

      membership.trainer = trainer;
    }

    // ---------------------------------------
    // Validate Membership Plan (gym-scoped)
    // ---------------------------------------
    if (membershipPlan) {
      const authGymId = membership.gym?._id || membership.gym;

      const plan = await MembershipPlan.findOne({
        _id: membershipPlan,
        gym: authGymId,
        status: "Active",
      });

      if (!plan) {
        return res.status(404).json({
          success: false,
          message: "Membership plan not found.",
        });
      }

      membership.membershipPlan = membershipPlan;
    }

    // ---------------------------------------
    // Update Pricing
    // ---------------------------------------
    if (admissionFee !== undefined)
      membership.admissionFee = Number(admissionFee);

    if (membershipFee !== undefined)
      membership.membershipFee = Number(membershipFee);

    if (tax !== undefined)
      membership.tax = Number(tax);

    if (discount !== undefined)
      membership.discount = Number(discount);

    if (paidAmount !== undefined)
      membership.paidAmount = Number(paidAmount);

    if (notes !== undefined)
      membership.notes = notes;

    // ---------------------------------------
    // Recalculate Total
    // ---------------------------------------
    membership.totalAmount =
      membership.admissionFee +
      membership.membershipFee +
      membership.tax -
      membership.discount;

    // balanceAmount & paymentStatus
    // will be recalculated by the model pre-save hook

    await membership.save();

    const updatedMembership =
      await Membership.findById(membership._id)
        .populate(
          "gym",
          "gymCode gymName"
        )
        .populate(
          "branch",
          "branchCode branchName"
        )
        .populate(
          "member",
          "memberCode fullName"
        )
        .populate(
          "trainer",
          "employeeId fullName"
        )
        .populate(
          "membershipPlan",
          "planCode planName"
        );

    return res.status(200).json({
      success: true,
      message: "Membership updated successfully.",
      data: updatedMembership,
    });

  } catch (error) {
    console.error(
      "Update Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// ======================================================
// Update Membership Status
// ======================================================
const updateMembershipStatus = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const { status } = req.body;

    const allowedStatuses = [
      "Active",
      "Expired",
      "Frozen",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership status.",
      });
    }

    const { membership, error } = await findOwnedMembership(req, id);

    if (error) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    membership.status = status;

    if (status === "Frozen") {
      membership.isFrozen = true;
    } else {
      membership.isFrozen = false;
    }

    await membership.save();

    return res.status(200).json({
      success: true,
      message: "Membership status updated successfully.",
      data: membership,
    });

  } catch (error) {
    console.error(
      "Update Membership Status Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
// ======================================================
// Delete Membership (Soft Delete)
// ======================================================
const deleteMembership = async (req, res) => {
  try {
    const { id } = req.params;

    const { membership, error } = await findOwnedMembership(req, id);

    if (error) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    // Prevent deleting active memberships
    if (membership.status === "Active") {
      return res.status(400).json({
        success: false,
        message:
          "Active memberships cannot be deleted. Cancel or expire it first.",
      });
    }

    // Soft Delete
    membership.isDeleted = true;

    await membership.save();

    return res.status(200).json({
      success: true,
      message: "Membership deleted successfully.",
    });

  } catch (error) {
    console.error(
      "Delete Membership Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// ======================================================
// Module Exports
// ======================================================

module.exports = {
  createMembership,
  getMemberships,
  getMembership,
  getMembershipsByMember,
  renewMembership,
  freezeMembership,
  unfreezeMembership,
  cancelMembership,
  updateMembership,
  updateMembershipStatus,
  deleteMembership,
};