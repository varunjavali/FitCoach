const Trainer = require("../models/Trainer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const exists = await Trainer.findOne({ email });

    if (exists) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const trainer = await Trainer.create({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Registration Successful",
      trainer,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const trainer = await Trainer.findOne({ email }).populate("gym");

    if (!trainer) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    if (!trainer.isActive || trainer.status !== "Active") {
      return res.status(403).json({
        message: "Account is inactive or suspended. Please contact gym admin.",
      });
    }

    if (!trainer.gym || !trainer.gym.isActive) {
      return res.status(403).json({
        message: "Gym is not active. Please contact support.",
      });
    }

    const match = await bcrypt.compare(password, trainer.password);

    if (!match) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    trainer.lastLogin = new Date();
    await trainer.save();

    const token = jwt.sign(
      {
        id: trainer._id,
        gymId: trainer.gym._id,
        role: "trainer",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const trainerResponse = trainer.toObject();
    delete trainerResponse.password;

    res.json({
      message: "Login Successful",
      token,
      trainer: trainerResponse,
      gym: trainer.gym,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};