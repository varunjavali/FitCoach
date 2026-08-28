const Workout = require("../models/Workout");
const WEEKDAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

exports.getMyWorkouts = async (req, res) => {
    try {
        const clientId = req.client._id;
        const gymId = req.client.gym;

        // Get today's day
        const today = WEEKDAYS[new Date().getDay()];

        // Get all workouts for this client, sorted by creation date
        const workouts = await Workout.find({
            client: clientId,
            gym: gymId,
        }).sort({ createdAt: -1 });

        // Also get today's workout separately
        const todayWorkout = await Workout.findOne({
            client: clientId,
            gym: gymId,
            day: today,
        }).sort({ createdAt: -1 });

        res.json({
            workouts,
            todayWorkout,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: err.message,
        });
    }
};