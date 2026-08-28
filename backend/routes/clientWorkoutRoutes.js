const express = require("express");
const router = express.Router();

const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");

const {
    getMyWorkouts,
} = require("../controllers/clientWorkoutController");

router.get(
    "/",
    clientAuthMiddleware,
    getMyWorkouts
);

module.exports = router;