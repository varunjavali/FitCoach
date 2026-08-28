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
const authorizePermission = require("../middleware/permissionMiddleware");

// Create
router.post("/", authMiddleware, authorizePermission("SUPPLIER_CREATE"), createSupplier);

// Search & Statistics (keep before /:id)
router.get("/search", authMiddleware, authorizePermission("SUPPLIER_VIEW"), searchSuppliers);
router.get("/statistics", authMiddleware, authorizePermission("SUPPLIER_VIEW"), getSupplierStatistics);

// Get
router.get("/", authMiddleware, authorizePermission("SUPPLIER_VIEW"), getSuppliers);
router.get("/:id", authMiddleware, authorizePermission("SUPPLIER_VIEW"), getSupplier);

// Update
router.put("/:id", authMiddleware, authorizePermission("SUPPLIER_UPDATE"), updateSupplier);

// Status
router.patch("/:id/activate", authMiddleware, authorizePermission("SUPPLIER_UPDATE"), activateSupplier);
router.patch("/:id/deactivate", authMiddleware, authorizePermission("SUPPLIER_UPDATE"), deactivateSupplier);

// Delete
router.delete("/:id", authMiddleware, authorizePermission("SUPPLIER_DELETE"), deleteSupplier);

module.exports = router;