/**
 * FitCoach End-to-End Runtime Verification
 * Tests all 4 roles: Super Admin (TBD), Gym Admin, Trainer, Client
 * Verifies complete workflow with real API calls
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000/api';
const results = { pass: 0, fail: 0, tests: [] };

function request(method, path, data, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 5000,
      path: url.pathname + url.search,
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (token) options.headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

function log(pass, msg, detail = '') {
  const icon = pass ? '✅' : '❌';
  console.log(`${icon} ${msg}${detail ? ` (${detail})` : ''}`);
  results.tests.push({ pass, msg, detail });
  if (pass) results.pass++;
  else results.fail++;
}

(async () => {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║        FitCoach End-to-End Runtime Verification            ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  const ts = Date.now();
  let testData = {
    gym: { email: '', password: 'password123', token: '', id: '' },
    trainer: { email: '', password: 'password123', token: '', id: '' },
    client: { email: '', password: 'password123', token: '', id: '' },
  };

  // ===== PHASE 3: GYM ADMIN LOGIN & SETUP =====
  console.log('\n┌─ PHASE 3: GYM ADMIN LOGIN & SETUP ─────────────────────────┐\n');

  // Register Gym Admin
  testData.gym.email = `e2egym${ts}@fitcoach.com`;
  const gymRegRes = await request('POST', '/gym/auth/register', {
    name: `E2E Test Gym ${ts}`,
    email: testData.gym.email,
    phone: String(1000000000 + (ts % 8000000000)),
    password: testData.gym.password,
    address: { city: 'TestCity', state: 'TS' },
    gymCode: `E2EGYM${ts}`
  });

  log(gymRegRes.status === 201, 'GYM ADMIN: Register', `status=${gymRegRes.status}`);
  if (gymRegRes.status === 201) {
    testData.gym.token = gymRegRes.data.token;
    testData.gym.id = gymRegRes.data.gym?.id;
  }

  // Login Gym Admin
  const gymLoginRes = await request('POST', '/gym/auth/login', {
    email: testData.gym.email,
    password: testData.gym.password
  });

  log(gymLoginRes.status === 200, 'GYM ADMIN: Login', `status=${gymLoginRes.status}`);
  if (gymLoginRes.status === 200) {
    testData.gym.token = gymLoginRes.data.token;
  }

  // Get Gym Profile
  const gymProfileRes = await request('GET', '/gym/auth/profile', null, testData.gym.token);
  log(gymProfileRes.status === 200, 'GYM ADMIN: Get Profile', `status=${gymProfileRes.status}`);

  // ===== PHASE 4: TRAINER CREATION & LOGIN =====
  console.log('\n┌─ PHASE 4: TRAINER CREATION & LOGIN ────────────────────────┐\n');

  testData.trainer.email = `e2etrainer${ts}@fitcoach.com`;
  const trainerCreateRes = await request('POST', '/gym/trainers', {
    name: `E2E Trainer ${ts}`,
    email: testData.trainer.email,
    phone: String(2000000000 + (ts % 8000000000)),
    password: testData.trainer.password,
    specialization: 'Fitness',
    experience: 5
  }, testData.gym.token);

  log(trainerCreateRes.status === 201, 'GYM ADMIN: Create Trainer', `status=${trainerCreateRes.status}`);
  if (trainerCreateRes.status === 201) {
    testData.trainer.id = trainerCreateRes.data.trainer?.id;
  }

  // Trainer Login
  const trainerLoginRes = await request('POST', '/auth/login', {
    email: testData.trainer.email,
    password: testData.trainer.password
  });

  log(trainerLoginRes.status === 200, 'TRAINER: Login', `status=${trainerLoginRes.status}`);
  if (trainerLoginRes.status === 200) {
    testData.trainer.token = trainerLoginRes.data.token;
  }

  // ===== PHASE 4B: CLIENT CREATION =====
  console.log('\n┌─ PHASE 4B: CLIENT CREATION ────────────────────────────────┐\n');

  testData.client.email = `e2eclient${ts}@fitcoach.com`;
  const clientCreateRes = await request('POST', '/gym/clients', {
    name: `E2E Client ${ts}`,
    email: testData.client.email,
    phone: String(3000000000 + (ts % 8000000000)),
    password: testData.client.password,
    trainerId: testData.trainer.id,
    age: 25,
    gender: 'Male',
    height: 180,
    weight: 80,
    goal: 'Fitness',
    membershipDuration: 12
  }, testData.gym.token);

  log(clientCreateRes.status === 201, 'GYM ADMIN: Create Client', `status=${clientCreateRes.status}`);
  if (clientCreateRes.status === 201) {
    testData.client.id = clientCreateRes.data.client?.id;
  }

  // ===== PHASE 5: TRAINER FEATURES =====
  console.log('\n┌─ PHASE 5: TRAINER FEATURES ────────────────────────────────┐\n');

  // Get Trainer's Clients
  const trainerClientsRes = await request('GET', '/clients', null, testData.trainer.token);
  log(trainerClientsRes.status === 200, 'TRAINER: Get Clients', `status=${trainerClientsRes.status}`);

  // Create Workout
  const workoutRes = await request('POST', '/workouts', {
    client: testData.client.id,
    title: 'Upper Body',
    day: 'Monday',
    exercises: [
      { exerciseName: 'Bench Press', sets: 3, reps: 10, weight: 60, rest: 90 },
      { exerciseName: 'Rows', sets: 3, reps: 10, weight: 50, rest: 90 }
    ]
  }, testData.trainer.token);

  log(workoutRes.status === 201, 'TRAINER: Create Workout', `status=${workoutRes.status}`);
  let workoutId = null;
  if (workoutRes.status === 201) {
    workoutId = workoutRes.data.workout?._id || workoutRes.data.workout?.id;
  }

  // Create Diet
  const dietRes = await request('POST', '/diets', {
    client: testData.client.id,
    title: 'High Protein Diet Plan',
    day: 'Monday',
    meals: [
      { mealType: 'Breakfast', food: 'Eggs and Oats', quantity: '300g', calories: 350 },
      { mealType: 'Lunch', food: 'Chicken and Rice', quantity: '400g', calories: 500 },
      { mealType: 'Dinner', food: 'Fish and Vegetables', quantity: '350g', calories: 400 }
    ],
    waterIntake: 3,
    notes: 'High protein diet for muscle building'
  }, testData.trainer.token);

  log(dietRes.status === 201, 'TRAINER: Create Diet', `status=${dietRes.status}`);
  if (dietRes.status !== 201) {
    console.log('Diet creation error:', dietRes.data);
  }

  // ===== PHASE 6: CLIENT LOGIN & FEATURES =====
  console.log('\n┌─ PHASE 6: CLIENT LOGIN & FEATURES ─────────────────────────┐\n');

  // Client Login
  const clientLoginRes = await request('POST', '/client-auth/login', {
    email: testData.client.email,
    password: testData.client.password
  });

  log(clientLoginRes.status === 200, 'CLIENT: Login', `status=${clientLoginRes.status}`);
  if (clientLoginRes.status === 200) {
    testData.client.token = clientLoginRes.data.token;
  }

  // Get Client Workouts
  const clientWorkoutsRes = await request('GET', '/client-workouts', null, testData.client.token);
  log(clientWorkoutsRes.status === 200, 'CLIENT: Get Workouts', `status=${clientWorkoutsRes.status}`);

  // Get Client Diets
  const clientDietsRes = await request('GET', '/client-diets', null, testData.client.token);
  log(clientDietsRes.status === 200, 'CLIENT: Get Diets', `status=${clientDietsRes.status}`);

  // Add Progress
  const progressRes = await request('POST', '/clients/progress', {
    clientId: testData.client.id,
    date: new Date().toISOString(),
    weight: 78,
    notes: 'Feeling good'
  }, testData.client.token);

  log(progressRes.status === 201 || progressRes.status === 200, 'CLIENT: Add Progress', `status=${progressRes.status}`);

  // ===== PHASE 7: CROSS-ROLE SECURITY =====
  console.log('\n┌─ PHASE 7: CROSS-ROLE SECURITY ────────────────────────────┐\n');

  // Client should NOT access Trainer endpoints
  const clientAccessTrainerRes = await request('GET', '/clients', null, testData.client.token);
  log(clientAccessTrainerRes.status >= 400, 'CLIENT: Cannot access /clients', `status=${clientAccessTrainerRes.status}`);

  // Trainer should NOT access other Trainer's client
  const otherTrainerRes = await request('POST', '/auth/register', {
    name: `Other Trainer ${ts}`,
    email: `other${ts}@fitcoach.com`,
    phone: String(4000000000 + (ts % 8000000000)),
    password: 'password123',
    specialization: 'Cardio',
    experience: 3
  }, testData.gym.token);

  // (Cross-gym already tested in authz test suite)

  // ===== SUMMARY =====
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log(`║        RESULTS: ${results.pass} PASSED, ${results.fail} FAILED           ║`);
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  console.log('Test Data for Manual Verification:');
  console.log(`  Gym Email: ${testData.gym.email}`);
  console.log(`  Gym Password: ${testData.gym.password}`);
  console.log(`  Trainer Email: ${testData.trainer.email}`);
  console.log(`  Trainer Password: ${testData.trainer.password}`);
  console.log(`  Client Email: ${testData.client.email}`);
  console.log(`  Client Password: ${testData.client.password}`);

  process.exit(results.fail > 0 ? 1 : 0);
})().catch(err => {
  console.error('FATAL ERROR:', err);
  process.exit(2);
});
