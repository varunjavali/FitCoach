const jwt = require("jsonwebtoken");
const fs = require("fs");

const envPath = "d:\\varun\\FITCOACH\\backend\\.env";
const envContent = fs.readFileSync(envPath, "utf8");
const match = envContent.match(/JWT_SECRET=(.*)/);
let secret = match[1].trim().replace(/^["']|["']$/g, "");

const id = process.argv[2] || "6a8427f58af1b2db92582ea3";
const role = process.argv[3] || "gymAdmin";

const token = jwt.sign(
    { id: id, role: role },
    secret,
    { expiresIn: "7d" }
);
console.log(token);