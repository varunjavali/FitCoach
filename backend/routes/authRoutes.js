const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


const {
  register,
  login,
} = require("../controllers/authController");
const { loginClient } = require("../controllers/clientAuthController");

router.post("/register", register);

router.post("/login", login);

// Alias route for Flutter client compatibility
router.post("/client-login", loginClient);

module.exports = router;
