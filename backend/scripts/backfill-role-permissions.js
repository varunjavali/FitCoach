// =====================================================
// Backfill RolePermission records for system roles that
// were provisioned before the createGym seeding fix.
// Without these records, Gym Admins have zero permissions.
// =====================================================
require("dotenv").config();

const mongoose = require("mongoose");
const Role = require("./models/Role");
const Permission = require("./models/Permission");
const RolePermission = require("./models/RolePermission");

// Applies the same role->permission mapping as the seeder (Allseeder.js) so that
// provisioning and direct DB backfill stay consistent.
function permissionsAllowedForRole(roleName, permissions) {
    return permissions.filter((permission) => {
        switch (roleName) {
            case "Super Admin":
                return true;
            case "Gym Admin":
                return permission.module !== "Settings";
            case "Branch Manager":
                return !["Role", "Settings"].includes(permission.module);
            case "Trainer":
                return ["Dashboard", "Member", "Workout", "Diet", "Attendance", "Progress"].includes(
                    permission.module
                );
            case "Receptionist":
                return ["Dashboard", "Member", "Membership", "Payment", "Attendance"].includes(
                    permission.module
                );
            case "Accountant":
                return ["Dashboard", "Payment", "Report"].includes(permission.module);
            default:
                return false;
        }
    });
}

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const roles = await Role.find({ isSystemRole: true });
    const permissions = await Permission.find({
        status: "Active",
        isDeleted: false,
    });

    console.log(`Roles: ${roles.length}, Permissions: ${permissions.length}`);

    let totalCreated = 0;
    let totalChecked = 0;

    for (const role of roles) {
        const existing = await RolePermission.countDocuments({ role: role._id });
        totalChecked++;
        console.log(`\nRole: ${role.name} (${role._id}) — existing RolePermissions: ${existing}`);

        if (existing > 0) {
            console.log(`  Skipping (already has ${existing} permissions).`);
            continue;
        }

        const allowed = permissionsAllowedForRole(role.name, permissions);
        if (allowed.length === 0) {
            console.log(`  No permissions mapped for role '${role.name}'. Skipping.`);
            continue;
        }

        const docs = allowed.map((permission) => ({
            role: role._id,
            permission: permission._id,
            isAllowed: true,
            createdBy: null,
        }));

        await RolePermission.insertMany(docs);
        totalCreated += docs.length;
        console.log(`  Created ${docs.length} RolePermissions for '${role.name}'.`);
    }

    console.log(`\nDone. Checked ${totalChecked} roles, created ${totalCreated} RolePermissions.`);

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((err) => {
    console.error("Backfill error:", err);
    process.exit(1);
});