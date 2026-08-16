const Plan = require("../models/Plan");
const GymSubscription = require("../models/GymSubscription");
const Gym = require("../models/Gym");
const ErpInvoice = require("../models/ErpInvoice");
const ErpPayment = require("../models/ErpPayment");
const AuditLog = require("../models/AuditLog");

// ==========================================
// 1. Subscription Plans (SaaS Tiers)
// ==========================================
exports.getPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ price: 1 });
    res.json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createPlan = async (req, res) => {
  try {
    const { name, code, price, currency, durationInDays, maxBranches, maxEmployees, maxMembers, storageLimitGB, backupFrequency, features } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ success: false, message: "Name and price are required." });
    }

    const newPlan = await Plan.create({
      name,
      code: code || "CUSTOM",
      price,
      currency: currency || "INR",
      durationInDays: durationInDays || 30,
      maxBranches: maxBranches !== undefined ? maxBranches : 1,
      maxEmployees: maxEmployees !== undefined ? maxEmployees : 5,
      maxMembers: maxMembers !== undefined ? maxMembers : 100,
      storageLimitGB: storageLimitGB || 5,
      backupFrequency: backupFrequency || "daily",
      features: features || [],
      createdBy: req.admin ? req.admin._id : null,
    });

    await AuditLog.create({
      action: "Subscription Plan Created",
      actorId: req.admin ? req.admin._id : null,
      actorName: req.admin ? req.admin.name : "Super Admin",
      details: `Created SaaS plan '${name}' with code '${code}'`,
    });

    res.status(201).json({ success: true, message: "Plan created successfully.", data: newPlan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found." });

    res.json({ success: true, message: "Plan updated successfully.", data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: "Plan not found." });

    plan.isActive = false;
    await plan.save();

    res.json({ success: true, message: "Plan set to inactive." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 2. Gym Subscriptions (Active Subscriptions)
// ==========================================
exports.getGymSubscriptions = async (req, res) => {
  try {
    const subscriptions = await GymSubscription.find()
      .populate("gym", "gymName gymCode ownerName email phone status")
      .populate("plan", "name code price maxBranches maxMembers storageLimitGB")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: subscriptions.length, data: subscriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.renewSubscription = async (req, res) => {
  try {
    const { gymId, durationDays = 30 } = req.body;
    const gym = await Gym.findById(gymId).populate("plan");

    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    const subscription = await GymSubscription.create({
      gym: gym._id,
      plan: gym.plan._id,
      status: "Active",
      startDate,
      endDate,
      pricePaid: gym.plan ? gym.plan.price : 0,
      createdBy: req.admin._id,
    });

    gym.subscriptionStart = startDate;
    gym.subscriptionEnd = endDate;
    gym.status = "Active";
    await gym.save();

    // Auto-generate invoice
    const invNum = `INV-ERP-${Date.now().toString().slice(-6)}`;
    const invoice = await ErpInvoice.create({
      invoiceNumber: invNum,
      gym: gym._id,
      subscription: subscription._id,
      plan: gym.plan._id,
      amount: gym.plan ? gym.plan.price : 0,
      totalAmount: gym.plan ? gym.plan.price : 0,
      status: "Paid",
      dueDate: new Date(),
      paidAt: new Date(),
      notes: "SaaS Subscription Renewal",
    });

    await ErpPayment.create({
      transactionId: `TXN-ERP-${Date.now()}`,
      invoice: invoice._id,
      gym: gym._id,
      amount: invoice.totalAmount,
      paymentMethod: "Razorpay",
      status: "Success",
    });

    await AuditLog.create({
      action: "Subscription Renewed",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Renewed subscription for Gym '${gym.gymName}' until ${endDate.toISOString().split("T")[0]}`,
    });

    res.json({ success: true, message: "Subscription renewed successfully.", data: subscription, invoice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.changeSubscriptionPlan = async (req, res) => {
  try {
    const { gymId, newPlanId, actionType } = req.body; // actionType: Upgrade / Downgrade
    const gym = await Gym.findById(gymId);
    const newPlan = await Plan.findById(newPlanId);

    if (!gym || !newPlan) {
      return res.status(404).json({ success: false, message: "Gym or Plan not found." });
    }

    gym.plan = newPlan._id;
    gym.storageLimitBytes = (newPlan.storageLimitGB || 5) * 1024 * 1024 * 1024;
    await gym.save();

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    const subscription = await GymSubscription.create({
      gym: gym._id,
      plan: newPlan._id,
      status: "Active",
      startDate: new Date(),
      endDate,
      pricePaid: newPlan.price,
      createdBy: req.admin._id,
    });

    await AuditLog.create({
      action: `Subscription ${actionType || "Changed"}`,
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `${actionType || "Changed"} plan for '${gym.gymName}' to '${newPlan.name}'`,
    });

    res.json({ success: true, message: `Subscription plan updated to ${newPlan.name}.`, data: subscription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
