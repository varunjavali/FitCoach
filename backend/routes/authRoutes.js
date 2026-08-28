const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const memberAuthMiddleware = require("../middleware/memberAuthMiddleware");

const {

  registerUser,

  login,
} = require("../controllers/authController");
const { loginClient } = require("../controllers/clientAuthController");

const validate = require("../middleware/validateMiddleware");
const {
  loginSchema,
  registerUserSchema,
  changePasswordSchema,
  clientLoginSchema,
  clientChangePasswordSchema
} = require("../validations/authValidation");

router.post("/login", login);

// Alias route for Flutter client compatibility
router.post("/client-login", loginClient);

module.exports = router;
