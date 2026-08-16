const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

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

router.post("/", authorizePermission("FOOD_CREATE"), createFood);
router.get("/search", authorizePermission("FOOD_VIEW"), searchFoods);
router.get("/statistics", authorizePermission("FOOD_VIEW"), getFoodStatistics);
router.get("/", authorizePermission("FOOD_VIEW"), getFoods);
router.get("/:id", authorizePermission("FOOD_VIEW"), getFood);
router.put("/:id", authorizePermission("FOOD_UPDATE"), updateFood);
router.patch("/:id/activate", authorizePermission("FOOD_UPDATE"), activateFood);
router.patch("/:id/deactivate", authorizePermission("FOOD_UPDATE"), deactivateFood);
router.delete("/:id", authorizePermission("FOOD_DELETE"), deleteFood);

module.exports = router;