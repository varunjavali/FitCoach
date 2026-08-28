const Diet = require("../models/Diet");
const Client = require("../models/Client");

// Create or Upsert Diet Plan
exports.createDiet = async (req, res) => {
  try {
    const { client: clientId, title, notes, meals, overwrite } = req.body;

    if (!clientId) {
      return res.status(422).json({ message: "Client ID is required" });
    }
    if (!title) {
      return res.status(400).json({ message: "Diet title is required" });
    }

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
      diet = await Diet.findOneAndUpdate(
        {
          gym: req.gym._id,
          trainer: req.trainer._id,
          client: clientId,
        },
        {
          title,
          notes: notes || "",
          meals: meals || [],
        },
        { new: true, upsert: true }
      );
    } else {
      diet = await Diet.create({
        gym: req.gym._id,
        trainer: req.trainer._id,
        client: clientId,
        title,
        notes: notes || "",
        meals: meals || [],
      });
    }

    const populated = await Diet.findById(diet._id)
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    res.status(201).json({
      message: "Diet plan assigned successfully",
      diet: populated,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get All Diets of logged in trainer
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

// Get Single Diet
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
      return res.status(404).json({ message: "Diet plan not found" });
    }

    res.json(diet);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update Diet
exports.updateDiet = async (req, res) => {
  try {
    const { client: clientId, title, notes, meals } = req.body;

    if (clientId) {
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
        ...(notes !== undefined && { notes }),
        ...(meals && { meals }),
      },
      { new: true }
    )
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!diet) {
      return res.status(404).json({ message: "Diet plan not found" });
    }

    res.json(diet);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Delete Diet
exports.deleteDiet = async (req, res) => {
  try {
    const diet = await Diet.findOneAndDelete({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    });

    if (!diet) {
      return res.status(404).json({ message: "Diet plan not found" });
    }

    res.json({ message: "Diet plan deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get Diets of a specific client
exports.getClientDiets = async (req, res) => {
  try {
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