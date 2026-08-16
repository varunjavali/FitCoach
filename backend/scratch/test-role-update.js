require('dotenv').config();
const mongoose = require('mongoose');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const RolePermission = require('../models/RolePermission');
const { updateRole } = require('../controllers/roleController');

async function testRoleUpdateController() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to Atlas');

  const receptionistRole = await Role.findOne({ name: 'Receptionist' });
  console.log('Target Role:', receptionistRole.name, receptionistRole._id);

  // Mock req, res
  const req = {
    params: { id: receptionistRole._id },
    body: {
      permissions: ['DASHBOARD_VIEW', 'MEMBER_VIEW', 'ATTENDANCE_VIEW']
    },
    user: { gym: null }
  };

  let resData = null;
  let resStatus = 200;

  const res = {
    status: (code) => {
      resStatus = code;
      return res;
    },
    json: (data) => {
      resData = data;
      return res;
    }
  };

  await updateRole(req, res);

  console.log('UPDATE ROLE STATUS:', resStatus);
  console.log('UPDATE ROLE RESPONSE:', resData);

  await mongoose.disconnect();
}

testRoleUpdateController().catch(console.error);
