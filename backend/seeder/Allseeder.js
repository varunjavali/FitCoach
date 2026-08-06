require("dotenv").config();

const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

// ======================================
// Models
// ======================================

const User = require("../models/User");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const RolePermission = require("../models/RolePermission");

const Gym = require("../models/Gym");
const Branch = require("../models/Branch");

const MembershipPlan = require("../models/MembershipPlan");
const Member = require("../models/Member");
const Membership = require("../models/Membership");

const Food = require("../models/Food");
const Diet = require("../models/Diet");
const Workout = require("../models/Workout");

const Attendance = require("../models/Attendance");
const Progress = require("../models/Progress");


const Payment = require("../models/Payment");



const Inventory = require("../models/Inventory");



// ======================================
// Config
// ======================================

const CONFIG = {

    gyms: 2,

    branchesPerGym: 2,

    usersPerBranch: 2,

    membersPerBranch: 3,

    foods: 8,

    diets: 8,

    workouts: 8,

    attendance: 20,

    progress: 12,

    payments: 20,



};

// ======================================
// Global Cache
// ======================================

const db = {

    superAdmin: null,

    roles: [],

    permissions: [],

    gyms: [],

    branches: [],

    plans: [],

    users: [],

    members: [],

    memberships: []

};

// ======================================
// MongoDB
// ======================================

async function connectDB() {

    console.log("Connecting MongoDB...");

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

}

// ======================================
// Helpers
// ======================================

function random(min, max) {

    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;

}

function pick(arr) {

    return arr[
        random(0, arr.length - 1)
    ];

}

function phone() {

    return `9${random(
        100000000,
        999999999
    )}`;

}

function code(prefix) {

    return prefix +
        faker.string.numeric(5);

}

async function clear(model) {

    await model.deleteMany({});

}

function heading(title) {

    console.log("");

    console.log("===================================");

    console.log(title);

    console.log("===================================");

}
// ======================================================
// Seed Roles
// ======================================================

async function seedRoles() {

    heading("Seeding Roles");

    await clear(Role);

    const roles = [

        {
            name: "Super Admin",
            description: "Complete ERP Access",
            isSystemRole: true,
            displayOrder: 1,
            status: "Active",
            createdBy: null
        },

        {
            name: "Gym Admin",
            description: "Manage Gym",
            isSystemRole: true,
            displayOrder: 2,
            status: "Active",
            createdBy: null
        },

        {
            name: "Branch Manager",
            description: "Manage Branch",
            isSystemRole: true,
            displayOrder: 3,
            status: "Active",
            createdBy: null
        },

        {
            name: "Trainer",
            description: "Manage Workouts",
            isSystemRole: true,
            displayOrder: 4,
            status: "Active",
            createdBy: null
        },

        {
            name: "Receptionist",
            description: "Front Desk",
            isSystemRole: true,
            displayOrder: 5,
            status: "Active",
            createdBy: null
        },

        {
            name: "Accountant",
            description: "Finance",
            isSystemRole: true,
            displayOrder: 6,
            status: "Active",
            createdBy: null
        }

    ];

    db.roles = await Role.insertMany(roles);

    console.log(
        `${db.roles.length} Roles Created`
    );

}

// ======================================================
// Seed Permissions
// ======================================================

async function seedPermissions() {

    heading("Seeding Permissions");

    await clear(Permission);

    const modules = [

        "Dashboard",

        "Gym",

        "Branch",

        "User",

        "Member",

        "Membership",

        "Workout",

        "Diet",

        "Attendance",

        "Payment",



        "Inventory",



        "Food",

        "Report",

        "Settings"

    ];

    const actions = [

        "View",

        "Create",

        "Update",

        "Delete"

    ];

    const permissions = [];

    let order = 1;

    for (const module of modules) {

        for (const action of actions) {

            permissions.push({

                module,

                action,

                code:
                    `${module}_${action}`.toUpperCase(),

                description:
                    `${action} ${module}`,

                isSystemPermission: true,

                displayOrder: order++,

                status: "Active"

            });

        }

    }

    db.permissions =
        await Permission.insertMany(
            permissions
        );

    console.log(
        `${db.permissions.length} Permissions Created`
    );

}

// ======================================================
// Seed Role Permissions
// ======================================================

async function seedRolePermissions() {

    heading("Assigning Permissions");

    await clear(RolePermission);

    const rolePermissions = [];

    for (const role of db.roles) {

        for (const permission of db.permissions) {

            let allow = false;

            switch (role.name) {

                case "Super Admin":
                    allow = true;
                    break;

                case "Gym Admin":
                    allow = permission.module !== "Settings";
                    break;

                case "Branch Manager":
                    allow = ![
                        "Role",
                        "Settings"
                    ].includes(permission.module);
                    break;

                case "Trainer":
                    allow = [
                        "Dashboard",
                        "Member",
                        "Workout",
                        "Diet",
                        "Attendance",
                        "Progress"
                    ].includes(permission.module);
                    break;

                case "Receptionist":
                    allow = [
                        "Dashboard",
                        "Member",
                        "Membership",
                        "Payment",
                        "Attendance"
                    ].includes(permission.module);
                    break;

                case "Accountant":
                    allow = [
                        "Dashboard",
                        "Payment",

                        "Report"
                    ].includes(permission.module);
                    break;

            }

            if (allow) {

                rolePermissions.push({

                    role: role._id,

                    permission: permission._id,

                    isAllowed: true,

                    createdBy: null

                });

            }

        }

    }

    await RolePermission.insertMany(
        rolePermissions
    );

    console.log(
        `${rolePermissions.length} Role Permissions Created`
    );

}
// ======================================================
// Seed Super Admin
// ======================================================

