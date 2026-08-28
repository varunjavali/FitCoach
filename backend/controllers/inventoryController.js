const Inventory = require("../models/Inventory");

// =====================================================
// Generate Item Code
// =====================================================

// Tenant isolation: item codes are sequential per gym (§7).
const generateItemCode = async (gymId) => {
  const lastItem = await Inventory.findOne({ gym: gymId })
    .sort({ createdAt: -1 })
    .select("itemCode");

  if (!lastItem) {
    return "ITM0001";
  }

  const lastNumber = parseInt(
    lastItem.itemCode.replace("ITM", ""),
    10
  );

  return `ITM${String(lastNumber + 1).padStart(4, "0")}`;
};

// =====================================================
// Create Inventory Item
// POST /api/inventory
// =====================================================

exports.createInventory = async (req, res) => {
  try {
    const {
      gym,
      branch,
      supplier,
      itemName,
      brand,
      model,
      description,
      category,
      purchasePrice,
      sellingPrice,
      taxPercentage,
      currentStock,
      minimumStock,
      maximumStock,
      unit,
      storageLocation,
      rackNumber,
      barcode,
      qrCode,
      serialNumber,
      warrantyExpiry,
      purchaseDate,
      image,
    } = req.body;

    // Tenant isolation: gym staff may only create inventory inside their own gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    if (String(authGymId) !== String(gym)) {
      return res.status(403).json({
        success: false,
        message: "Cannot create inventory for another gym.",
      });
    }

    const existingItem = await Inventory.findOne({
      gym: authGymId,
      branch,
      itemName: itemName.trim(),
      isDeleted: false,
    });

    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: "Inventory item already exists.",
      });
    }

    const itemCode = await generateItemCode(authGymId);

    const inventory = await Inventory.create({
      gym,
      branch,
      supplier,
      itemCode,
      itemName,
      brand,
      model,
      description,
      category,
      purchasePrice,
      sellingPrice,
      taxPercentage,
      currentStock,
      minimumStock,
      maximumStock,
      unit,
      storageLocation,
      rackNumber,
      barcode,
      qrCode,
      serialNumber,
      warrantyExpiry,
      purchaseDate,
      image,
      createdBy: req.user._id,
    });

    const populatedInventory = await Inventory.findById(inventory._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("supplier", "supplierCode supplierName")
      .populate("createdBy", "firstName lastName");

    return res.status(201).json({
      success: true,
      message: "Inventory item created successfully.",
      data: populatedInventory,
    });

  } catch (error) {
    console.error("Create Inventory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get All Inventory Items
// GET /api/inventory
// =====================================================

exports.getInventories = async (req, res) => {
  try {
    const {
      gym,
      branch,
      category,
      supplier,
      isActive,
      page = 1,
      limit = 20,
    } = req.query;

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      gym: authGymId,
    };

    if (branch) filter.branch = branch;
    if (category) filter.category = category;
    if (supplier) filter.supplier = supplier;

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const totalRecords = await Inventory.countDocuments(filter);

    const inventories = await Inventory.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("supplier", "supplierCode supplierName")
      .populate("createdBy", "firstName lastName")
      .sort({ itemName: 1 })
      .skip((page - 1) * Number(limit))
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      totalRecords,
      currentPage: Number(page),
      totalPages: Math.ceil(totalRecords / Number(limit)),
      count: inventories.length,
      data: inventories,
    });

  } catch (error) {
    console.error("Get Inventory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =====================================================
// Get Single Inventory Item
// GET /api/inventory/:id
// =====================================================

exports.getInventory = async (req, res) => {
  try {

    // Tenant isolation: inventory records are read strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const inventory = await Inventory.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("supplier", "supplierCode supplierName")
      .populate("createdBy", "firstName lastName email");

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: inventory,
    });

  } catch (error) {

    console.error("Get Inventory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Search Inventory
// GET /api/inventory/search
// =====================================================

exports.searchInventory = async (req, res) => {

  try {

    const {
      gym,
      branch,
      keyword,
      category,
      supplier,
      brand,
      unit,
      isActive,
      page = 1,
      limit = 20,
    } = req.query;

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      gym: authGymId,
    };

    if (branch) filter.branch = branch;

    if (category) filter.category = category;

    if (supplier) filter.supplier = supplier;

    if (brand) {
      filter.brand = {
        $regex: brand,
        $options: "i",
      };
    }

    if (unit) filter.unit = unit;

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    if (keyword) {

      filter.$or = [

        {
          itemCode: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          itemName: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          brand: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          model: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          barcode: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          serialNumber: {
            $regex: keyword,
            $options: "i",
          },
        },

      ];

    }

    const totalRecords = await Inventory.countDocuments(filter);

    const inventories = await Inventory.find(filter)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate("supplier", "supplierCode supplierName")
      .populate("createdBy", "firstName lastName")
      .sort({
        itemName: 1,
      })
      .skip((page - 1) * Number(limit))
      .limit(Number(limit));

    return res.status(200).json({

      success: true,

      totalRecords,

      currentPage: Number(page),

      totalPages: Math.ceil(
        totalRecords / Number(limit)
      ),

      count: inventories.length,

      data: inventories,

    });

  } catch (error) {

    console.error(
      "Search Inventory Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Low Stock Items
// GET /api/inventory/low-stock
// =====================================================

exports.getLowStockItems = async (req, res) => {

  try {

    const { branch } = req.query;

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      isActive: true,
      gym: authGymId,
      $expr: {
        $lte: [
          "$currentStock",
          "$minimumStock",
        ],
      },
    };

    if (branch) filter.branch = branch;

    const items = await Inventory.find(filter)
      .populate("supplier", "supplierName")
      .sort({
        currentStock: 1,
      });

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });

  } catch (error) {

    console.error(
      "Low Stock Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Out Of Stock Items
// GET /api/inventory/out-of-stock
// =====================================================

exports.getOutOfStockItems = async (req, res) => {

  try {

    const { branch } = req.query;

    // Tenant isolation: never trust a client-supplied Gym ID over authenticated context (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      isActive: true,
      currentStock: 0,
      gym: authGymId,
    };

    if (branch) filter.branch = branch;

    const items = await Inventory.find(filter)
      .populate("supplier", "supplierName")
      .sort({
        itemName: 1,
      });

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });

  } catch (error) {

    console.error(
      "Out Of Stock Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};
// =====================================================
// Update Inventory Item
// PUT /api/inventory/:id
// =====================================================

exports.updateInventory = async (req, res) => {
  try {

    const {
      supplier,
      itemName,
      brand,
      model,
      description,
      category,
      purchasePrice,
      sellingPrice,
      taxPercentage,
      currentStock,
      minimumStock,
      maximumStock,
      unit,
      storageLocation,
      rackNumber,
      barcode,
      qrCode,
      serialNumber,
      warrantyExpiry,
      purchaseDate,
      image,
    } = req.body;

    // Tenant isolation: inventory records are modified strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const inventory = await Inventory.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    // Check duplicate item name
    if (
      itemName &&
      itemName.trim() !== inventory.itemName
    ) {

      const duplicate = await Inventory.findOne({
        _id: { $ne: req.params.id },
        gym: inventory.gym,
        branch: inventory.branch,
        itemName: itemName.trim(),
        isDeleted: false,
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Inventory item already exists.",
        });
      }

    }

    inventory.supplier =
      supplier ?? inventory.supplier;

    inventory.itemName =
      itemName ?? inventory.itemName;

    inventory.brand =
      brand ?? inventory.brand;

    inventory.model =
      model ?? inventory.model;

    inventory.description =
      description ?? inventory.description;

    inventory.category =
      category ?? inventory.category;

    inventory.purchasePrice =
      purchasePrice ?? inventory.purchasePrice;

    inventory.sellingPrice =
      sellingPrice ?? inventory.sellingPrice;

    inventory.taxPercentage =
      taxPercentage ?? inventory.taxPercentage;

    inventory.currentStock =
      currentStock ?? inventory.currentStock;

    inventory.minimumStock =
      minimumStock ?? inventory.minimumStock;

    inventory.maximumStock =
      maximumStock ?? inventory.maximumStock;

    inventory.unit =
      unit ?? inventory.unit;

    inventory.storageLocation =
      storageLocation ?? inventory.storageLocation;

    inventory.rackNumber =
      rackNumber ?? inventory.rackNumber;

    inventory.barcode =
      barcode ?? inventory.barcode;

    inventory.qrCode =
      qrCode ?? inventory.qrCode;

    inventory.serialNumber =
      serialNumber ?? inventory.serialNumber;

    inventory.warrantyExpiry =
      warrantyExpiry ?? inventory.warrantyExpiry;

    inventory.purchaseDate =
      purchaseDate ?? inventory.purchaseDate;

    inventory.image =
      image ?? inventory.image;

    await inventory.save();

    const updatedInventory =
      await Inventory.findById(inventory._id)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "supplier",
          "supplierCode supplierName"
        )
        .populate(
          "createdBy",
          "firstName lastName"
        );

    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully.",
      data: updatedInventory,
    });

  } catch (error) {

    console.error(
      "Update Inventory Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Activate Inventory Item
// PATCH /api/inventory/:id/activate
// =====================================================

exports.activateInventory = async (req, res) => {

  try {

    // Tenant isolation: inventory records are modified strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const inventory =
      await Inventory.findOneAndUpdate(
        {
          _id: req.params.id,
          gym: authGymId,
          isDeleted: false,
        },
        {
          isActive: true,
        },
        {
          new: true,
        }
      );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory activated successfully.",
      data: inventory,
    });

  } catch (error) {

    console.error(
      "Activate Inventory Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Deactivate Inventory Item
// PATCH /api/inventory/:id/deactivate
// =====================================================

exports.deactivateInventory = async (req, res) => {

  try {

    // Tenant isolation: inventory records are modified strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const inventory =
      await Inventory.findOneAndUpdate(
        {
          _id: req.params.id,
          gym: authGymId,
          isDeleted: false,
        },
        {
          isActive: false,
        },
        {
          new: true,
        }
      );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Inventory deactivated successfully.",
      data: inventory,
    });

  } catch (error) {

    console.error(
      "Deactivate Inventory Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};
// =====================================================
// Delete Inventory Item (Soft Delete)
// DELETE /api/inventory/:id
// =====================================================

exports.deleteInventory = async (req, res) => {
  try {

    // Tenant isolation: inventory records are deleted strictly within the acting gym (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const inventory = await Inventory.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    inventory.isDeleted = true;
    inventory.isActive = false;

    await inventory.save();

    return res.status(200).json({
      success: true,
      message: "Inventory item deleted successfully.",
    });

  } catch (error) {

    console.error(
      "Delete Inventory Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Inventory Statistics
// GET /api/inventory/statistics
// =====================================================

exports.getInventoryStatistics = async (req, res) => {

  try {

    const { branch } = req.query;

    // Tenant isolation: statistics always use the authenticated gym, never client-supplied (§7).
    const authGymId = req.user?.gym?._id || req.user?.gym;

    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }

    const filter = {
      isDeleted: false,
      gym: authGymId,
    };

    if (branch) filter.branch = branch;

    const totalItems =
      await Inventory.countDocuments(filter);

    const activeItems =
      await Inventory.countDocuments({
        ...filter,
        isActive: true,
      });

    const inactiveItems =
      await Inventory.countDocuments({
        ...filter,
        isActive: false,
      });

    const lowStockItems =
      await Inventory.countDocuments({
        ...filter,
        isActive: true,
        $expr: {
          $lte: [
            "$currentStock",
            "$minimumStock",
          ],
        },
      });

    const outOfStockItems =
      await Inventory.countDocuments({
        ...filter,
        isActive: true,
        currentStock: 0,
      });

    // Category Statistics
    const categoryStats =
      await Inventory.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: "$category",
            total: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            total: -1,
          },
        },
      ]);

    // Supplier Statistics
    const supplierStats =
      await Inventory.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: "$supplier",
            total: {
              $sum: 1,
            },
          },
        },
        {
          $lookup: {
            from: "suppliers",
            localField: "_id",
            foreignField: "_id",
            as: "supplier",
          },
        },
      ]);

    // Total Inventory Value
    const inventoryValue =
      await Inventory.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: null,
            totalValue: {
              $sum: {
                $multiply: [
                  "$currentStock",
                  "$purchasePrice",
                ],
              },
            },
          },
        },
      ]);

    return res.status(200).json({

      success: true,

      statistics: {

        totalItems,

        activeItems,

        inactiveItems,

        lowStockItems,

        outOfStockItems,

        totalInventoryValue:
          inventoryValue.length
            ? inventoryValue[0].totalValue
            : 0,

        categoryStats,

        supplierStats,

      },

    });

  } catch (error) {

    console.error(
      "Inventory Statistics Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};