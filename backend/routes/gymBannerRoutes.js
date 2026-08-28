const express = require("express");
const router = express.Router();

const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadBannerImage,
  createBanner,
  getGymBanners,
  deleteBanner,
  getClientGymBanners,
} = require("../controllers/gymBannerController");

// Gym Admin Routes
router.post("/upload", gymAuthMiddleware, upload.single("image"), uploadBannerImage);
router.post("/", gymAuthMiddleware, createBanner);
router.get("/", gymAuthMiddleware, getGymBanners);
router.delete("/:id", gymAuthMiddleware, deleteBanner);

// Client Side App Route (Broadcasted to all clients of the gym)
router.get("/client-banners", clientAuthMiddleware, getClientGymBanners);

module.exports = router;
