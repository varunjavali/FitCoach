const express = require("express");
const router = express.Router();

const {
  createSupplier,
  getSuppliers,
  getSupplier,
  searchSuppliers,
  updateSupplier,
  activateSupplier,
  deactivateSupplier,
  deleteSupplier,
  getSupplierStatistics,
} = require("../controllers/supplierController");

const authMiddleware = require("../middleware/authMiddleware");

// Create
router.post("/", authMiddleware, createSupplier);

// Search & Statistics (keep before /:id)
router.get("/search", authMiddleware, searchSuppliers);
router.get("/statistics", authMiddleware, getSupplierStatistics);

// Get
router.get("/", authMiddleware, getSuppliers);
router.get("/:id", authMiddleware, getSupplier);

// Update
router.put("/:id", authMiddleware, updateSupplier);

// Status
router.patch("/:id/activate", authMiddleware, activateSupplier);
router.patch("/:id/deactivate", authMiddleware, deactivateSupplier);


// Delete
router.delete("/:id", authMiddleware, deleteSupplier);

module.exports = router;