const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");
const {
    getExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
} = require("../controllers/expenseController");

router.use(authMiddleware);

router.get("/", authorizePermission("EXPENSE_VIEW"), getExpenses);
router.post("/", authorizePermission("EXPENSE_CREATE"), createExpense);
router.put("/:id", authorizePermission("EXPENSE_UPDATE"), updateExpense);
router.delete("/:id", authorizePermission("EXPENSE_DELETE"), deleteExpense);

module.exports = router;

