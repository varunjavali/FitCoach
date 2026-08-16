// =====================================================
// Restore the permission system WITHOUT wiping business
// data. Seeds the Permission catalog + RolePermission
// links for all system roles, idempotently.
// =====================================================
require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const Role = require("./models/Role");
const Permission = require("./models/Permission");
const RolePermission = require("./models/RolePermission");

const MODULES = [
    "Dashboard", "Gym", "Branch", "User", "Member", "Membership",
    "Workout", "Diet", "Attendance", "Payment", "Inventory",
    "Food", "Report", "Settings",
];
const ACTIONS = ["View", "Create", "Update", "Delete"];

function allowedFor(roleName, module) {
    switch (roleName) {
        case "Super Admin": return true;
        case "Gym Admin": return module !== "Settings";
        case "Branch Manager": return !["Role", "Settings"].includes(module);
        case "Trainer": return ["Dashboard", "Member", "Workout", "Diet", "Attendance", "Progress"].includes(module);
        case "Receptionist": return ["Dashboard", "Member", "Membership", "Payment", "Attendance"].includes(module);
        case "Accountant": return ["Dashboard", "Payment", "Report"].includes(module);
        default: return false;
    }
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected.\n");

    // 1) Ensure all system roles exist (idempotent by name)
    const roleDefs = [
        { name: "Super Admin", description: "Complete ERP Access", displayOrder: 1 },
        { name: "Gym Admin", description: "Manage Gym", displayOrder: 2 },
        { name: "Branch Manager", description: "Manage Branch", displayOrder: 3 },
        { name: "Trainer", description: "Manage Workouts", displayOrder: 4 },
        { name: "Receptionist", description: "Front Desk", displayOrder: 5 },
        { name: "Accountant", description: "Finance", displayOrder: 6 },
    ];
    const roleByName = {};
    for (const def of roleDefs) {
        let role = await Role.findOne({ name: def.name });
        if (!role) {
            role = await Role.create({
                name: def.name,
                description: def.description,
                isSystemRole: true,
                displayOrder: def.displayOrder,
                status: "Active",
                createdBy: null,
            });
            console.log(`Created role: ${def.name}`);
        }
        roleByName[def.name] = role;
    }

    // 2) Seed permission catalog (idempotent by code)
    let permCount = await Permission.countDocuments();
    const permByCode = {};
    for (const module of MODULES) {
        for (const action of ACTIONS) {
            const code = `${module}_${action}`.toUpperCase();
            let p = await Permission.findOne({ code });
            if (!p) {
                p = await Permission.create({
                    module, action, code,
                    description: `${action} ${module}`,
                    isSystemPermission: true,
                    displayOrder: 1,
                    status: "Active",
                });
                permCount++;
            }
            permByCode[code] = p;
        }
    }
    console.log(`Permissions ensured: ${permCount} total`);

    // 3) Link role -> permissions (idempotent: skip if already linked)
    let linked = 0;
    for (const def of roleDefs) {
        const role = roleByName[def.name];
        const existing = await RolePermission.countDocuments({ role: role._id });
        if (existing > 0) {
            console.log(`Role '${def.name}' already has ${existing} links — skipped.`);
            continue;
        }
        const docs = [];
        for (const module of MODULES) {
            for (const action of ACTIONS) {
                const code = `${module}_${action}`.toUpperCase();
                if (allowedFor(def.name, module)) {
                    docs.push({ role: role._id, permission: permByCode[code]._id, isAllowed: true, createdBy: null });
                }
            }
        }
        if (docs.length) {
            await RolePermission.insertMany(docs);
            linked += docs.length;
            console.log(`Linked ${docs.length} permissions to '${def.name}'.`);
        }
    }

    console.log(`\nDone. New RolePermission links created: ${linked}`);
    await mongoose.disconnect();
    process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });