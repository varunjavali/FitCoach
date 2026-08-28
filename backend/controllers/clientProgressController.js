const Progress = require("../models/Progress");

exports.getMyProgress = async (req, res) => {
    try {
        const clientId = req.client._id;
        const gymId = req.client.gym;

        // Get all progress entries for this client, sorted by date descending
        const progress = await Progress.find({
            client: clientId,
            gym: gymId,
        }).sort({ date: -1 });

        res.json(progress);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: err.message,
        });
    }
};