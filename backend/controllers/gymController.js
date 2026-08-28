const Gym = require("../models/Gym");
const Plan = require("../models/Plan");

// Generate Gym Code
const generateGymCode = async () => {
  const count = await Gym.countDocuments();
  return `GYM${String(count + 1).padStart(4, "0")}`;
};

// Create Gym
const createGym = async (req, res) => {
  try {
    const {
      gymName,
      ownerName,
      email,
      phone,
      address,
      city,
      state,
      country,
      logo,
      plan,
    } = req.body;

    // Validation
    if (!gymName || !ownerName || !email || !phone || !plan) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    // Check Existing Email
    const emailExists = await Gym.findOne({ email });

    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: "Gym email already exists.",
      });
    }

    // Check Existing Phone
    const phoneExists = await Gym.findOne({ phone });

    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: "Gym phone already exists.",
      });
    }

    // Check Plan
    const selectedPlan = await Plan.findById(plan);

    if (!selectedPlan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    const today = new Date();

    const expiry = new Date(today);
    expiry.setDate(expiry.getDate() + selectedPlan.durationInDays);

    const gym = await Gym.create({
      gymCode: await generateGymCode(),
      gymName,
      ownerName,
      email,
      phone,
      address,
      city,
      state,
      country,
      logo,
      plan,

      subscriptionStart: today,
      subscriptionEnd: expiry,

      status: selectedPlan.isTrial ? "Trial" : "Active",

      createdBy: req.admin._id,
    });

    return res.status(201).json({
      success: true,
      message: "Gym created successfully.",
      data: gym,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get All Gyms
const getGyms = async (req, res) => {
  try {
    const gyms = await Gym.find()
      .populate("plan", "name price durationInDays")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: gyms.length,
      data: gyms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get Single Gym
const getGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id)
      .populate("plan")
      .populate("createdBy", "name email");

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    res.json({
      success: true,
      data: gym,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Update Gym
const updateGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    const updatedGym = await Gym.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      message: "Gym updated successfully.",
      data: updatedGym,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Delete Gym
const deleteGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    await gym.deleteOne();

    res.json({
      success: true,
      message: "Gym deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Change Gym Status
const updateGymStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = ["Trial", "Active", "Expired", "Suspended"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status.",
      });
    }

    const gym = await Gym.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    res.json({
      success: true,
      message: "Gym status updated.",
      data: gym,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = {
  createGym,
  getGyms,
  getGym,
  updateGym,
  deleteGym,
  updateGymStatus,
};