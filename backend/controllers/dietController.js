const Diet = require("../models/Diet");
const Member = require("../models/Member");
const Membership = require("../models/Membership");
const User = require("../models/User");
const Role = require("../models/Role");

// =====================================================
// Create Diet
// =====================================================

exports.createDiet = async (req, res) => {
  try {

    const {
      gym,
      branch,
      member,
      currentMembership,
      assignedTrainer,
      dietName,
      title,
      description,
      goal,
      dietType,
      calories,
      protein,
      carbs,
      fats,
      fat,
      duration,
      startDate,
      endDate,
      day,
      waterIntake,
      meals,
      notes,
      visibility,
    } = req.body;

    // Tenant isolation: diets are always tied to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const resolvedDietName = (dietName || title || "").toString().trim();
    const resolvedGoal = goal || "General Fitness";
    const resolvedFat = Number(fat ?? fats ?? 0);

    if (!resolvedDietName) {
      return res.status(400).json({
        success: false,
        message: "Diet plan name is required.",
      });
    }

    // Member Validation (gym-scoped) — only when a member is supplied.
    if (member) {
      const memberExists = await Member.findOne({
        _id: member,
        gym: authGymId,
        status: "Active",
        isDeleted: false,
      });

      if (!memberExists) {
        return res.status(404).json({
          success: false,
          message: "Member not found.",
        });
      }
    }

    let membershipId = null;

    if (currentMembership) {

      const membership = await Membership.findOne({
        _id: currentMembership,
        member,
        gym: authGymId,
        status: "Active",
        isDeleted: false,
      });

      if (!membership) {
        return res.status(404).json({
          success: false,
          message: "Membership not found.",
        });
      }

      membershipId = membership._id;
    }

    let trainerId = null;

    if (assignedTrainer) {

      const trainerRole = await Role.findOne({
        name: "Trainer",
      });

      const trainer = await User.findOne({
        _id: assignedTrainer,
        role: trainerRole._id,
        gym: authGymId,
        branch,
        status: "Active",
        isDeleted: false,
      });

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: "Assigned trainer not found.",
        });
      }

      trainerId = trainer._id;

    }

    const diet = await Diet.create({

      gym: authGymId,

      branch: branch || undefined,

      member: member || undefined,

      currentMembership: membershipId,

      assignedTrainer: trainerId,

      dietName: resolvedDietName,

      description,

      goal: resolvedGoal,

      dietType: dietType || "",

      duration: Number(duration || 0),

      totalCalories: Number(calories || 0),

      protein: Number(protein || 0),

      carbs: Number(carbs || 0),

      fat: resolvedFat,

      startDate: startDate ? new Date(startDate) : undefined,

      endDate: endDate ? new Date(endDate) : undefined,

      day,

      waterIntake,

      meals,

      notes,

      visibility,

      createdBy: req.user._id,

    });

    const createdDiet = await Diet.findById(diet._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId");

    return res.status(201).json({
      success: true,
      message: "Diet created successfully.",
      diet: createdDiet,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Get All Diets
// =====================================================

exports.getDiets = async (req, res) => {

  try {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const filter = {
      isDeleted: false,
    };

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer")
      filter.assignedTrainer = req.user._id;

    if (req.query.branch)
      filter.branch = req.query.branch;

    if (req.query.member)
      filter.member = req.query.member;

    if (req.query.assignedTrainer)
      filter.assignedTrainer = req.query.assignedTrainer;

    if (req.query.goal)
      filter.goal = req.query.goal;

    if (req.query.status)
      filter.status = req.query.status;

    if (req.query.day)
      filter.day = req.query.day;

    const total = await Diet.countDocuments(filter);

    const diets = await Diet.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("createdBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      count: diets.length,
      diets,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Get Single Diet
// =====================================================

exports.getDiet = async (req, res) => {

  try {

    let query = {
      _id: req.params.id,
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      query.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      query.assignedTrainer = req.user._id;
    }

    const diet = await Diet.findOne(query)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName phone")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("createdBy", "fullName");

    if (!diet) {
      return res.status(404).json({
        success: false,
        message: "Diet not found.",
      });
    }

    return res.status(200).json({
      success: true,
      diet,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Get Diets By Member
// =====================================================

exports.getDietsByMember = async (req, res) => {

  try {

    const filter = {
      member: req.params.memberId,
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    if (req.query.status)
      filter.status = req.query.status;

    if (req.query.day)
      filter.day = req.query.day;

    if (req.query.goal)
      filter.goal = req.query.goal;

    const diets = await Diet.find(filter)
      .populate("assignedTrainer", "fullName employeeId")
      .populate("currentMembership", "membershipNumber")
      .sort({ startDate: -1 });

    return res.status(200).json({

      success: true,

      count: diets.length,

      diets,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};

// =====================================================
// Search Diets
// =====================================================

exports.searchDiets = async (req, res) => {

  try {

    const keyword = req.query.keyword || "";

    const filter = {

      isDeleted: false,

      $or: [

        {
          dietName: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          goal: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          description: {
            $regex: keyword,
            $options: "i",
          },
        },

      ],

    };

    // Gym Isolation — always tenant-scoped, never client-supplied (§7).

    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    if (req.query.branch)
      filter.branch = req.query.branch;

    if (req.query.status)
      filter.status = req.query.status;

    const diets = await Diet.find(filter)
      .populate("member", "memberCode fullName")
      .populate("assignedTrainer", "fullName employeeId")
      .sort({ createdAt: -1 });

    return res.status(200).json({

      success: true,

      count: diets.length,

      diets,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};

// =====================================================
// Update Diet
// =====================================================

exports.updateDiet = async (req, res) => {
  try {

    let query = {
      _id: req.params.id,
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      query.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      query.assignedTrainer = req.user._id;
    }

    const diet = await Diet.findOne(query);

    if (!diet) {
      return res.status(404).json({
        success: false,
        message: "Diet not found.",
      });
    }

    // §7: gym ownership is immutable — never allow a client to reassign the tenant.
    if (req.body.gym !== undefined) diet.gym = authGymId;

    if (req.body.currentMembership) {

      const membership = await Membership.findOne({
        _id: req.body.currentMembership,
        gym: authGymId,
        status: "Active",
        isDeleted: false,
      });

      if (!membership) {
        return res.status(404).json({
          success: false,
          message: "Membership not found.",
        });
      }

      diet.currentMembership = req.body.currentMembership;

    }

    if (req.body.assignedTrainer) {

      const trainerRole = await Role.findOne({
        name: "Trainer",
      });

      const trainer = await User.findOne({
        _id: req.body.assignedTrainer,
        role: trainerRole._id,
        gym: authGymId,
        status: "Active",
        isDeleted: false,
      });

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: "Assigned trainer not found.",
        });
      }

      diet.assignedTrainer = req.body.assignedTrainer;

    }

    if (req.body.dietName)
      diet.dietName = req.body.dietName;

    if (req.body.description !== undefined)
      diet.description = req.body.description;

    if (req.body.goal)
      diet.goal = req.body.goal;

    if (req.body.startDate)
      diet.startDate = req.body.startDate;

    if (req.body.endDate)
      diet.endDate = req.body.endDate;

    if (req.body.day)
      diet.day = req.body.day;

    if (req.body.waterIntake !== undefined)
      diet.waterIntake = req.body.waterIntake;

    if (req.body.meals)
      diet.meals = req.body.meals;

    if (req.body.visibility)
      diet.visibility = req.body.visibility;

    if (req.body.notes !== undefined)
      diet.notes = req.body.notes;

    diet.updatedBy = req.user._id;

    await diet.save();

    const updatedDiet = await Diet.findById(diet._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId");

    return res.status(200).json({
      success: true,
      message: "Diet updated successfully.",
      diet: updatedDiet,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Complete Diet
// =====================================================

exports.completeDiet = async (req, res) => {

  try {

    let query = {
      _id: req.params.id,
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      query.gym = authGymId;
    }

    if (req.user.role.name === "Trainer")
      query.assignedTrainer = req.user._id;

    const diet = await Diet.findOne(query);

    if (!diet) {
      return res.status(404).json({
        success: false,
        message: "Diet not found.",
      });
    }

    if (diet.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Diet already completed.",
      });
    }

    diet.status = "Completed";
    diet.completedDate = new Date();
    diet.updatedBy = req.user._id;

    await diet.save();

    return res.status(200).json({
      success: true,
      message: "Diet completed successfully.",
      diet,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Cancel Diet
// =====================================================

exports.cancelDiet = async (req, res) => {

  try {

    let query = {
      _id: req.params.id,
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      query.gym = authGymId;
    }

    if (req.user.role.name === "Trainer")
      query.assignedTrainer = req.user._id;

    const diet = await Diet.findOne(query);

    if (!diet) {
      return res.status(404).json({
        success: false,
        message: "Diet not found.",
      });
    }

    if (diet.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Diet already cancelled.",
      });
    }

    diet.status = "Cancelled";
    diet.updatedBy = req.user._id;

    await diet.save();

    return res.status(200).json({
      success: true,
      message: "Diet cancelled successfully.",
      diet,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Delete Diet (Soft Delete)
// =====================================================

exports.deleteDiet = async (req, res) => {
  try {

    let query = {
      _id: req.params.id,
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      query.gym = authGymId;
    }

    if (req.user.role.name === "Trainer")
      query.assignedTrainer = req.user._id;

    const diet = await Diet.findOne(query);

    if (!diet) {
      return res.status(404).json({
        success: false,
        message: "Diet not found.",
      });
    }

    diet.isDeleted = true;
    diet.updatedBy = req.user._id;

    await diet.save();

    return res.status(200).json({
      success: true,
      message: "Diet deleted successfully.",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Get Diet Statistics
// =====================================================

exports.getDietStatistics = async (req, res) => {

  try {

    const filter = {
      isDeleted: false,
    };

    // Tenant isolation: always scope to the authenticated gym, never client-supplied (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer")
      filter.assignedTrainer = req.user._id;

    if (req.query.branch)
      filter.branch = req.query.branch;

    const diets = await Diet.find(filter);

    const total = diets.length;

    const active = diets.filter(
      d => d.status === "Active"
    ).length;

    const completed = diets.filter(
      d => d.status === "Completed"
    ).length;

    const cancelled = diets.filter(
      d => d.status === "Cancelled"
    ).length;

    const totalCalories = diets.reduce(
      (sum, d) => sum + d.totalCalories,
      0
    );

    const totalProtein = diets.reduce(
      (sum, d) => sum + d.protein,
      0
    );

    const totalCarbs = diets.reduce(
      (sum, d) => sum + d.carbs,
      0
    );

    const totalFat = diets.reduce(
      (sum, d) => sum + d.fat,
      0
    );

    return res.status(200).json({

      success: true,

      statistics: {

        total,

        active,

        completed,

        cancelled,

        totalCalories,

        totalProtein,

        totalCarbs,

        totalFat,

        averageCalories:
          total > 0
            ? Number(
              (totalCalories / total).toFixed(2)
            )
            : 0,

      },

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};

// =====================================================
// Get Today's Diets
// =====================================================

exports.getTodayDiets = async (req, res) => {

  try {

    const today = new Date().toLocaleDateString(
      "en-US",
      {
        weekday: "long",
      }
    );

    const filter = {

      day: today,

      status: "Active",

      isDeleted: false,

    };

    // Tenant isolation: always scope to the authenticated gym, never client-supplied (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer")
      filter.assignedTrainer = req.user._id;

    if (req.query.branch)
      filter.branch = req.query.branch;

    const diets = await Diet.find(filter)
      .populate("member", "memberCode fullName")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("currentMembership", "membershipNumber")
      .sort({ startDate: 1 });

    return res.status(200).json({

      success: true,

      day: today,

      count: diets.length,

      diets,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};