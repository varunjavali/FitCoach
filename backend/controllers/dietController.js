const Diet = require("../models/Diet");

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

// Update diet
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

    res.json({
      message: "Diet updated successfully",
      diet,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Delete diet
exports.deleteDiet = async (req, res) => {
  try {
    const diet = await Diet.findOneAndDelete({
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