const express = require("express");
const router = express.Router();

const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");

const {
    getMyDiets,
} = require("../controllers/clientDietController");

router.get(
    "/",
    clientAuthMiddleware,
    getMyDiets
);

module.exports = router;