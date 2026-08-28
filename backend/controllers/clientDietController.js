const Diet = require("../models/Diet");
const WEEKDAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

exports.getMyDiets = async (req, res) => {
    try {
        const clientId = req.client._id;
        const gymId = req.client.gym;

        // Get today's day
        const today = WEEKDAYS[new Date().getDay()];

        // Get all diets for this client, sorted by creation date
        const diets = await Diet.find({
            client: clientId,
            gym: gymId,
        }).sort({ createdAt: -1 });

        // Also get today's diet separately
        const todayDiet = await Diet.findOne({
            client: clientId,
            gym: gymId,
            day: today,
        }).sort({ createdAt: -1 });

        res.json({
            diets,
            todayDiet,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: err.message,
        });
    }
};