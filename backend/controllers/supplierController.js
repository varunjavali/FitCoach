const Supplier = require("../models/Supplier");

// =====================================================
// Generate Supplier Code
// =====================================================

const generateSupplierCode = async () => {
  const lastSupplier = await Supplier.findOne()
    .sort({ createdAt: -1 })
    .select("supplierCode");

  if (!lastSupplier) {
    return "SUP0001";
  }

  const lastNumber = parseInt(
    lastSupplier.supplierCode.replace("SUP", ""),
    10
  );

  return `SUP${String(lastNumber + 1).padStart(4, "0")}`;
};

// =====================================================
// Create Supplier
// POST /api/suppliers
// =====================================================

exports.createSupplier = async (req, res) => {
  try {

    const {
      gym,
      branch,
      supplierName,
      companyName,
      gstNumber,
      contactPerson,
      phone,
      alternatePhone,
      email,
      website,
      address,
      city,
      state,
      country,
      pincode,
      bankName,
      accountHolderName,
      accountNumber,
      ifscCode,
      upiId,
      supplierType,
      paymentTerms,
      creditLimit,
      notes,
    } = req.body;

    // Tenant isolation: gym staff may only create suppliers inside their own gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;
    if (!authGymId) {
      return res.status(403).json({
        success: false,
        message: "Gym context is required.",
      });
    }
    if (gym && authGymId.toString() !== gym.toString()) {
      return res.status(403).json({
        success: false,
        message: "Cannot create suppliers for another gym.",
      });
    }

    const existingSupplier = await Supplier.findOne({
      gym: authGymId,
      branch,
      supplierName: supplierName.trim(),
      isDeleted: false,
    });

    if (existingSupplier) {
      return res.status(400).json({
        success: false,
        message: "Supplier already exists.",
      });
    }

    const supplierCode = await generateSupplierCode();

    const supplier = await Supplier.create({
      gym: authGymId,
      branch,
      supplierCode,
      supplierName,
      companyName,
      gstNumber,
      contactPerson,
      phone,
      alternatePhone,
      email,
      website,
      address,
      city,
      state,
      country,
      pincode,
      bankName,
      accountHolderName,
      accountNumber,
      ifscCode,
      upiId,
      supplierType,
      paymentTerms,
      creditLimit,
      notes,
      createdBy: req.user._id,
    });

    const populatedSupplier =
      await Supplier.findById(supplier._id)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        );

    return res.status(201).json({
      success: true,
      message: "Supplier created successfully.",
      data: populatedSupplier,
    });

  } catch (error) {

    console.error(
      "Create Supplier Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Get All Suppliers
// GET /api/suppliers
// =====================================================

exports.getSuppliers = async (req, res) => {

  try {

    const {
      branch,
      supplierType,
      isActive,
      page = 1,
      limit = 20,
    } = req.query;

    // Tenant isolation: suppliers are always scoped to the authenticated
    // user's gym. Client-supplied gym query parameters are never trusted.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const filter = {
      isDeleted: false,
    };

    if (authGymId) filter.gym = authGymId;

    if (branch) filter.branch = branch;

    if (supplierType)
      filter.supplierType = supplierType;

    if (isActive !== undefined)
      filter.isActive = isActive === "true";

    const totalRecords =
      await Supplier.countDocuments(filter);

    const suppliers =
      await Supplier.find(filter)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        )
        .sort({
          supplierName: 1,
        })
        .skip(
          (page - 1) *
          Number(limit)
        )
        .limit(Number(limit));

    return res.status(200).json({

      success: true,

      totalRecords,

      currentPage: Number(page),

      totalPages: Math.ceil(
        totalRecords /
        Number(limit)
      ),

      count: suppliers.length,

      data: suppliers,

    });

  } catch (error) {

    console.error(
      "Get Suppliers Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};
// =====================================================
// Get Single Supplier
// GET /api/suppliers/:id
// =====================================================

exports.getSupplier = async (req, res) => {
  try {

    // Tenant isolation: only fetch suppliers from the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const supplier = await Supplier.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    })
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate(
        "createdBy",
        "firstName lastName email"
      );

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: supplier,
    });

  } catch (error) {

    console.error(
      "Get Supplier Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Search Suppliers
// GET /api/suppliers/search
// =====================================================

exports.searchSuppliers = async (req, res) => {

  try {

    const {
      branch,
      keyword,
      supplierType,
      city,
      state,
      paymentTerms,
      isActive,
      page = 1,
      limit = 20,
    } = req.query;

    // Tenant isolation: always scope search to the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const filter = {
      isDeleted: false,
    };

    if (authGymId)
      filter.gym = authGymId;

    if (branch)
      filter.branch = branch;

    if (supplierType)
      filter.supplierType = supplierType;

    if (city)
      filter.city = {
        $regex: city,
        $options: "i",
      };

    if (state)
      filter.state = {
        $regex: state,
        $options: "i",
      };

    if (paymentTerms)
      filter.paymentTerms = paymentTerms;

    if (isActive !== undefined)
      filter.isActive = isActive === "true";

    if (keyword) {

      filter.$or = [

        {
          supplierCode: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          supplierName: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          companyName: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          contactPerson: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          phone: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          email: {
            $regex: keyword,
            $options: "i",
          },
        },

        {
          gstNumber: {
            $regex: keyword,
            $options: "i",
          },
        },

      ];

    }

    const totalRecords =
      await Supplier.countDocuments(filter);

    const suppliers =
      await Supplier.find(filter)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        )
        .sort({
          supplierName: 1,
        })
        .skip(
          (page - 1) *
          Number(limit)
        )
        .limit(Number(limit));

    return res.status(200).json({

      success: true,

      totalRecords,

      currentPage: Number(page),

      totalPages: Math.ceil(
        totalRecords /
        Number(limit)
      ),

      count: suppliers.length,

      data: suppliers,

    });

  } catch (error) {

    console.error(
      "Search Supplier Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};
// =====================================================
// Update Supplier
// PUT /api/suppliers/:id
// =====================================================

exports.updateSupplier = async (req, res) => {
  try {

    const {
      supplierName,
      companyName,
      gstNumber,
      contactPerson,
      phone,
      alternatePhone,
      email,
      website,
      address,
      city,
      state,
      country,
      pincode,
      bankName,
      accountHolderName,
      accountNumber,
      ifscCode,
      upiId,
      supplierType,
      paymentTerms,
      creditLimit,
      notes,
    } = req.body;

    // Tenant isolation: only update suppliers from the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const supplier = await Supplier.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    // Check duplicate supplier name
    if (
      supplierName &&
      supplierName.trim() !== supplier.supplierName
    ) {

      const duplicate = await Supplier.findOne({
        _id: { $ne: req.params.id },
        gym: supplier.gym,
        branch: supplier.branch,
        supplierName: supplierName.trim(),
        isDeleted: false,
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Supplier already exists.",
        });
      }

    }

    supplier.supplierName =
      supplierName ?? supplier.supplierName;

    supplier.companyName =
      companyName ?? supplier.companyName;

    supplier.gstNumber =
      gstNumber ?? supplier.gstNumber;

    supplier.contactPerson =
      contactPerson ?? supplier.contactPerson;

    supplier.phone =
      phone ?? supplier.phone;

    supplier.alternatePhone =
      alternatePhone ?? supplier.alternatePhone;

    supplier.email =
      email ?? supplier.email;

    supplier.website =
      website ?? supplier.website;

    supplier.address =
      address ?? supplier.address;

    supplier.city =
      city ?? supplier.city;

    supplier.state =
      state ?? supplier.state;

    supplier.country =
      country ?? supplier.country;

    supplier.pincode =
      pincode ?? supplier.pincode;

    supplier.bankName =
      bankName ?? supplier.bankName;

    supplier.accountHolderName =
      accountHolderName ?? supplier.accountHolderName;

    supplier.accountNumber =
      accountNumber ?? supplier.accountNumber;

    supplier.ifscCode =
      ifscCode ?? supplier.ifscCode;

    supplier.upiId =
      upiId ?? supplier.upiId;

    supplier.supplierType =
      supplierType ?? supplier.supplierType;

    supplier.paymentTerms =
      paymentTerms ?? supplier.paymentTerms;

    supplier.creditLimit =
      creditLimit ?? supplier.creditLimit;

    supplier.notes =
      notes ?? supplier.notes;

    await supplier.save();

    const updatedSupplier =
      await Supplier.findById(supplier._id)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        );

    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully.",
      data: updatedSupplier,
    });

  } catch (error) {

    console.error(
      "Update Supplier Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Activate Supplier
// PATCH /api/suppliers/:id/activate
// =====================================================

exports.activateSupplier = async (req, res) => {

  try {

    // Tenant isolation: only activate suppliers from the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const supplier =
      await Supplier.findOneAndUpdate(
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

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier activated successfully.",
      data: supplier,
    });

  } catch (error) {

    console.error(
      "Activate Supplier Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// =====================================================
// Deactivate Supplier
// PATCH /api/suppliers/:id/deactivate
// =====================================================

exports.deactivateSupplier = async (req, res) => {

  try {

    // Tenant isolation: only deactivate suppliers from the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const supplier =
      await Supplier.findOneAndUpdate(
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

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Supplier deactivated successfully.",
      data: supplier,
    });

  } catch (error) {

    console.error(
      "Deactivate Supplier Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};
// =====================================================
// Delete Supplier (Soft Delete)
// DELETE /api/suppliers/:id
// =====================================================

exports.deleteSupplier = async (req, res) => {
  try {

    // Tenant isolation: only delete suppliers from the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const supplier = await Supplier.findOne({
      _id: req.params.id,
      gym: authGymId,
      isDeleted: false,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    supplier.isDeleted = true;
    supplier.isActive = false;

    await supplier.save();

    return res.status(200).json({
      success: true,
      message: "Supplier deleted successfully.",
    });

  } catch (error) {

    console.error("Delete Supplier Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Supplier Statistics
// GET /api/suppliers/statistics
// =====================================================

exports.getSupplierStatistics = async (req, res) => {

  try {

    const { branch } = req.query;

    // Tenant isolation: statistics are always scoped to the authenticated user's gym.
    const authGymId = req.user?.gym?._id || req.user?.gym;

    const filter = {
      isDeleted: false,
    };

    if (authGymId) filter.gym = authGymId;

    if (branch) filter.branch = branch;

    const totalSuppliers =
      await Supplier.countDocuments(filter);

    const activeSuppliers =
      await Supplier.countDocuments({
        ...filter,
        isActive: true,
      });

    const inactiveSuppliers =
      await Supplier.countDocuments({
        ...filter,
        isActive: false,
      });

    const supplierTypeStats =
      await Supplier.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: "$supplierType",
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

    const paymentTermStats =
      await Supplier.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: "$paymentTerms",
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

    const stateWiseSuppliers =
      await Supplier.aggregate([
        {
          $match: filter,
        },
        {
          $group: {
            _id: "$state",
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

    return res.status(200).json({

      success: true,

      statistics: {

        totalSuppliers,

        activeSuppliers,

        inactiveSuppliers,

        supplierTypeStats,

        paymentTermStats,

        stateWiseSuppliers,

      },

    });

  } catch (error) {

    console.error(
      "Supplier Statistics Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};