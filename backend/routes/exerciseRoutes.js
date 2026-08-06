const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createExercise,
  getExercises,
  getExercise,
  searchExercises,
  updateExercise,
  activateExercise,
  deactivateExercise,
  deleteExercise,
  getExerciseStatistics,
} = require("../controllers/exerciseController");

router.use(authMiddleware);

router.post("/", createExercise);

router.get("/search", searchExercises);

router.get("/statistics", getExerciseStatistics);

router.get("/", getExercises);

router.get("/:id", getExercise);

router.put("/:id", updateExercise);

router.patch("/:id/activate", activateExercise);

router.patch("/:id/deactivate", deactivateExercise);

router.delete("/:id", deleteExercise);

module.exports = router;