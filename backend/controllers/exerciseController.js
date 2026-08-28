const Exercise = require("../models/Exercise");

// =====================================================
// Create Exercise
// POST /api/exercises
// =====================================================

exports.createExercise = async (req, res) => {
  try {
    const {
      branch,
      name,
      exerciseName,
      description,
      muscleGroup,
      equipment,
      difficulty,
      category,
      defaultSets,
      defaultReps,
      defaultWeight,
      defaultRest,
      tempo,
      image,
      videoUrl,
      instructions,
      tips,
      warnings,
    } = req.body;

    // Tenant isolation: gym staff may only create exercises inside their own gym (§7).
    // Always use the authenticated gym; ignore any gym supplied in the request body.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const resolvedExerciseName = (exerciseName || name || "").toString().trim();

    // Check duplicate exercise in same gym & branch
    const existingExercise = await Exercise.findOne({
      gym: authGymId,
      branch,
      exerciseName: resolvedExerciseName,
      isDeleted: false,
    });

    if (existingExercise) {
      return res.status(400).json({
        success: false,
        message: "Exercise already exists.",
      });
    }

    const exercise = await Exercise.create({
      gym: authGymId,
      branch,
      exerciseName: resolvedExerciseName,
      description,
      muscleGroup,
      equipment,
      difficulty,
      category,
      defaultSets,
      defaultReps,
      defaultWeight,
      defaultRest,
      tempo,
      image,
      videoUrl,
      instructions,
      tips,
      warnings,
      createdBy: req.user._id,
    });

    const populatedExercise = await Exercise.findById(exercise._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("createdBy", "firstName lastName");

    return res.status(201).json({
      success: true,
      message: "Exercise created successfully.",
      data: populatedExercise,
    });

  } catch (error) {
    console.error("Create Exercise Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get All Exercises
// GET /api/exercises
// =====================================================

exports.getExercises = async (req, res) => {
  try {
    const {
      gym,
      branch,
      muscleGroup,
      equipment,
      category,
      difficulty,
      isActive,
      page = 1,
      limit = 20,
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

    if (branch) filter.branch = branch;

    if (muscleGroup)
      filter.muscleGroup = muscleGroup;

    if (equipment)
      filter.equipment = equipment;

    if (category)
      filter.category = category;

    if (difficulty)
      filter.difficulty = difficulty;

    if (isActive !== undefined)
      filter.isActive = isActive === "true";

    const totalRecords =
      await Exercise.countDocuments(filter);

    const exercises = await Exercise.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("createdBy", "firstName lastName")
      .sort({
        exerciseName: 1,
      })
      .skip((page - 1) * Number(limit))
      .limit(Number(limit));

    return res.status(200).json({
      success: true,

      totalRecords,

      currentPage: Number(page),

      totalPages: Math.ceil(
        totalRecords / Number(limit)
      ),

      count: exercises.length,

      data: exercises,
    });

  } catch (error) {
    console.error("Get Exercises Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================================
// Get Single Exercise
// GET /api/exercises/:id
// =====================================================

exports.getExercise = async (req, res) => {
  try {

    // Tenant isolation: exercise records are read strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const exercise = await Exercise.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("createdBy", "firstName lastName");

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: exercise,
    });

  } catch (error) {

    console.error("Get Exercise Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Search Exercises
// GET /api/exercises/search
// =====================================================

exports.searchExercises = async (req, res) => {

  try {

    const {
      gym,
      branch,
      keyword,
      muscleGroup,
      equipment,
      category,
      difficulty,
      isActive,
      page = 1,
      limit = 20,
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

    if (branch) filter.branch = branch;

    if (keyword) {
      filter.$or = [
        {
          exerciseName: {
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
        {
          instructions: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          tips: {
            $regex: keyword,
            $options: "i",
          },
        },
      ];
    }

    if (muscleGroup)
      filter.muscleGroup = muscleGroup;

    if (equipment)
      filter.equipment = equipment;

    if (category)
      filter.category = category;

    if (difficulty)
      filter.difficulty = difficulty;

    if (isActive !== undefined)
      filter.isActive = isActive === "true";

    const totalRecords =
      await Exercise.countDocuments(filter);

    const exercises = await Exercise.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("createdBy", "firstName lastName")
      .sort({
        exerciseName: 1,
      })
      .skip((page - 1) * Number(limit))
      .limit(Number(limit));

    return res.status(200).json({

      success: true,

      totalRecords,

      currentPage: Number(page),

      totalPages: Math.ceil(
        totalRecords / Number(limit)
      ),

      count: exercises.length,

      data: exercises,

    });

  } catch (error) {

    console.error(
      "Search Exercise Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};
// =====================================================
// Update Exercise
// PUT /api/exercises/:id
// =====================================================

exports.updateExercise = async (req, res) => {
  try {

    const {
      exerciseName,
      description,
      muscleGroup,
      equipment,
      difficulty,
      category,
      defaultSets,
      defaultReps,
      defaultWeight,
      defaultRest,
      tempo,
      image,
      videoUrl,
      instructions,
      tips,
      warnings,
    } = req.body;

    // Tenant isolation: exercise records are modified strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const exercise = await Exercise.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found.",
      });
    }

    // Check duplicate exercise name
    if (
      exerciseName &&
      exerciseName !== exercise.exerciseName
    ) {

      const duplicate = await Exercise.findOne({
        _id: { $ne: req.params.id },
        gym: exercise.gym,
        branch: exercise.branch,
        exerciseName: exerciseName.trim(),
        isDeleted: false,
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Exercise name already exists.",
        });
      }
    }

    exercise.exerciseName =
      exerciseName ?? exercise.exerciseName;

    exercise.description =
      description ?? exercise.description;

    exercise.muscleGroup =
      muscleGroup ?? exercise.muscleGroup;

    exercise.equipment =
      equipment ?? exercise.equipment;

    exercise.difficulty =
      difficulty ?? exercise.difficulty;

    exercise.category =
      category ?? exercise.category;

    exercise.defaultSets =
      defaultSets ?? exercise.defaultSets;

    exercise.defaultReps =
      defaultReps ?? exercise.defaultReps;

    exercise.defaultWeight =
      defaultWeight ?? exercise.defaultWeight;

    exercise.defaultRest =
      defaultRest ?? exercise.defaultRest;

    exercise.tempo =
      tempo ?? exercise.tempo;

    exercise.image =
      image ?? exercise.image;

    exercise.videoUrl =
      videoUrl ?? exercise.videoUrl;

    exercise.instructions =
      instructions ?? exercise.instructions;

    exercise.tips =
      tips ?? exercise.tips;

    exercise.warnings =
      warnings ?? exercise.warnings;

    await exercise.save();

    const updatedExercise =
      await Exercise.findById(exercise._id)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        );

    return res.status(200).json({
      success: true,
      message: "Exercise updated successfully.",
      data: updatedExercise,
    });

  } catch (error) {

    console.error(
      "Update Exercise Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Activate Exercise
// PATCH /api/exercises/:id/activate
// =====================================================

exports.activateExercise = async (
  req,
  res
) => {

  try {

    // Tenant isolation: exercise records are modified strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const exercise =
      await Exercise.findOneAndUpdate(
        {
          _id: req.params.id,
          gym: authGymId,
          isDeleted: false,
        },
        {
          isActive: true,
        },
        {
          new: true,
        }
      );

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Exercise activated successfully.",
      data: exercise,
    });

  } catch (error) {

    console.error(
      "Activate Exercise Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Deactivate Exercise
// PATCH /api/exercises/:id/deactivate
// =====================================================

exports.deactivateExercise = async (
  req,
  res
) => {

  try {

    // Tenant isolation: exercise records are modified strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const exercise =
      await Exercise.findOneAndUpdate(
        {
          _id: req.params.id,
          gym: authGymId,
          isDeleted: false,
        },
        {
          isActive: false,
        },
        {
          new: true,
        }
      );

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Exercise deactivated successfully.",
      data: exercise,
    });

  } catch (error) {

    console.error(
      "Deactivate Exercise Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};
// =====================================================
// Delete Exercise (Soft Delete)
// DELETE /api/exercises/:id
// =====================================================

exports.deleteExercise = async (req, res) => {
  try {

    // Tenant isolation: exercise records are deleted strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const exercise = await Exercise.findOneAndUpdate(
      {
        _id: req.params.id,
        gym: authGymId,
        isDeleted: false,
      },
      {
        isDeleted: true,
        isActive: false,
      },
      {
        new: true,
      }
    );

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Exercise deleted successfully.",
    });

  } catch (error) {

    console.error("Delete Exercise Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Exercise Statistics
// GET /api/exercises/statistics
// =====================================================

exports.getExerciseStatistics = async (req, res) => {
  try {

    const { branch } = req.query;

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

    if (branch) filter.branch = branch;

    const totalExercises =
      await Exercise.countDocuments(filter);

    const activeExercises =
      await Exercise.countDocuments({
        ...filter,
        isActive: true,
      });

    const inactiveExercises =
      await Exercise.countDocuments({
        ...filter,
        isActive: false,
      });

    const categoryStats = await Exercise.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: "$category",
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    const muscleGroupStats = await Exercise.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: "$muscleGroup",
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    const equipmentStats = await Exercise.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: "$equipment",
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    const difficultyStats = await Exercise.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: "$difficulty",
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    return res.status(200).json({

      success: true,

      summary: {

        totalExercises,

        activeExercises,

        inactiveExercises,

      },

      categoryStats,

      muscleGroupStats,

      equipmentStats,

      difficultyStats,

    });

  } catch (error) {

    console.error(
      "Exercise Statistics Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }
};