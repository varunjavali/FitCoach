const Workout = require("../models/Workout");
const Member = require("../models/Member");
const Membership = require("../models/Membership");
const User = require("../models/User");
const Role = require("../models/Role");

// Create or Upsert Workout
exports.createWorkout = async (req, res) => {
  try {
    const { client: clientId, title, day, exercises, overwrite } = req.body;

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

    let workout;
    if (overwrite) {
      workout = await Workout.findOneAndUpdate(
        {
          gym: req.gym._id,
          trainer: req.trainer._id,
          client: clientId,
          day,
        },
        {
          title,
          exercises: exercises || [],
        },
        { new: true, upsert: true }
      );
    } else {
      workout = await Workout.create({
        gym: req.gym._id,
        trainer: req.trainer._id,
        client: clientId,
        title,
        day,
        exercises: exercises || [],
      });
    }

    const populated = await Workout.findById(workout._id)
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    res.status(201).json({
      message: "Workout assigned successfully",
      workout: populated,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }

// Get All Workouts of logged in trainer
exports.getWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .sort({ createdAt: -1 });

    res.json(workouts);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }

};

// =====================================================
// Get Single Workout
// =====================================================

exports.getWorkout = async (req, res) => {

  try {

    const query = {
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }

    res.json(workout);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update Workout
exports.updateWorkout = async (req, res) => {
  try {
    const { client: clientId, title, day, exercises } = req.body;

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

    const workout = await Workout.findOneAndUpdate(
      {
        _id: req.params.id,
        gym: req.gym._id,
        trainer: req.trainer._id,
      },
      {
        ...(clientId && { client: clientId }),
        ...(title && { title }),
        ...(day && { day }),
        ...(exercises && { exercises }),
      },
      { new: true }
    )
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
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
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }

};

// =====================================================
// Get Workouts By Member
// =====================================================

exports.getWorkoutsByMember = async (req, res) => {

  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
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
      return res.status(404).json({ message: "Workout not found" });
    }

    res.json({ message: "Workout deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get workouts of a specific client
exports.getClientWorkouts = async (req, res) => {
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

    const workouts = await Workout.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: req.params.clientId,
    })
      .populate("client", "name email phone")
      .sort({ createdAt: -1 });

    res.json(workouts);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }

};
