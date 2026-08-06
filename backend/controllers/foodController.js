const Food = require("../models/Food");

// =====================================================
// Create Food
// POST /api/foods
// =====================================================

exports.createFood = async (req, res) => {
  try {

    const {
      gym,
      branch,
      foodName,
      description,
      category,
      servingSize,
      servingUnit,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      sugar,
      sodium,
      cholesterol,
      image,
    } = req.body;

    const existingFood = await Food.findOne({
      gym,
      branch,
      foodName: foodName.trim(),
      isDeleted: false,
    });

    if (existingFood) {
      return res.status(400).json({
        success: false,
        message: "Food already exists.",
      });
    }

    const food = await Food.create({
      gym,
      branch,
      foodName,
      description,
      category,
      servingSize,
      servingUnit,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      sugar,
      sodium,
      cholesterol,
      image,
      createdBy: req.user._id,
    });

    const populatedFood = await Food.findById(food._id)
      .populate("gym", "gymName")
      .populate("branch", "branchName")
      .populate(
        "createdBy",
        "firstName lastName"
      );

    return res.status(201).json({
      success: true,
      message: "Food created successfully.",
      data: populatedFood,
    });

  } catch (error) {

    console.error(
      "Create Food Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// =====================================================
// Get All Foods
// GET /api/foods
// =====================================================

exports.getFoods = async (req, res) => {

  try {

    const {
      gym,
      branch,
      category,
      isActive,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {
      isDeleted: false,
    };

    if (gym)
      filter.gym = gym;

    if (branch)
      filter.branch = branch;

    if (category)
      filter.category = category;

    if (isActive !== undefined)
      filter.isActive =
        isActive === "true";

    const totalRecords =
      await Food.countDocuments(filter);

    const foods = await Food.find(filter)
      .populate("gym", "gymName")
      .populate(
        "branch",
        "branchName"
      )
      .populate(
        "createdBy",
        "firstName lastName"
      )
      .sort({
        foodName: 1,
      })
      .skip(
        (page - 1) * Number(limit)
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

      count: foods.length,

      data: foods,

    });

  } catch (error) {

    console.error(
      "Get Foods Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};
// =====================================================
// Get Single Food
// GET /api/foods/:id
// =====================================================

exports.getFood = async (req, res) => {
    try {
  
      const food = await Food.findOne({
        _id: req.params.id,
        isDeleted: false,
      })
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        );
  
      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food not found.",
        });
      }
  
      return res.status(200).json({
        success: true,
        data: food,
      });
  
    } catch (error) {
  
      console.error("Get Food Error:", error);
  
      return res.status(500).json({
        success: false,
        message: error.message,
      });
  
    }
  };
  
  // =====================================================
  // Search Foods
  // GET /api/foods/search
  // =====================================================
  
  exports.searchFoods = async (req, res) => {
  
    try {
  
      const {
        gym,
        branch,
        keyword,
        category,
        minCalories,
        maxCalories,
        isActive,
        page = 1,
        limit = 20,
      } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym)
        filter.gym = gym;
  
      if (branch)
        filter.branch = branch;
  
      if (category)
        filter.category = category;
  
      if (keyword) {
  
        filter.$or = [
  
          {
            foodName: {
              $regex: keyword,
              $options: "i",
            },
          },
  
          {
            description: {
              $regex: keyword,
              $options: "i",
            },
          },
  
        ];
  
      }
  
      if (minCalories || maxCalories) {
  
        filter.calories = {};
  
        if (minCalories)
          filter.calories.$gte =
            Number(minCalories);
  
        if (maxCalories)
          filter.calories.$lte =
            Number(maxCalories);
  
      }
  
      if (isActive !== undefined)
        filter.isActive =
          isActive === "true";
  
      const totalRecords =
        await Food.countDocuments(filter);
  
      const foods = await Food.find(filter)
        .populate("gym", "gymName")
        .populate("branch", "branchName")
        .populate(
          "createdBy",
          "firstName lastName"
        )
        .sort({
          foodName: 1,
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
  
        count: foods.length,
  
        data: foods,
  
      });
  
    } catch (error) {
  
      console.error(
        "Search Food Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  
  };
  // =====================================================
// Update Food
// PUT /api/foods/:id
// =====================================================

exports.updateFood = async (req, res) => {
    try {
  
      const {
        foodName,
        description,
        category,
        servingSize,
        servingUnit,
        calories,
        protein,
        carbs,
        fat,
        fiber,
        sugar,
        sodium,
        cholesterol,
        image,
      } = req.body;
  
      const food = await Food.findOne({
        _id: req.params.id,
        isDeleted: false,
      });
  
      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food not found.",
        });
      }
  
      // Check duplicate food name
      if (
        foodName &&
        foodName.trim() !== food.foodName
      ) {
  
        const duplicate = await Food.findOne({
          _id: { $ne: req.params.id },
          gym: food.gym,
          branch: food.branch,
          foodName: foodName.trim(),
          isDeleted: false,
        });
  
        if (duplicate) {
          return res.status(400).json({
            success: false,
            message: "Food already exists.",
          });
        }
  
      }
  
      food.foodName =
        foodName ?? food.foodName;
  
      food.description =
        description ?? food.description;
  
      food.category =
        category ?? food.category;
  
      food.servingSize =
        servingSize ?? food.servingSize;
  
      food.servingUnit =
        servingUnit ?? food.servingUnit;
  
      food.calories =
        calories ?? food.calories;
  
      food.protein =
        protein ?? food.protein;
  
      food.carbs =
        carbs ?? food.carbs;
  
      food.fat =
        fat ?? food.fat;
  
      food.fiber =
        fiber ?? food.fiber;
  
      food.sugar =
        sugar ?? food.sugar;
  
      food.sodium =
        sodium ?? food.sodium;
  
      food.cholesterol =
        cholesterol ?? food.cholesterol;
  
      food.image =
        image ?? food.image;
  
      await food.save();
  
      const updatedFood =
        await Food.findById(food._id)
          .populate("gym", "gymName")
          .populate("branch", "branchName")
          .populate(
            "createdBy",
            "firstName lastName"
          );
  
      return res.status(200).json({
        success: true,
        message: "Food updated successfully.",
        data: updatedFood,
      });
  
    } catch (error) {
  
      console.error(
        "Update Food Error:",
        error
      );
  
      return res.status(500).json({
        success: false,
        message: error.message,
      });
  
    }
  };
  
  // =====================================================
  // Activate Food
  // PATCH /api/foods/:id/activate
  // =====================================================
  
  exports.activateFood = async (req, res) => {
  
    try {
  
      const food = await Food.findOneAndUpdate(
        {
          _id: req.params.id,
          isDeleted: false,
        },
        {
          isActive: true,
        },
        {
          new: true,
        }
      );
  
      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food not found.",
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Food activated successfully.",
        data: food,
      });
  
    } catch (error) {
  
      console.error(
        "Activate Food Error:",
        error
      );
  
      return res.status(500).json({
        success: false,
        message: error.message,
      });
  
    }
  
  };
  
  // =====================================================
  // Deactivate Food
  // PATCH /api/foods/:id/deactivate
  // =====================================================
  
  exports.deactivateFood = async (req, res) => {
  
    try {
  
      const food = await Food.findOneAndUpdate(
        {
          _id: req.params.id,
          isDeleted: false,
        },
        {
          isActive: false,
        },
        {
          new: true,
        }
      );
  
      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food not found.",
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Food deactivated successfully.",
        data: food,
      });
  
    } catch (error) {
  
      console.error(
        "Deactivate Food Error:",
        error
      );
  
      return res.status(500).json({
        success: false,
        message: error.message,
      });
  
    }
  
  };
  // =====================================================
