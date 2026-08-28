const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  createDiet,
  getDiets,
  getDiet,
  updateDiet,
  deleteDiet,
  getClientDiets,
} = require("../controllers/dietController");

// Trainer Diet Routes
router.post("/", authMiddleware, createDiet);
router.get("/", authMiddleware, getDiets);
router.get("/client/:clientId", authMiddleware, getClientDiets);
router.get("/:id", authMiddleware, getDiet);
router.put("/:id", authMiddleware, updateDiet);
router.delete("/:id", authMiddleware, deleteDiet);

module.exports = router;