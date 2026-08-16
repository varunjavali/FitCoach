const Workout = require("../models/Workout");
const Member = require("../models/Member");
const Membership = require("../models/Membership");
const User = require("../models/User");
const Role = require("../models/Role");

// =====================================================
// Create Workout
// =====================================================

exports.createWorkout = async (req, res) => {
  try {
    const {
      gym,
      branch,
      member,
      currentMembership,
      assignedTrainer,
      workoutName,
      description,
      goal,
      startDate,
      endDate,
      day,
      durationMinutes,
      difficulty,
      exercises,
      notes,
      visibility,
    } = req.body;

    // =====================================================
    // Required Validation
    // =====================================================

    if (
      !gym ||
      !branch ||
      !member ||
      !workoutName ||
      !startDate ||
      !endDate ||
      !day
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    // =====================================================
    // Gym Isolation
    // =====================================================

    // Tenant isolation: gym staff may only create workouts inside their own gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;
    if (
      authGymId &&
      gym &&
      authGymId.toString() !== gym.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot create workout for another gym.",
      });
    }

    // =====================================================
    // Member Validation
    // =====================================================

    const memberExists = await Member.findOne({
      _id: member,
      gym,
      branch,
      status: "Active",
      isDeleted: false,
    });

    if (!memberExists) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // =====================================================
    // Membership Validation
    // =====================================================

    let membershipId = null;

    if (currentMembership) {

      const membershipExists = await Membership.findOne({
        _id: currentMembership,
        member,
        status: "Active",
        isDeleted: false,
      });

      if (!membershipExists) {
        return res.status(404).json({
          success: false,
          message: "Membership not found.",
        });
      }

      membershipId = membershipExists._id;

    }

    // =====================================================
    // Assigned Trainer Validation
    // =====================================================

    let trainerId = null;

    if (assignedTrainer) {

      const trainerRole = await Role.findOne({
        name: "Trainer",
      });

      const trainerExists = await User.findOne({
        _id: assignedTrainer,
        role: trainerRole._id,
        gym,
        branch,
        status: "Active",
        isDeleted: false,
      });

      if (!trainerExists) {
        return res.status(404).json({
          success: false,
          message: "Assigned trainer not found.",
        });
      }

      trainerId = trainerExists._id;

    }

    // =====================================================
    // Create Workout
    // =====================================================

    const workout = await Workout.create({

      gym,

      branch,

      member,

      currentMembership: membershipId,

      assignedTrainer: trainerId,

      workoutName,

      description,

      goal,

      startDate,

      endDate,

      day,

      durationMinutes,

      difficulty,

      exercises,

      notes,

      visibility,

      createdBy: req.user._id,

    });

    const createdWorkout = await Workout.findById(workout._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId");

    return res.status(201).json({
      success: true,
      message: "Workout created successfully.",
      workout: createdWorkout,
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
// Get All Workouts
// =====================================================

exports.getWorkouts = async (req, res) => {
  try {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const filter = {
      isDeleted: false,
    };

    // =====================================================
    // Gym Isolation
    // =====================================================

    // Tenant isolation: every gym staff member is scoped to the authenticated gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    // =====================================================
    // Filters
    // =====================================================

    if (req.query.branch) filter.branch = req.query.branch;

    if (req.query.member) filter.member = req.query.member;

    if (req.query.assignedTrainer)
      filter.assignedTrainer = req.query.assignedTrainer;

    if (req.query.goal)
      filter.goal = req.query.goal;

    if (req.query.status)
      filter.status = req.query.status;

    if (req.query.day)
      filter.day = req.query.day;

    if (req.query.difficulty)
      filter.difficulty = req.query.difficulty;

    const total = await Workout.countDocuments(filter);

    const workouts = await Workout.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("createdBy", "fullName")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      count: workouts.length,
      workouts,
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
// Get Single Workout
// =====================================================

exports.getWorkout = async (req, res) => {

  try {

    const query = {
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

    const workout = await Workout.findOne(query)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("member", "memberCode fullName phone")
      .populate("currentMembership", "membershipNumber")
      .populate("assignedTrainer", "fullName employeeId")
      .populate("createdBy", "fullName");

    if (!workout) {

      return res.status(404).json({
        success: false,
        message: "Workout not found.",
      });

    }

    return res.status(200).json({
      success: true,
      workout,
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
// Get Workouts By Member
// =====================================================

exports.getWorkoutsByMember = async (req, res) => {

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

    const workouts = await Workout.find(filter)
      .populate("assignedTrainer", "fullName employeeId")
      .populate("currentMembership", "membershipNumber")
      .sort({
        startDate: -1,
      });

    return res.status(200).json({

      success: true,

      count: workouts.length,

      workouts,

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
// Search Workouts
// =====================================================

exports.searchWorkouts = async (req, res) => {
  try {

    const keyword = req.query.keyword || "";

    const filter = {
      isDeleted: false,
      $or: [
        {
          workoutName: {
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

    const workouts = await Workout.find(filter)
      .populate("member", "memberCode fullName")
      .populate("assignedTrainer", "fullName employeeId")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: workouts.length,
      workouts,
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
// Update Workout
// =====================================================

exports.updateWorkout = async (req, res) => {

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

    const workout = await Workout.findOne(query);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found.",
      });
    }

    // ==========================================
    // Validate Membership
    // ==========================================

    if (req.body.currentMembership) {

      const membership = await Membership.findOne({
        _id: req.body.currentMembership,
        status: "Active",
        isDeleted: false,
      });

      if (!membership) {
        return res.status(404).json({
          success: false,
          message: "Membership not found.",
        });
      }

      workout.currentMembership =
        req.body.currentMembership;
    }

    // ==========================================
    // Validate Trainer
    // ==========================================

    if (req.body.assignedTrainer) {

      const trainerRole = await Role.findOne({
        name: "Trainer",
      });

      const trainer = await User.findOne({
        _id: req.body.assignedTrainer,
        role: trainerRole._id,
        status: "Active",
        isDeleted: false,
      });

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: "Assigned trainer not found.",
        });
      }

      workout.assignedTrainer =
        req.body.assignedTrainer;
    }

    // ==========================================
    // Update Fields
    // ==========================================

    if (req.body.workoutName)
      workout.workoutName =
        req.body.workoutName;

    if (req.body.description !== undefined)
      workout.description =
        req.body.description;

    if (req.body.goal)
      workout.goal =
        req.body.goal;

    if (req.body.startDate)
      workout.startDate =
        req.body.startDate;

    if (req.body.endDate)
      workout.endDate =
        req.body.endDate;

    if (req.body.day)
      workout.day =
        req.body.day;

    if (req.body.durationMinutes)
      workout.durationMinutes =
        req.body.durationMinutes;

    if (req.body.difficulty)
      workout.difficulty =
        req.body.difficulty;

    if (req.body.visibility)
      workout.visibility =
        req.body.visibility;

    if (req.body.notes !== undefined)
      workout.notes =
        req.body.notes;

    if (req.body.exercises)
      workout.exercises =
        req.body.exercises;

    workout.updatedBy = req.user._id;

    await workout.save();

    const updatedWorkout =
      await Workout.findById(workout._id)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate("member", "memberCode fullName")
        .populate("currentMembership", "membershipNumber")
        .populate("assignedTrainer", "fullName employeeId");

    return res.status(200).json({
      success: true,
      message: "Workout updated successfully.",
      workout: updatedWorkout,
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
// Complete Workout
// =====================================================

exports.completeWorkout = async (req, res) => {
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

    const workout = await Workout.findOne(query);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found.",
      });
    }

    if (workout.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Workout already completed.",
      });
    }

    workout.status = "Completed";
    workout.completedDate = new Date();
    workout.updatedBy = req.user._id;

    await workout.save();

    return res.status(200).json({
      success: true,
      message: "Workout completed successfully.",
      workout,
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
// Cancel Workout
// =====================================================

exports.cancelWorkout = async (req, res) => {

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

    const workout = await Workout.findOne(query);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found.",
      });
    }

    if (workout.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Workout already cancelled.",
      });
    }

    workout.status = "Cancelled";
    workout.updatedBy = req.user._id;

    await workout.save();

    return res.status(200).json({
      success: true,
      message: "Workout cancelled successfully.",
      workout,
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
// Delete Workout (Soft Delete)
// =====================================================

exports.deleteWorkout = async (req, res) => {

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

    const workout = await Workout.findOne(query);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout not found.",
      });
    }

    workout.isDeleted = true;
    workout.updatedBy = req.user._id;

    await workout.save();

    return res.status(200).json({
      success: true,
      message: "Workout deleted successfully.",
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
// Get Workout Statistics
// =====================================================

exports.getWorkoutStatistics = async (req, res) => {

  try {

    const filter = {
      isDeleted: false,
    };

    // =====================================================
    // RBAC
    // =====================================================

    // Tenant isolation: always scope to the authenticated gym, never client-supplied (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    if (req.query.branch)
      filter.branch = req.query.branch;

    const workouts = await Workout.find(filter);

    const total = workouts.length;

    const active = workouts.filter(
      w => w.status === "Active"
    ).length;

    const completed = workouts.filter(
      w => w.status === "Completed"
    ).length;

    const cancelled = workouts.filter(
      w => w.status === "Cancelled"
    ).length;

    const beginner = workouts.filter(
      w => w.difficulty === "Beginner"
    ).length;

    const intermediate = workouts.filter(
      w => w.difficulty === "Intermediate"
    ).length;

    const advanced = workouts.filter(
      w => w.difficulty === "Advanced"
    ).length;

    const totalExercises = workouts.reduce(
      (sum, workout) =>
        sum + workout.exercises.length,
      0
    );

    return res.status(200).json({

      success: true,

      statistics: {

        total,

        active,

        completed,

        cancelled,

        beginner,

        intermediate,

        advanced,

        totalExercises,

        averageExercises:
          total > 0
            ? Number(
              (
                totalExercises / total
              ).toFixed(2)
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
// Get Today's Workouts
// =====================================================

exports.getTodayWorkouts = async (req, res) => {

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

    // =====================================================
    // RBAC
    // =====================================================

    // Tenant isolation: always scope to the authenticated gym, never client-supplied (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (authGymId) {
      filter.gym = authGymId;
    }

    if (req.user.role.name === "Trainer") {
      filter.assignedTrainer = req.user._id;
    }

    if (req.query.branch)
      filter.branch = req.query.branch;

    const workouts = await Workout.find(filter)
      .populate(
        "member",
        "memberCode fullName"
      )
      .populate(
        "assignedTrainer",
        "fullName employeeId"
      )
      .populate(
        "currentMembership",
        "membershipNumber"
      )
      .sort({
        startDate: 1,
      });

    return res.status(200).json({

      success: true,

      day: today,

      count: workouts.length,

      workouts,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};