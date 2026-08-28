const Expense = require("../models/Expense");

// ======================================
// Tenant Scope Helper
// ======================================
const getAuthGymId = (req) => req.user?.gym?._id || req.user?.gym;

// Gym-scoped fetch by id + ownership verification.
const findOwnedExpense = async (req, id) => {
  const gymId = getAuthGymId(req);

  if (!gymId) {
    return { error: { status: 403, message: "Gym context is required." } };
  }

  const expense = await Expense.findOne({ _id: id, gym: gymId, isDeleted: false });

  if (!expense) {
    return { error: { status: 404, message: "Expense not found." } };
  }

  return { expense };
};

exports.getExpenses = async (req, res) => {
  try {
    const gymId = getAuthGymId(req);

    if (!gymId) {
      return res.status(403).json({ success: false, message: "Gym context is required." });
    }

    const expenses = await Expense.find({ gym: gymId, isDeleted: false }).sort({ date: -1 });
    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createExpense = async (req, res) => {
  try {
    const gymId = getAuthGymId(req);

    if (!gymId) {
      return res.status(403).json({ success: false, message: "Gym context is required." });
    }

    const { title, category, amount, date, paidTo, description } = req.body;

    if (!title || amount === undefined) {
      return res.status(400).json({ success: false, message: "Title and amount are required." });
    }

    const expense = await Expense.create({
      gym: gymId,
      branch: req.user.branch || null,
      title,
      category: category || "Miscellaneous",
      amount,
      date: date ? new Date(date) : new Date(),
      paidTo: paidTo || "",
      description: description || "",
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: "Expense logged successfully.", data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateExpense = async (req, res) => {
  try {
    const { expense, error } = await findOwnedExpense(req, req.params.id);

    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const { title, category, amount, date, paidTo, description } = req.body;

    if (title !== undefined) expense.title = title;
    if (category !== undefined) expense.category = category;
    if (amount !== undefined) expense.amount = amount;
    if (date !== undefined) expense.date = new Date(date);
    if (paidTo !== undefined) expense.paidTo = paidTo;
    if (description !== undefined) expense.description = description;

    expense.updatedBy = req.user._id;

    await expense.save();

    res.json({ success: true, message: "Expense updated successfully.", data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const { expense, error } = await findOwnedExpense(req, req.params.id);

    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    // Soft delete (Constitution §13: avoid hard deletion of important business records)
    expense.isDeleted = true;
    expense.deletedBy = req.user._id;
    await expense.save();

    res.json({ success: true, message: "Expense deleted successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};