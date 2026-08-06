const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createFood,
  getFoods,
  getFood,
  searchFoods,
  updateFood,
  activateFood,
  deactivateFood,
  deleteFood,
  getFoodStatistics,
} = require("../controllers/foodController");

router.use(authMiddleware);

router.post("/", createFood);

router.get("/search", searchFoods);

router.get("/statistics", getFoodStatistics);

router.get("/", getFoods);

router.get("/:id", getFood);

router.put("/:id", updateFood);

router.patch("/:id/activate", activateFood);

router.patch("/:id/deactivate", deactivateFood);

router.delete("/:id", deleteFood);

module.exports = router;