require("dotenv").config();
const m = require("mongoose");
const Gym = require("./models/Gym");
m.connect(process.env.MONGO_URI)
    .then(async () => {
        const g = await Gym.find({ isDeleted: false });
        console.log("GYM COUNT:", g.length);
        g.forEach((x) => console.log("NAME:", JSON.stringify(x.gymName), "CODE:", x.gymCode));
        m.disconnect();
        process.exit(0);
    })
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });