require('dotenv').config();
const mongoose = require('mongoose');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const RolePermission = require('../models/RolePermission');

async function seedFast() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas');

  const modules = [
    'Dashboard', 'Gym', 'Branch', 'User', 'Role', 'Member',
    'Membership', 'Workout', 'Diet', 'Attendance', 'Progress',
    'Payment', 'Inventory', 'Food', 'Report', 'Settings',
    'Supplier', 'Purchase', 'StockMovement', 'Sale', 'Expense'
  ];
  const actions = ['View', 'Create', 'Update', 'Delete', 'Export', 'Approve'];
  const systemRoles = ['Super Admin', 'Gym Admin', 'Branch Manager', 'Trainer', 'Receptionist', 'Accountant'];

  // Ensure system roles exist
  const roleMap = {};
  for (const rName of systemRoles) {
    let role = await Role.findOne({ name: rName });
    if (!role) {
      role = await Role.create({ name: rName, description: rName + ' System Role', isSystemRole: true, status: 'Active' });
    }
    roleMap[rName] = role;
  }

  // Clear existing permissions and rolePermissions
  await Permission.deleteMany({});
  await RolePermission.deleteMany({});

  const permissionsToInsert = [];
  let order = 1;
  for (const module of modules) {
    for (const action of actions) {
      const code = `${module.toUpperCase()}_${action.toUpperCase()}`;
      permissionsToInsert.push({
        module,
        action,
        code,
        name: `${action} ${module}`,
        description: `Allow ${action} on ${module}`,
        displayOrder: order++,
        status: 'Active'
      });
    }
  }

  const insertedPermissions = await Permission.insertMany(permissionsToInsert);
  console.log(`Inserted ${insertedPermissions.length} permissions.`);

  const rolePermissionDocs = [];
  for (const p of insertedPermissions) {
    for (const [rName, rObj] of Object.entries(roleMap)) {
      rolePermissionDocs.push({
        role: rObj._id,
        permission: p._id,
        isAllowed: true
      });
    }
  }

  await RolePermission.insertMany(rolePermissionDocs);
  console.log(`Inserted ${rolePermissionDocs.length} RolePermissions.`);

  await mongoose.disconnect();
  console.log('--- SYSTEM PERMISSIONS FAST SEED COMPLETE 100% ---');
}

seedFast().catch(console.error);
