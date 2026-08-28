require('dotenv').config();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

async function testEndpoints() {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: 'pramod@gmail.com' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'fitcoach_secret_key', { expiresIn: '1h' });

  const endpoints = [
    '/api/dashboard',
    '/api/members',
    '/api/inventory',
    '/api/attendance',
    '/api/payments',
    '/api/workouts',
    '/api/diets',
    '/api/foods',
    '/api/branches',
    '/api/reports'
  ];

  console.log('--- TESTING ALL GYMADMIN ENDPOINTS ---');
  for (const ep of endpoints) {
    try {
      const res = await fetch('http://localhost:5000' + ep, {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      console.log(`${ep} -> HTTP ${res.status}: success=${data.success}`);
    } catch (e) {
      console.log(`${ep} -> ERROR: ${e.message}`);
    }
  }

  await mongoose.disconnect();
}
testEndpoints().catch(console.error);