// Delete Food (Soft Delete)
// DELETE /api/foods/:id
// =====================================================

exports.deleteFood = async (req, res) => {
    try {
  
      const food = await Food.findOneAndUpdate(
        {
          _id: req.params.id,
          isDeleted: false,
        },
        {
          isDeleted: true,
          isActive: false,
        },
        {
          new: true,
        }
      );
  
      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food not found.",
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Food deleted successfully.",
      });
  
    } catch (error) {
  
      console.error("Delete Food Error:", error);
  
      return res.status(500).json({
        success: false,
        message: error.message,
      });
  
    }
  };
  
  // =====================================================
  // Food Statistics
  // GET /api/foods/statistics
  // =====================================================
  
  exports.getFoodStatistics = async (req, res) => {
  
    try {
  
      const { gym, branch } = req.query;
  
      const filter = {
        isDeleted: false,
      };
  
      if (gym)
        filter.gym = gym;
  
      if (branch)
        filter.branch = branch;
  
      const totalFoods =
        await Food.countDocuments(filter);
  
      const activeFoods =
        await Food.countDocuments({
          ...filter,
          isActive: true,
        });
  
      const inactiveFoods =
        await Food.countDocuments({
          ...filter,
          isActive: false,
        });
  
      const categoryStats =
        await Food.aggregate([
          {
            $match: filter,
          },
          {
            $group: {
              _id: "$category",
              count: {
                $sum: 1,
              },
            },
          },
          {
            $sort: {
              count: -1,
            },
          },
        ]);
  
      const averageNutrition =
        await Food.aggregate([
          {
            $match: filter,
          },
          {
            $group: {
              _id: null,
  
              averageCalories: {
                $avg: "$calories",
              },
  
              averageProtein: {
                $avg: "$protein",
              },
  
              averageCarbs: {
                $avg: "$carbs",
              },
  
              averageFat: {
                $avg: "$fat",
              },
  
              totalFoods: {
                $sum: 1,
              },
            },
          },
        ]);
  
      const topCalories =
        await Food.find(filter)
          .sort({
            calories: -1,
          })
          .limit(10)
          .select(
            "foodName calories protein carbs fat category"
          );
  
      return res.status(200).json({
  
        success: true,
  
        summary: {
  
          totalFoods,
  
          activeFoods,
  
          inactiveFoods,
  
        },
  
        averageNutrition:
          averageNutrition.length > 0
            ? averageNutrition[0]
            : {},
  
        categoryStats,
  
        highestCalorieFoods:
          topCalories,
  
      });
  
    } catch (error) {
  
      console.error(
        "Food Statistics Error:",
        error
      );
  
      return res.status(500).json({
  
        success: false,
  
        message: error.message,
  
      });
  
    }
  
  };