const Progress = require("../models/Progress");
const Member = require("../models/Member");
const Membership = require("../models/Membership");

// =====================================================
// Create Progress
// =====================================================

exports.createProgress = async (req, res) => {
  try {
    const {
      gym,
      branch,
      member,
      membership,
      trainer,
      progressDate,
      height,
      weight,
      bodyFat,
      muscleMass,
      visceralFat,
      chest,
      waist,
      hip,
      shoulders,
      neck,
      leftArm,
      rightArm,
      leftForearm,
      rightForearm,
      leftThigh,
      rightThigh,
      leftCalf,
      rightCalf,
      frontPhoto,
      backPhoto,
      leftSidePhoto,
      rightSidePhoto,
      notes,
    } = req.body;

    if (!clientId) {
      return res.status(422).json({ message: "Client ID is required" });
    }

    // Verify client exists, is active, and is assigned to this trainer
    const client = await Client.findOne({
      _id: clientId,
      gym: req.gym._id,
      trainer: req.trainer._id,
      isActive: true,
    });

    if (!client) {
      return res.status(403).json({
        message: "Client not found or not assigned to you",
      });
    }

    const targetGym = gym || authGymId;

    if (String(authGymId) !== String(targetGym)) {
      return res.status(403).json({
        success: false,
        message: "Cannot create progress for another gym.",
      });
    }

    // ===========================
    // Validate Member (gym-scoped)
    // ===========================

    const memberExists = await Member.findOne({
      _id: member,
      gym: authGymId,
      isDeleted: false,
    });

    if (!memberExists) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // ===========================
    // Validate Membership (gym-scoped)
    // ===========================

    const membershipExists = await Membership.findOne({
      _id: membership,
      gym: authGymId,
      isDeleted: false,
    });

    if (!membershipExists) {
      return res.status(404).json({
        success: false,
        message: "Membership not found",
      });
    }

    if (membershipExists.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Member does not have an active membership",
      });
    }

    // ===========================
    // Create Progress
    // ===========================

    const progress = await Progress.create({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: client._id,
      date,
      weight,
      height,
      weight,
      bodyFat,
      muscleMass,
      visceralFat,
      chest,
      waist,
      hip,
      shoulders,
      neck,
      leftArm,
      rightArm,
      leftForearm,
      rightForearm,
      leftThigh,
      rightThigh,
      leftCalf,
      rightCalf,
      frontPhoto,
      backPhoto,
      leftSidePhoto,
      rightSidePhoto,
      notes,
      createdBy: req.user._id,
    });

    const createdProgress = await Progress.findById(progress._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberId firstName lastName mobile")
      .populate("membership", "membershipNumber")
      .populate("trainer", "firstName lastName")
      .populate("createdBy", "firstName lastName");

    return res.status(201).json({
      success: true,
      message: "Progress created successfully",
      data: createdProgress,
    });
  } catch (error) {
    console.error("Create Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get All Progress
// ===============================
exports.getProgressList = async (req, res) => {
  try {
    const progress = await Progress.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .sort({ createdAt: -1 });

    res.json(progress);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get Client Progress
// ===============================
exports.getClientProgress = async (req, res) => {
  try {
    // Verify client exists and is assigned to this trainer
    const client = await Client.findOne({
      _id: req.params.clientId,
      gym: req.gym._id,
      trainer: req.trainer._id,
      isActive: true,
    });

    if (!client) {
      return res.status(403).json({
        message: "Client not found or not assigned to you",
      });
    }

    const progress = await Progress.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: req.params.clientId,
    }).sort({ createdAt: -1 });

    res.json(progress);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get Single Progress
// ===============================
exports.getProgress = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      member,
      trainer,
      branch,
      gym,
      startDate,
      endDate,
    } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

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

    if (branch) filter.branch = branch;

    if (member) filter.member = member;

    if (trainer) filter.trainer = trainer;

    if (startDate || endDate) {
      filter.progressDate = {};

      if (startDate) {
        filter.progressDate.$gte = new Date(startDate);
      }

      if (endDate) {
        filter.progressDate.$lte = new Date(endDate);
      }
    }

    const total = await Progress.countDocuments(filter);

    const progress = await Progress.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberId firstName lastName mobile")
      .populate("membership", "membershipNumber")
      .populate("trainer", "firstName lastName")
      .populate("createdBy", "firstName lastName")
      .sort({
        progressDate: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      totalRecords: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      count: progress.length,
      data: progress,
    });
  } catch (error) {
    console.error("Get Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================================
// Get Single Progress
// =====================================================

exports.getSingleProgress = async (req, res) => {
  try {
    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const progress = await Progress.findOne({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    }).populate("client", "name email phone");

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error("Get Single Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get Progress By Member
// =====================================================

exports.getProgressByMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const memberExists = await Member.findOne({
      _id: memberId,
      gym: authGymId,
      isDeleted: false,
    });

    if (!memberExists) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const progress = await Progress.find({
      member: memberId,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("trainer", "firstName lastName")
      .populate("membership", "membershipNumber")
      .sort({
        progressDate: -1,
      });

    return res.status(200).json({
      success: true,
      count: progress.length,
      data: progress,
    });
  } catch (error) {
    console.error("Get Member Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get Latest Progress
// =====================================================

exports.getLatestProgress = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const latest = await Progress.findOne({
      member: memberId,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("member", "memberId firstName lastName")
      .populate("trainer", "firstName lastName")
      .sort({
        progressDate: -1,
      });

    if (!latest) {
      return res.status(404).json({
        success: false,
        message: "No progress found",
      });
    }

    return res.status(200).json({
      success: true,
      data: latest,
    });
  } catch (error) {
    console.error("Latest Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Search Progress
// =====================================================

exports.searchProgress = async (req, res) => {
  try {
    const { keyword } = req.query;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required",
      });
    }

    // Tenant isolation: member search and progress records are gym-scoped (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    // Search matching members (gym-scoped)
    const members = await Member.find({
      gym: authGymId,
      isDeleted: false,
      $or: [
        {
          firstName: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          lastName: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          memberId: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          mobile: {
            $regex: keyword,
            $options: "i",
          },
        },
      ],
    }).select("_id");

    const memberIds = members.map((m) => m._id);

    const progress = await Progress.find({
      isDeleted: false,
      gym: authGymId,
      member: {
        $in: memberIds,
      },
    })
      .populate("member", "memberId firstName lastName mobile")
      .populate("trainer", "firstName lastName")
      .populate("membership", "membershipNumber")
      .sort({
        progressDate: -1,
      });

    return res.status(200).json({
      success: true,
      count: progress.length,
      data: progress,
    });
  } catch (error) {
    console.error("Search Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================================
// Update Progress
// =====================================================

exports.updateProgress = async (req, res) => {
  try {
    const progress = await Progress.findOneAndUpdate(
      {
        _id: req.params.id,
        gym: req.gym._id,
        trainer: req.trainer._id,
      },
      req.body,
      {
        new: true,
      }
    );

    // ==========================================
    // Find Progress (tenant-scoped)
    // ==========================================

    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const progress = await Progress.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress record not found",
      });
    }

    // ==========================================
    // Validate Member
    // ==========================================

    if (member) {
      const memberExists = await Member.findOne({
        _id: member,
        gym: authGymId,
        isDeleted: false,
      });

      if (!memberExists) {
        return res.status(404).json({
          success: false,
          message: "Member not found",
        });
      }

      progress.member = member;
    }

    // ==========================================
    // Validate Membership
    // ==========================================

    if (membership) {
      const membershipExists = await Membership.findOne({
        _id: membership,
        gym: authGymId,
        isDeleted: false,
      });

      if (!membershipExists) {
        return res.status(404).json({
          success: false,
          message: "Membership not found",
        });
      }

      if (membershipExists.status !== "Active") {
        return res.status(400).json({
          success: false,
          message: "Membership is not active",
        });
      }

      progress.membership = membership;
    }

    // ==========================================
    // Update Fields
    // ==========================================

    // §7: gym ownership is immutable — never allow a client to reassign the tenant.
    if (gym !== undefined) progress.gym = authGymId;

    if (branch !== undefined) progress.branch = branch;

    if (trainer !== undefined) progress.trainer = trainer;

    if (progressDate !== undefined)
      progress.progressDate = progressDate;

    if (height !== undefined) progress.height = height;

    if (weight !== undefined) progress.weight = weight;

    if (bodyFat !== undefined)
      progress.bodyFat = bodyFat;

    if (muscleMass !== undefined)
      progress.muscleMass = muscleMass;

    if (visceralFat !== undefined)
      progress.visceralFat = visceralFat;

    if (chest !== undefined)
      progress.chest = chest;

    if (waist !== undefined)
      progress.waist = waist;

    if (hip !== undefined)
      progress.hip = hip;

    if (shoulders !== undefined)
      progress.shoulders = shoulders;

    if (neck !== undefined)
      progress.neck = neck;

    if (leftArm !== undefined)
      progress.leftArm = leftArm;

    if (rightArm !== undefined)
      progress.rightArm = rightArm;

    if (leftForearm !== undefined)
      progress.leftForearm = leftForearm;

    if (rightForearm !== undefined)
      progress.rightForearm = rightForearm;

    if (leftThigh !== undefined)
      progress.leftThigh = leftThigh;

    if (rightThigh !== undefined)
      progress.rightThigh = rightThigh;

    if (leftCalf !== undefined)
      progress.leftCalf = leftCalf;

    if (rightCalf !== undefined)
      progress.rightCalf = rightCalf;

    if (frontPhoto !== undefined)
      progress.frontPhoto = frontPhoto;

    if (backPhoto !== undefined)
      progress.backPhoto = backPhoto;

    if (leftSidePhoto !== undefined)
      progress.leftSidePhoto = leftSidePhoto;

    if (rightSidePhoto !== undefined)
      progress.rightSidePhoto = rightSidePhoto;

    if (notes !== undefined)
      progress.notes = notes;

    // ==========================================
    // Save
    // ==========================================

    await progress.save();

    const updatedProgress = await Progress.findById(progress._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberId firstName lastName mobile")
      .populate("membership", "membershipNumber")
      .populate("trainer", "firstName lastName")
      .populate("createdBy", "firstName lastName");

    return res.status(200).json({
      success: true,
      message: "Progress updated successfully",
      data: updatedProgress,
    });

  } catch (error) {
    console.error("Update Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================================
// Delete Progress (Soft Delete)
// =====================================================

exports.deleteProgress = async (req, res) => {
  try {
    // Tenant isolation
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const progress = await Progress.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress record not found",
      });
    }

    progress.isDeleted = true;

    await progress.save();

    return res.status(200).json({
      success: true,
      message: "Progress deleted successfully",
    });
  } catch (error) {
    console.error("Delete Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// Delete Progress
// ===============================
exports.deleteProgress = async (req, res) => {
  try {
    const progress = await Progress.findOneAndDelete({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    });

exports.getProgressStatistics = async (req, res) => {
  try {
    // Tenant isolation: statistics always use the authenticated gym, never client-supplied (§7).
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

    if (req.query.branch) {
      filter.branch = req.query.branch;
    }

    if (req.query.member) {
      filter.member = req.query.member;
    }

    const progress = await Progress.find(filter);

    const totalRecords = progress.length;

    const latestWeight =
      totalRecords > 0 ? progress[totalRecords - 1].weight : 0;

    const averageWeight =
      totalRecords > 0
        ? (
          progress.reduce((sum, item) => sum + item.weight, 0) /
          totalRecords
        ).toFixed(2)
        : 0;

    const averageBodyFat =
      totalRecords > 0
        ? (
          progress.reduce((sum, item) => sum + item.bodyFat, 0) /
          totalRecords
        ).toFixed(2)
        : 0;

    const averageMuscleMass =
      totalRecords > 0
        ? (
          progress.reduce((sum, item) => sum + item.muscleMass, 0) /
          totalRecords
        ).toFixed(2)
        : 0;

    const latestRecord =
      totalRecords > 0
        ? await Progress.findById(progress[totalRecords - 1]._id)
          .populate("member", "memberId firstName lastName")
          .populate("trainer", "firstName lastName")
        : null;

    return res.status(200).json({
      success: true,
      data: {
        totalRecords,
        latestWeight,
        averageWeight,
        averageBodyFat,
        averageMuscleMass,
        latestRecord,
      },
    });
  } catch (error) {
    console.error("Progress Statistics Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};