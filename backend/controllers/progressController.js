const Progress = require("../models/Progress");
const Client = require("../models/Client");

// Create Progress Log (Trainer)
exports.createProgress = async (req, res) => {
  try {
    const {
      client: clientId,
      weight,
      height,
      chest,
      waist,
      biceps,
      forearm,
      thigh,
      shoulder,
      neck,
      notes,
      photo,
      date,
    } = req.body;

    if (!clientId) {
      return res.status(422).json({ message: "Client ID is required" });
    }
    if (weight === undefined || height === undefined) {
      return res.status(400).json({ message: "Weight and Height are required" });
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

    const heightInMeters = Number(height) / 100;
    const computedBmi = heightInMeters > 0 ? Number((Number(weight) / (heightInMeters * heightInMeters)).toFixed(2)) : 0;

    const progress = await Progress.create({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: clientId,
      date: date || new Date(),
      weight: Number(weight),
      height: Number(height),
      bmi: computedBmi,
      chest: Number(chest || 0),
      waist: Number(waist || 0),
      biceps: Number(biceps || 0),
      forearm: Number(forearm || 0),
      thigh: Number(thigh || 0),
      shoulder: Number(shoulder || 0),
      neck: Number(neck || 0),
      notes: notes || "",
      photo: photo || "",
    });

    // Also update current weight & height on Client model
    client.weight = Number(weight);
    client.height = Number(height);
    await client.save();

    const populated = await Progress.findById(progress._id)
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    res.status(201).json({
      message: "Progress logged successfully",
      progress: populated,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get All Progress logs of logged in trainer
exports.getProgress = async (req, res) => {
  try {
    const progressList = await Progress.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .sort({ date: -1, createdAt: -1 });

    res.json(progressList);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get Progress by Client ID
exports.getClientProgress = async (req, res) => {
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

    const progressList = await Progress.find({
      gym: req.gym._id,
      trainer: req.trainer._id,
      client: req.params.clientId,
    })
      .populate("client", "name email phone")
      .sort({ date: -1, createdAt: -1 });

    res.json(progressList);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get Single Progress Log
exports.getSingleProgress = async (req, res) => {
  try {
    const progress = await Progress.findOne({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    })
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!progress) {
      return res.status(404).json({ message: "Progress entry not found" });
    }

    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update Progress Log
exports.updateProgress = async (req, res) => {
  try {
    const { weight, height, chest, waist, biceps, forearm, thigh, shoulder, neck, notes, photo } = req.body;

    let computedBmi;
    if (weight !== undefined && height !== undefined) {
      const heightInMeters = Number(height) / 100;
      computedBmi = heightInMeters > 0 ? Number((Number(weight) / (heightInMeters * heightInMeters)).toFixed(2)) : 0;
    }

    const progress = await Progress.findOneAndUpdate(
      {
        _id: req.params.id,
        gym: req.gym._id,
        trainer: req.trainer._id,
      },
      {
        ...(weight !== undefined && { weight: Number(weight) }),
        ...(height !== undefined && { height: Number(height) }),
        ...(computedBmi !== undefined && { bmi: computedBmi }),
        ...(chest !== undefined && { chest: Number(chest) }),
        ...(waist !== undefined && { waist: Number(waist) }),
        ...(biceps !== undefined && { biceps: Number(biceps) }),
        ...(forearm !== undefined && { forearm: Number(forearm) }),
        ...(thigh !== undefined && { thigh: Number(thigh) }),
        ...(shoulder !== undefined && { shoulder: Number(shoulder) }),
        ...(neck !== undefined && { neck: Number(neck) }),
        ...(notes !== undefined && { notes }),
        ...(photo !== undefined && { photo }),
      },
      { new: true }
    )
      .populate("client", "name email phone")
      .populate("trainer", "name email specialization");

    if (!progress) {
      return res.status(404).json({ message: "Progress entry not found" });
    }

    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// Delete Progress Log
exports.deleteProgress = async (req, res) => {
  try {
    const progress = await Progress.findOneAndDelete({
      _id: req.params.id,
      gym: req.gym._id,
      trainer: req.trainer._id,
    });

    if (!progress) {
      return res.status(404).json({ message: "Progress entry not found" });
    }

    res.json({ message: "Progress entry deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};