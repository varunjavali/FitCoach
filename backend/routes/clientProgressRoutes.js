const express = require("express");
const router = express.Router();

const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");

const {
    getMyProgress,
} = require("../controllers/clientProgressController");

router.get(
    "/",
    clientAuthMiddleware,
    getMyProgress
);

module.exports = router;