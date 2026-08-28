require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const RolePermission = require('../models/RolePermission');

async function verifyPermissions() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('=== Connected to Atlas ===\n');

  // 1. Find Bindu
  const bindu = await User.findOne({ email: 'bindu@gmail.com' }).populate('role');
  if (!bindu) {
    console.log('ERROR: Bindu not found!');
    return;
  }
  console.log('USER:', bindu.email, '| Role:', bindu.role?.name, '| RoleID:', bindu.role?._id);

  // 2. Check RolePermissions in DB
  const rps = await RolePermission.find({ role: bindu.role._id, isAllowed: true }).populate('permission');
  console.log('\nRolePermission records for Receptionist:', rps.length);
  rps.forEach(rp => {
    console.log('  -', rp.permission?.code || '(null permission)');
  });

  // 3. Check if DASHBOARD_VIEW specifically exists
  const dashPerm = await Permission.findOne({ code: 'DASHBOARD_VIEW', status: 'Active' });
  console.log('\nDASHBOARD_VIEW permission exists in DB:', !!dashPerm, dashPerm?._id);

  const dashRp = await RolePermission.findOne({
    role: bindu.role._id,
    permission: dashPerm?._id,
    isAllowed: true
  });
  console.log('Receptionist has DASHBOARD_VIEW in RolePermission:', !!dashRp);

  // 4. Simulate what authMiddleware returns as permCodes
  const allRps = await RolePermission.find({ role: bindu.role._id, isAllowed: true }).populate('permission');
  const permCodes = allRps.map(rp => rp.permission).filter(Boolean).map(p => p.code).filter(Boolean);
  console.log('\nSimulated permCodes array:', permCodes);
  console.log('hasPermission("DASHBOARD_VIEW") would be:', permCodes.includes('DASHBOARD_VIEW'));

  await mongoose.disconnect();
  console.log('\n=== DONE ===');
}

verifyPermissions().catch(console.error);
