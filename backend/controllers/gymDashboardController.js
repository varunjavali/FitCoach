const Trainer = require("../models/Trainer");
const Client = require("../models/Client");
const Payment = require("../models/Payment");
const Workout = require("../models/Workout");
const Diet = require("../models/Diet");
const Progress = require("../models/Progress");
const Membership = require("../models/Membership");

// ===============================
// Get Gym Dashboard Stats
// ===============================
exports.getDashboard = async (req, res) => {
    try {
        const gymId = req.gym._id;

        // Trainers
        const trainers = await Trainer.find({ gym: gymId });
        const totalTrainers = trainers.length;
        const activeTrainers = trainers.filter(
            (t) => t.isActive && t.status === "Active"
        ).length;
        const inactiveTrainers = totalTrainers - activeTrainers;

        // Clients
        const clients = await Client.find({ gym: gymId });
        const totalClients = clients.length;
        const activeMembers = clients.filter(
            (c) => c.membershipStatus === "Active" && c.isActive
        ).length;
        const expiredMembers = clients.filter(
            (c) => c.membershipStatus === "Expired"
        ).length;
        const inactiveClients = clients.filter((c) => !c.isActive).length;

        const pendingBalance = clients.reduce(
            (sum, c) => sum + (c.balanceDue || 0),
            0
        );

        // Today's collection
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayResult = await Payment.aggregate([
            {
                $match: {
                    gym: gymId,
                    status: "Success",
                    createdAt: { $gte: today },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" },
                },
            },
        ]);

        // Current month's revenue
        const monthStart = new Date(
            today.getFullYear(),
            today.getMonth(),
            1
        );

        const monthResult = await Payment.aggregate([
            {
                $match: {
                    gym: gymId,
                    status: "Success",
                    createdAt: { $gte: monthStart },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" },
                },
            },
        ]);

        // Total revenue
        const totalRevenueResult = await Payment.aggregate([
            {
                $match: {
                    gym: gymId,
                    status: "Success",
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" },
                },
            },
        ]);

        // Payment count
        const totalTransactions = await Payment.countDocuments({
            gym: gymId,
            status: "Success",
        });

        // Expiring memberships (next 7 days)
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);

        const expiringSoon = clients.filter((c) => {
            if (!c.membershipEndDate) return false;

            return (
                c.membershipStatus === "Active" &&
                c.membershipEndDate <= nextWeek
            );
        }).length;

        // Workouts stats
        const totalWorkouts = await Workout.countDocuments({ gym: gymId });
        const totalDiets = await Diet.countDocuments({ gym: gymId });
        const totalProgress = await Progress.countDocuments({ gym: gymId });

        res.json({
            gymName: req.gym.name,

            // Trainers
            totalTrainers,
            activeTrainers,
            inactiveTrainers,

            // Clients
            totalClients,
            activeMembers,
            expiredMembers,
            inactiveClients,
            expiringSoon,
            pendingBalance,

            // Revenue
            todayCollection: todayResult[0]?.total || 0,
            monthlyRevenue: monthResult[0]?.total || 0,
            totalRevenue: totalRevenueResult[0]?.total || 0,
            totalTransactions,

            // Content
            totalWorkouts,
            totalDiets,
            totalProgress,
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Gym Analytics
// ===============================
exports.getAnalytics = async (req, res) => {
    try {
        const gymId = req.gym._id;

        // Monthly revenue for last 6 months
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyRevenue = await Payment.aggregate([
            {
                $match: {
                    gym: gymId,
                    status: "Success",
                    createdAt: { $gte: sixMonthsAgo },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" },
                    },
                    total: { $sum: "$amount" },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { "_id.year": 1, "_id.month": 1 },
            },
        ]);

        // Client growth over time
        const clientGrowth = await Client.aggregate([
            {
                $match: {
                    gym: gymId,
                    createdAt: { $gte: sixMonthsAgo },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" },
                    },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { "_id.year": 1, "_id.month": 1 },
            },
        ]);

        // Trainer performance (clients per trainer)
        const trainerPerformance = await Client.aggregate([
            {
                $match: {
                    gym: gymId,
                },
            },
            {
                $group: {
                    _id: "$trainer",
                    clientCount: { $sum: 1 },
                    activeClients: {
                        $sum: {
                            $cond: [
                                { $and: ["$isActive", { $eq: ["$membershipStatus", "Active"] }] },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $lookup: {
                    from: "trainers",
                    localField: "_id",
                    foreignField: "_id",
                    as: "trainer",
                },
            },
            {
                $unwind: "$trainer",
            },
            {
                $project: {
                    trainerId: "$_id",
                    trainerName: "$trainer.name",
                    clientCount: 1,
                    activeClients: 1,
                },
            },
            {
                $sort: { clientCount: -1 },
            },
        ]);

        // Top performing trainers by revenue
        const trainerRevenue = await Payment.aggregate([
            {
                $match: {
                    gym: gymId,
                    status: "Success",
                },
            },
            {
                $group: {
                    _id: "$trainer",
                    totalRevenue: { $sum: "$amount" },
                    transactionCount: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: "trainers",
                    localField: "_id",
                    foreignField: "_id",
                    as: "trainer",
                },
            },
            {
                $unwind: "$trainer",
            },
            {
                $project: {
                    trainerId: "$_id",
                    trainerName: "$trainer.name",
                    totalRevenue: 1,
                    transactionCount: 1,
                },
            },
            {
                $sort: { totalRevenue: -1 },
            },
        ]);

        res.json({
            monthlyRevenue,
            clientGrowth,
            trainerPerformance,
            trainerRevenue,
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Expiring Memberships
// ===============================
exports.getExpiringMemberships = async (req, res) => {
    try {
        const gymId = req.gym._id;
        const { days = 7 } = req.query;

        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + parseInt(days));

        const clients = await Client.find({
            gym: gymId,
            membershipStatus: "Active",
            isActive: true,
            membershipEndDate: { $lte: futureDate, $gte: new Date() },
        })
            .populate("trainer", "name email phone")
            .sort({ membershipEndDate: 1 });

        res.json(clients);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};