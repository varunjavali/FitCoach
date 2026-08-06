const Branch = require("../models/Branch");
const Gym = require("../models/Gym");

// =====================================================
// Generate Branch Code
// =====================================================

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
// Create Branch
// =====================================================

const createBranch = async (req, res) => {

  try {

    const {

      branchName,
      gym,
      manager,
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

    } = req.body;

    if (!branchName || !gym) {

      return res.status(400).json({
        success: false,
        message: "Branch name and Gym are required.",
      });

    }

    // Check Gym

    const gymExists = await Gym.findById(gym);

    if (!gymExists) {

      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });

    }

    // Gym Isolation

    if (
      req.user.role.name === "GymAdmin" &&
      req.user.gym._id.toString() !== gym
    ) {

      return res.status(403).json({
        success: false,
        message: "You cannot create branches for another gym.",
      });

    }

    // Duplicate Branch Name

    const branchExists = await Branch.findOne({
      gym,
      branchName,
      isDeleted: false,
    });

    if (branchExists) {

      return res.status(400).json({
        success: false,
        message: "Branch already exists.",
      });

    }

    const branch = await Branch.create({

      branchCode: await generateBranchCode(gym),

      branchName,

      gym,

      manager,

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

      createdBy: req.user._id,

    });

    await Gym.findByIdAndUpdate(
      gym,
      {
        $inc: {
          totalBranches: 1,
        },
      }
    );

    return res.status(201).json({

      success: true,

      message: "Branch created successfully.",

      data: branch,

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
// Get All Branches
// =====================================================

const getBranches = async (req, res) => {

    try {
  
      let query = {
        isDeleted: false,
      };
  
      // Gym Admin can only view their own gym branches
  
      if (req.user.role.name === "GymAdmin") {
        query.gym = req.user.gym._id;
      }
  
      const branches = await Branch.find(query)
        .populate("gym", "gymName gymCode")
        .populate("manager", "fullName email phone")
        .populate("createdBy", "fullName")
        .sort({
          createdAt: -1,
        });
  
      return res.status(200).json({
  
        success: true,
  
        count: branches.length,
  
        data: branches,
  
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
  // Get Branches By Gym
  // =====================================================
  
  const getGymBranches = async (req, res) => {
  
    try {
  
      const { gymId } = req.params;
  
      // Gym Isolation
  
      if (
        req.user.role.name === "GymAdmin" &&
        req.user.gym._id.toString() !== gymId
      ) {
  
        return res.status(403).json({
  
          success: false,
  
          message: "Access denied.",
  
        });
  
      }
  
      const branches = await Branch.find({
  
        gym: gymId,
  
        isDeleted: false,
  
      })
        .populate("manager", "fullName email phone")
        .sort({
          createdAt: -1,
        });
  
      return res.status(200).json({
  
        success: true,
  
        count: branches.length,
  
        data: branches,
  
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
  // Get Single Branch
  // =====================================================
  
  const getBranch = async (req, res) => {
  
    try {
  
      let query = {
  
        _id: req.params.id,
  
        isDeleted: false,
  
      };
  
      if (req.user.role.name === "GymAdmin") {
  
        query.gym = req.user.gym._id;
  
      }
  
      const branch = await Branch.findOne(query)
        .populate("gym")
        .populate("manager")
        .populate("createdBy", "fullName");
  
      if (!branch) {
  
        return res.status(404).json({
  
          success: false,
  
          message: "Branch not found.",
  
        });
  
      }
  
      return res.status(200).json({
  
        success: true,
  
        data: branch,
  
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
// Update Branch
// =====================================================

const updateBranch = async (req, res) => {

    try {
  
      let query = {
        _id: req.params.id,
        isDeleted: false,
      };
  
      if (req.user.role.name === "GymAdmin") {
        query.gym = req.user.gym._id;
      }
  
      const branch = await Branch.findOne(query);
  
      if (!branch) {
        return res.status(404).json({
          success: false,
          message: "Branch not found.",
        });
      }
  
      // Prevent changing Gym
      delete req.body.gym;
      delete req.body.branchCode;
      delete req.body.createdBy;
  
      req.body.updatedBy = req.user._id;
  
      const updatedBranch = await Branch.findByIdAndUpdate(
        branch._id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      )
        .populate("gym", "gymName gymCode")
        .populate("manager", "fullName email phone");
  
      return res.status(200).json({
        success: true,
        message: "Branch updated successfully.",
        data: updatedBranch,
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
  // Update Branch Status
  // =====================================================
  
  const updateBranchStatus = async (req, res) => {
  
    try {
  
      const { status } = req.body;
  
      const allowed = [
        "Active",
        "Inactive",
        "Closed",
      ];
  
      if (!allowed.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status.",
        });
      }
  
      let query = {
        _id: req.params.id,
        isDeleted: false,
      };
  
      if (req.user.role.name === "GymAdmin") {
        query.gym = req.user.gym._id;
      }
  
      const branch = await Branch.findOne(query);
  
      if (!branch) {
        return res.status(404).json({
          success: false,
          message: "Branch not found.",
        });
      }
  
      branch.status = status;
      branch.updatedBy = req.user._id;
  
      await branch.save();
  
      return res.status(200).json({
        success: true,
        message: "Branch status updated successfully.",
        data: branch,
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
  // Delete Branch (Soft Delete)
  // =====================================================
  
  const deleteBranch = async (req, res) => {
  
    try {
  
      let query = {
        _id: req.params.id,
        isDeleted: false,
      };
  
      if (req.user.role.name === "GymAdmin") {
        query.gym = req.user.gym._id;
      }
  
      const branch = await Branch.findOne(query);
  
      if (!branch) {
        return res.status(404).json({
          success: false,
          message: "Branch not found.",
        });
      }
  
      branch.isDeleted = true;
      branch.updatedBy = req.user._id;
  
      await branch.save();
  
      await Gym.findByIdAndUpdate(
        branch.gym,
        {
          $inc: {
            totalBranches: -1,
          },
        }
      );
  
      return res.status(200).json({
        success: true,
        message: "Branch deleted successfully.",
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
  // Exports
  // =====================================================
  
  module.exports = {
    createBranch,
    getBranches,
    getGymBranches,
    getBranch,
    updateBranch,
    updateBranchStatus,
    deleteBranch,
  };