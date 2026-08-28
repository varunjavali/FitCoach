const Diet = require("../models/Diet");
const Member = require("../models/Member");
const Membership = require("../models/Membership");
const User = require("../models/User");
const Role = require("../models/Role");

// Create or Upsert Diet
exports.createDiet = async (req, res) => {
  try {
    const { client: clientId, title, day, meals, waterIntake, notes, overwrite } = req.body;

    if (!clientId) {
      return res.status(422).json({ message: "Client ID is required" });
    }
    if (!title || !day) {
      return res.status(400).json({ message: "Title and Day are required" });
    }

    // Verify client exists and is assigned to this trainer
    const Client = require("../models/Client");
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

    let diet;
    if (overwrite) {
      // Update existing diet for client & day if present
      diet = await Diet.findOneAndUpdate(
        {
          gym: req.gym._id,
          trainer: req.trainer._id,
          client: clientId,
          day,
        },
        {
          title,
          meals: meals || [],
          waterIntake: waterIntake || 3,
          notes: notes || "",
        },
        { new: true, upsert: true }
      );
    } else {
      diet = await Diet.create({
        gym: req.gym._id,
        trainer: req.trainer._id,
        client: clientId,
        title,
        day,
        meals: meals || [],
        waterIntake: waterIntake || 3,
        notes: notes || "",
      });
    }

    const populated = await Diet.findById(diet._id)
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    res.status(201).json({
      message: "Diet assigned successfully",
      diet: populated,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all diets of logged-in trainer
exports.getDiets = async (req, res) => {
  try {
    const diets = await Diet.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .sort({ createdAt: -1 });

    res.json(diets);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get diets of a client
exports.getClientDiets = async (req, res) => {
  try {
    const Client = require("../models/Client");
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

    const diets = await Diet.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: req.params.clientId,
    })
      .populate("client", "name email phone")
      .sort({ createdAt: -1 });

    res.json(diets);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get single diet
exports.getDiet = async (req, res) => {
  try {
    const diet = await Diet.findOne({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!diet) {
      return res.status(404).json({ message: "Diet not found" });
    }

    res.json(diet);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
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
    const { client: clientId, title, day, meals, waterIntake, notes } = req.body;

    if (clientId) {
      const Client = require("../models/Client");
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
    }

    const diet = await Diet.findOneAndUpdate(
      {
        _id: req.params.id,
        gym: req.gym._id,
        trainer: req.trainer._id,
      },
      {
        ...(clientId && { client: clientId }),
        ...(title && { title }),
        ...(day && { day }),
        ...(meals && { meals }),
        ...(waterIntake !== undefined && { waterIntake }),
        ...(notes !== undefined && { notes }),
      },
      { new: true }
    )
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!diet) {
      return res.status(404).json({ message: "Diet not found" });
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
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }

};

// =====================================================
// Complete Diet
// =====================================================

exports.completeDiet = async (req, res) => {

  try {

    let query = {
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    });

    if (!diet) {
      return res.status(404).json({ message: "Diet not found" });
    }

    res.json({ message: "Diet deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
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