async function seedSuperAdmin() {

    heading("Creating Super Admin");

    await User.deleteOne({
        email: "admin@fitcoach.com"
    });

    const superRole = db.roles.find(
        r => r.name === "Super Admin"
    );

    db.superAdmin = await User.create({

        firstName: "Super",

        lastName: "Admin",

        email: "admin@fitcoach.com",

        phone: "9999999999",

        password: "Admin@123",

        role: superRole._id,

        status: "Active",

        isEmailVerified: true,

        isFirstLogin: false,

        createdBy: null

    });

    console.log("Super Admin Created");

}

// ======================================================
// Seed Gyms
// ======================================================

async function seedGyms() {

    heading("Creating Gyms");

    await clear(Gym);

    const gymNames = [

        "FitCoach Mysore",

        "FitCoach Bengaluru"

    ];

    for (const name of gymNames) {

        const gym = await Gym.create({

            gymName: name,

            gymCode: code("GYM"),

            ownerName: faker.person.fullName(),

            email: faker.internet.email(),

            phone: phone(),

            alternatePhone: phone(),

            gstNumber: faker.string.alphanumeric(15),

            registrationNumber: code("REG"),

            address: faker.location.streetAddress(),

            city: faker.location.city(),

            state: "Karnataka",

            country: "India",

            pincode: faker.location.zipCode(),

            logo: "",

            description: faker.company.catchPhrase(),

            website: faker.internet.url(),

            status: "Active",

            createdBy: db.superAdmin._id

        });

        db.gyms.push(gym);

    }

    console.log(
        `${db.gyms.length} Gyms Created`
    );

}

// ======================================================
// Seed Branches
// ======================================================

async function seedBranches() {

    heading("Creating Branches");

    await clear(Branch);

    for (const gym of db.gyms) {

        for (let i = 1; i <= CONFIG.branchesPerGym; i++) {

            const branch = await Branch.create({

                gym: gym._id,

                branchName: `${gym.gymName} Branch ${i}`,

                branchCode: code("BR"),

                email: faker.internet.email(),

                phone: phone(),

                address: faker.location.streetAddress(),

                city: faker.location.city(),

                state: "Karnataka",

                country: "India",

                pincode: faker.location.zipCode(),

                openingTime: "05:00",

                closingTime: "23:00",

                status: "Active",

                createdBy: db.superAdmin._id

            });

            db.branches.push(branch);

        }

    }

    console.log(
        `${db.branches.length} Branches Created`
    );

}
// ======================================================
// Seed Membership Plans
// ======================================================

async function seedMembershipPlans() {

    heading("Creating Membership Plans");

    await clear(MembershipPlan);

    const planNames = [

        {
            name: "Basic",
            durationInDays: 30,
            price: 999
        },

        {
            name: "Standard",
            durationInDays: 90,
            price: 2499
        },

        {
            name: "Premium",
            durationInDays: 365,
            price: 7999
        }

    ];

    for (const gym of db.gyms) {

        const branches = db.branches.filter(
            b => String(b.gym) === String(gym._id)
        );

        for (const branch of branches) {

            for (const item of planNames) {

                // planName is unique per gym, so include the
                // branch name to avoid duplicate-key errors
                // when a gym has more than one branch.
                const plan =
                    await MembershipPlan.create({

                        gym: gym._id,

                        branch: branch._id,

                        planName:
                            `${item.name} - ${branch.branchName}`,

                        durationInDays:
                            item.durationInDays,

                        price: item.price,

                        admissionFee: 500,

                        description:
                            `${item.name} Membership Plan`,

                        status: "Active",

                        createdBy:
                            db.superAdmin._id

                    });

                db.plans.push(plan);

            }

        }

    }

    console.log(
        `${db.plans.length} Membership Plans Created`
    );

}

// ======================================================
// Seed Users
// ======================================================

