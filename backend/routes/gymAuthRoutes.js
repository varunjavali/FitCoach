const express = require("express");
const router = express.Router();

const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
} = require("../controllers/gymAuthController");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.use(gymAuthMiddleware);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/change-password", changePassword);

module.exports = router;