async function seedUsers() {

    heading("Creating Users");

    const roleNames = [

        "Gym Admin",

        "Branch Manager",

        "Trainer",

        "Receptionist",

        "Accountant"

    ];

    let count = 1;

    for (const gym of db.gyms) {

        const branches =
            db.branches.filter(
                b =>
                    String(b.gym) ===
                    String(gym._id)
            );

        for (const branch of branches) {

            for (const roleName of roleNames) {

                const role =
                    db.roles.find(
                        r =>
                            r.name === roleName
                    );

                const user =
                    await User.create({

                        firstName:
                            faker.person.firstName(),

                        lastName:
                            faker.person.lastName(),

                        email:
                            `user${count}@fitcoach.com`,

                        phone: phone(),

                        password: "Password@123",

                        gym: gym._id,

                        branch: branch._id,

                        role: role._id,

                        employeeId:
                            code("EMP"),

                        designation:
                            roleName,

                        address:
                            faker.location.streetAddress(),

                        city:
                            faker.location.city(),

                        state:
                            "Karnataka",

                        country:
                            "India",

                        pincode:
                            faker.location.zipCode(),

                        status: "Active",

                        isEmailVerified: true,

                        isFirstLogin: false,

                        createdBy:
                            db.superAdmin._id

                    });

                db.users.push(user);

                count++;

            }

        }

    }

    console.log(
        `${db.users.length} Users Created`
    );

}
// ======================================================
// Seed Members
// ======================================================

async function seedMembers() {

    heading("Creating Members");

    await clear(Member);

    let memberNo = 1;

    for (const branch of db.branches) {

        const gym = db.gyms.find(
            g => String(g._id) === String(branch.gym)
        );

        for (let i = 0; i < CONFIG.membersPerBranch; i++) {

            const trainers = db.users.filter(
                u =>
                    u.branch &&
                    String(u.branch) === String(branch._id) &&
                    u.designation === "Trainer"
            );

            const trainer =
                trainers.length > 0
                    ? pick(trainers)
                    : null;

            const member = await Member.create({

                memberCode: code("MEM"),

                firstName:
                    faker.person.firstName(),

                lastName:
                    faker.person.lastName(),

                gender: pick([
                    "Male",
                    "Female"
                ]),

                dateOfBirth:
                    faker.date.birthdate({
                        min: 18,
                        max: 45,
                        mode: "age"
                    }),

                email:
                    `member${memberNo}@fitcoach.com`,

                phone: phone(),

                password: "Member@123",

                gym: gym._id,

                branch: branch._id,

                assignedTrainer:
                    trainer ? trainer._id : null,

                address:
                    faker.location.streetAddress(),

                city:
                    faker.location.city(),

                state: "Karnataka",

                country: "India",

                pincode:
                    faker.location.zipCode(),

                height:
                    faker.number.int({
                        min: 150,
                        max: 190
                    }),

                weight:
                    faker.number.int({
                        min: 45,
                        max: 95
                    }),

                fitnessGoal: pick([
                    "Weight Loss",
                    "Muscle Building",
                    "General Fitness"
                ]),

                status: "Active",

                createdBy:
                    db.superAdmin._id

            });

            db.members.push(member);

            memberNo++;

        }

    }

    console.log(
        `${db.members.length} Members Created`
    );

}
// ======================================================
// Seed Memberships
// ======================================================

async function seedMemberships() {

    heading("Creating Memberships");

    await clear(Membership);

    for (const member of db.members) {

        const plans = db.plans.filter(
            p =>
                String(p.branch) ===
                String(member.branch)
        );

        const plan = pick(plans);

        const startDate =
            faker.date.recent({
                days: 30
            });

        const endDate =
            new Date(startDate);

        endDate.setDate(
            endDate.getDate() + plan.durationInDays
        );

        const totalAmount =
            plan.price +
            plan.admissionFee;

        const membership =
            await Membership.create({

                member: member._id,

                gym: member.gym,

                branch: member.branch,

                membershipPlan: plan._id,

                membershipNumber:
                    code("MSHIP"),

                startDate,

                endDate,

                durationInDays:
                    plan.durationInDays,

                admissionFee:
                    plan.admissionFee,

                membershipFee:
                    plan.price,

                tax: 0,

                discount: 0,

                totalAmount,

                paidAmount:
                    totalAmount,

                status:
                    "Active",

                createdBy:
                    db.superAdmin._id

            });

        db.memberships.push(
            membership
        );

    }

    console.log(
        `${db.memberships.length} Memberships Created`
    );

}
// ======================================================
// Seed Everything
// ======================================================

async function seedAll() {

    console.log("Seeder Started...");

    try {

        await connectDB();

        console.log("");
        console.log("====================================");
        console.log("STARTING DATABASE SEEDING");
        console.log("====================================");

        // Master Data
        await seedRoles();

        await seedPermissions();

        await seedRolePermissions();

        // Users
        await clear(User);

        await seedSuperAdmin();

        // Organization
        await seedGyms();

        await seedBranches();

        // Membership
        await seedMembershipPlans();

        // Employees
        await seedUsers();

        // Members
        await seedMembers();

        await seedMemberships();

        console.log("");
        console.log("====================================");
        console.log("DATABASE SEEDED SUCCESSFULLY");
        console.log("====================================");

        await mongoose.disconnect();

        process.exit(0);

    } catch (error) {

        console.error(error);

        await mongoose.disconnect();

        process.exit(1);

    }

}

seedAll().catch((err) => {
    console.error(err);
});