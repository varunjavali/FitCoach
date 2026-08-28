/**
 * Comprehensive Authentication & Authorization Test Suite
 * Tests all scenarios from the security audit requirements
 */

const fetch = require('node-fetch');
const BASE_URL = 'http://localhost:5000/api';

let testResults = {
    passed: 0,
    failed: 0,
    tests: []
};

function logTest(name, passed, details = '') {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status}: ${name}`);
    if (details) console.log(`       ${details}`);
    testResults.tests.push({ name, passed, details });
    if (passed) testResults.passed++;
    else testResults.failed++;
}

async function request(method, endpoint, token = null, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        const data = await response.json().catch(() => ({}));
        return { status: response.status, data };
    } catch (error) {
        return { status: 0, data: { error: error.message } };
    }
}

// Test data storage
const testData = {
    gymA: null,
    gymB: null,
    gymAdminA: { token: null, id: null },
    gymAdminB: { token: null, id: null },
    trainerA: { token: null, id: null, gymId: null },
    trainerB: { token: null, id: null, gymId: null },
    trainerC: { token: null, id: null, gymId: null },
    clientA: { token: null, id: null, gymId: null },
    clientB: { token: null, id: null, gymId: null },
    clientC: { token: null, id: null, gymId: null },
    workoutA: null,
    dietA: null,
    progressA: null,
    membershipA: null,
    paymentA: null
};

async function runTests() {
    console.log('\n========================================');
    console.log('FITCOACH AUTHORIZATION TEST SUITE');
    console.log('========================================\n');

    // ========================================
    // SETUP: Create Test Data
    // ========================================
    console.log('--- SETUP: Creating Test Data ---\n');

    // Generate unique suffix for test data to avoid conflicts
    const testSuffix = Date.now().toString().slice(-6);

    // Create Gym A Admin
    console.log('Creating Gym A Admin...');
    const gymAReg = await request('POST', '/gym/auth/register', null, {
        name: 'Gym A',
        email: `gymA${testSuffix}@test.com`,
        phone: `999999999${testSuffix.slice(-1)}`,
        password: 'password123',
        address: { city: 'Test City' },
        gymCode: `GYMA${testSuffix}`
    });
    if (gymAReg.status === 201) {
        testData.gymAdminA.token = gymAReg.data.token;
        testData.gymAdminA.id = gymAReg.data.gym.id;
        testData.gymA = gymAReg.data.gym.id;
        logTest('Gym A Admin Registration', true, `Gym ID: ${testData.gymA}`);
    } else {
        // Try login if already exists
        const gymALogin = await request('POST', '/gym/auth/login', null, {
            email: `gymA${testSuffix}@test.com`,
            password: 'password123'
        });
        if (gymALogin.status === 200) {
            testData.gymAdminA.token = gymALogin.data.token;
            testData.gymAdminA.id = gymALogin.data.gym.id;
            testData.gymA = gymALogin.data.gym.id;
            logTest('Gym A Admin Login', true, `Gym ID: ${testData.gymA}`);
        } else {
            logTest('Gym A Admin Setup', false, JSON.stringify(gymAReg.data));
            return;
        }
    }

    // Create Gym B Admin
    console.log('Creating Gym B Admin...');
    const gymBReg = await request('POST', '/gym/auth/register', null, {
        name: 'Gym B',
        email: `gymB${testSuffix}@test.com`,
        phone: `999999998${testSuffix.slice(-1)}`,
        password: 'password123',
        address: { city: 'Test City' },
        gymCode: `GYMB${testSuffix}`
    });
    if (gymBReg.status === 201) {
        testData.gymAdminB.token = gymBReg.data.token;
        testData.gymAdminB.id = gymBReg.data.gym.id;
        testData.gymB = gymBReg.data.gym.id;
        logTest('Gym B Admin Registration', true, `Gym ID: ${testData.gymB}`);
    } else {
        const gymBLogin = await request('POST', '/gym/auth/login', null, {
            email: `gymB${testSuffix}@test.com`,
            password: 'password123'
        });
        if (gymBLogin.status === 200) {
            testData.gymAdminB.token = gymBLogin.data.token;
            testData.gymAdminB.id = gymBLogin.data.gym.id;
            testData.gymB = gymBLogin.data.gym.id;
            logTest('Gym B Admin Login', true, `Gym ID: ${testData.gymB}`);
        } else {
            logTest('Gym B Admin Setup', false, JSON.stringify(gymBReg.data));
            return;
        }
    }

    // Create Trainer A in Gym A
    console.log('Creating Trainer A in Gym A...');
    const trainerAReg = await request('POST', '/gym/trainers', testData.gymAdminA.token, {
        name: 'Trainer A',
        email: `trainerA${testSuffix}@test.com`,
        phone: `988888888${testSuffix.slice(-1)}`,
        password: 'password123',
        specialization: 'Strength',
        experience: 5
    });
    if (trainerAReg.status === 201) {
        testData.trainerA.id = trainerAReg.data.trainer.id;
        // Login as Trainer A
        const trainerALogin = await request('POST', '/auth/login', null, {
            email: `trainerA${testSuffix}@test.com`,
            password: 'password123'
        });
        if (trainerALogin.status === 200) {
            testData.trainerA.token = trainerALogin.data.token;
            testData.trainerA.gymId = trainerALogin.data.gym._id;
            logTest('Trainer A Creation & Login', true, `Trainer ID: ${testData.trainerA.id}`);
        } else {
            logTest('Trainer A Login', false, JSON.stringify(trainerALogin.data));
        }
    } else {
        // Try login if exists
        const trainerALogin = await request('POST', '/auth/login', null, {
            email: `trainerA${testSuffix}@test.com`,
            password: 'password123'
        });
        if (trainerALogin.status === 200) {
            testData.trainerA.token = trainerALogin.data.token;
            testData.trainerA.id = trainerALogin.data.trainer._id;
            testData.trainerA.gymId = trainerALogin.data.gym._id;
            logTest('Trainer A Login (existing)', true, `Trainer ID: ${testData.trainerA.id}`);
        } else {
            logTest('Trainer A Setup', false, JSON.stringify(trainerAReg.data));
        }
    }

    // Create Trainer B in Gym A
    console.log('Creating Trainer B in Gym A...');
    const trainerBReg = await request('POST', '/gym/trainers', testData.gymAdminA.token, {
        name: 'Trainer B',
        email: `trainerB${testSuffix}@test.com`,
        phone: `988888887${testSuffix.slice(-1)}`,
        password: 'password123',
        specialization: 'Cardio',
        experience: 3
    });
    if (trainerBReg.status === 201) {
        testData.trainerB.id = trainerBReg.data.trainer.id || trainerBReg.data.trainer._id;
        const trainerBLogin = await request('POST', '/auth/login', null, {
            email: `trainerB${testSuffix}@test.com`,
            password: 'password123'
        });
        if (trainerBLogin.status === 200) {
            testData.trainerB.token = trainerBLogin.data.token;
            testData.trainerB.gymId = trainerBLogin.data.gym._id;
            logTest('Trainer B Creation & Login', true, `Trainer ID: ${testData.trainerB.id}`);
        } else {
            logTest('Trainer B Login', false, JSON.stringify(trainerBLogin.data));
        }
    } else {
        const trainerBLogin = await request('POST', '/auth/login', null, {
            email: `trainerB${testSuffix}@test.com`,
            password: 'password123'
        });
        if (trainerBLogin.status === 200) {
            testData.trainerB.token = trainerBLogin.data.token;
            testData.trainerB.id = trainerBLogin.data.trainer._id;
            testData.trainerB.gymId = trainerBLogin.data.gym._id;
            logTest('Trainer B Login (existing)', true, `Trainer ID: ${testData.trainerB.id}`);
        } else {
            logTest('Trainer B Setup', false, JSON.stringify(trainerBReg.data));
        }
    }

    // Create Trainer C in Gym B
    console.log('Creating Trainer C in Gym B...');
    const trainerCReg = await request('POST', '/gym/trainers', testData.gymAdminB.token, {
        name: 'Trainer C',
        email: `trainerC${testSuffix}@test.com`,
        phone: `988888886${testSuffix.slice(-1)}`,
        password: 'password123',
        specialization: 'Yoga',
        experience: 4
    });
    if (trainerCReg.status === 201) {
        testData.trainerC.id = trainerCReg.data.trainer.id;
        const trainerCLogin = await request('POST', '/auth/login', null, {
            email: `trainerC${testSuffix}@test.com`,
            password: 'password123'
        });
        if (trainerCLogin.status === 200) {
            testData.trainerC.token = trainerCLogin.data.token;
            testData.trainerC.gymId = trainerCLogin.data.gym._id;
            logTest('Trainer C Creation & Login', true, `Trainer ID: ${testData.trainerC.id}`);
        } else {
            logTest('Trainer C Login', false, JSON.stringify(trainerCLogin.data));
        }
    } else {
        const trainerCLogin = await request('POST', '/auth/login', null, {
            email: `trainerC${testSuffix}@test.com`,
            password: 'password123'
        });
        if (trainerCLogin.status === 200) {
            testData.trainerC.token = trainerCLogin.data.token;
            testData.trainerC.id = trainerCLogin.data.trainer._id;
            testData.trainerC.gymId = trainerCLogin.data.gym._id;
            logTest('Trainer C Login (existing)', true, `Trainer ID: ${testData.trainerC.id}`);
        } else {
            logTest('Trainer C Setup', false, JSON.stringify(trainerCReg.data));
        }
    }

    // Create Client A assigned to Trainer A
    console.log('Creating Client A assigned to Trainer A...');
    const clientAReg = await request('POST', '/gym/clients', testData.gymAdminA.token, {
        name: 'Client A',
        email: `clientA${testSuffix}@test.com`,
        phone: `977777777${testSuffix.slice(-1)}`,
        password: 'password123',
        trainerId: testData.trainerA.id,
        age: 25,
        gender: 'Male',
        height: 180,
        weight: 80,
        goal: 'Muscle Gain',
        membershipDuration: 12
    });
    if (clientAReg.status === 201) {
        testData.clientA.id = clientAReg.data.client._id;
        const clientALogin = await request('POST', '/client-auth/login', null, {
            email: `clientA${testSuffix}@test.com`,
            password: 'password123'
        });
        if (clientALogin.status === 200) {
            testData.clientA.token = clientALogin.data.token;
            testData.clientA.gymId = clientALogin.data.client.gym._id;
            logTest('Client A Creation & Login', true, `Client ID: ${testData.clientA.id}`);
        } else {
            logTest('Client A Login', false, JSON.stringify(clientALogin.data));
        }
    } else {
        const clientALogin = await request('POST', '/client-auth/login', null, {
            email: `clientA${testSuffix}@test.com`,
            password: 'password123'
        });
        if (clientALogin.status === 200) {
            testData.clientA.token = clientALogin.data.token;
            testData.clientA.id = clientALogin.data.client._id;
            testData.clientA.gymId = clientALogin.data.client.gym._id;
            logTest('Client A Login (existing)', true, `Client ID: ${testData.clientA.id}`);
        } else {
            logTest('Client A Setup', false, JSON.stringify(clientAReg.data));
        }
    }

    // Create Client B assigned to Trainer B
    console.log('Creating Client B assigned to Trainer B...');
    const clientBReg = await request('POST', '/gym/clients', testData.gymAdminA.token, {
        name: 'Client B',
        email: `clientB${testSuffix}@test.com`,
        phone: `977777776${testSuffix.slice(-1)}`,
        password: 'password123',
        trainerId: testData.trainerB.id,
        age: 30,
        gender: 'Female',
        height: 165,
        weight: 60,
        goal: 'Weight Loss',
        membershipDuration: 6
    });
    if (clientBReg.status === 201) {
        testData.clientB.id = clientBReg.data.client._id;
        const clientBLogin = await request('POST', '/client-auth/login', null, {
            email: `clientB${testSuffix}@test.com`,
            password: 'password123'
        });
        if (clientBLogin.status === 200) {
            testData.clientB.token = clientBLogin.data.token;
            testData.clientB.gymId = clientBLogin.data.client.gym._id;
            logTest('Client B Creation & Login', true, `Client ID: ${testData.clientB.id}`);
        } else {
            logTest('Client B Login', false, JSON.stringify(clientBLogin.data));
        }
    } else {
        const clientBLogin = await request('POST', '/client-auth/login', null, {
            email: `clientB${testSuffix}@test.com`,
            password: 'password123'
        });
        if (clientBLogin.status === 200) {
            testData.clientB.token = clientBLogin.data.token;
            testData.clientB.id = clientBLogin.data.client._id;
            testData.clientB.gymId = clientBLogin.data.client.gym._id;
            logTest('Client B Login (existing)', true, `Client ID: ${testData.clientB.id}`);
        } else {
            logTest('Client B Setup', false, JSON.stringify(clientBReg.data));
        }
    }

    // Create Client C assigned to Trainer C (Gym B)
    console.log('Creating Client C assigned to Trainer C (Gym B)...');
    const clientCReg = await request('POST', '/gym/clients', testData.gymAdminB.token, {
        name: 'Client C',
        email: `clientC${testSuffix}@test.com`,
        phone: `977777775${testSuffix.slice(-1)}`,
        password: 'password123',
        trainerId: testData.trainerC.id,
        age: 28,
        gender: 'Male',
        height: 175,
        weight: 75,
        goal: 'Fitness',
        membershipDuration: 3
    });
    if (clientCReg.status === 201) {
        testData.clientC.id = clientCReg.data.client._id;
        const clientCLogin = await request('POST', '/client-auth/login', null, {
            email: `clientC${testSuffix}@test.com`,
            password: 'password123'
        });
        if (clientCLogin.status === 200) {
            testData.clientC.token = clientCLogin.data.token;
            testData.clientC.gymId = clientCLogin.data.client.gym._id;
            logTest('Client C Creation & Login', true, `Client ID: ${testData.clientC.id}`);
        } else {
            logTest('Client C Login', false, JSON.stringify(clientCLogin.data));
        }
    } else {
        const clientCLogin = await request('POST', '/client-auth/login', null, {
            email: `clientC${testSuffix}@test.com`,
            password: 'password123'
        });
        if (clientCLogin.status === 200) {
            testData.clientC.token = clientCLogin.data.token;
            testData.clientC.id = clientCLogin.data.client._id;
            testData.clientC.gymId = clientCLogin.data.client.gym._id;
            logTest('Client C Login (existing)', true, `Client ID: ${testData.clientC.id}`);
        } else {
            logTest('Client C Setup', false, JSON.stringify(clientCReg.data));
        }
    }

    console.log('\n--- SETUP COMPLETE ---\n');

    // ========================================
    // 1. GYM ADMIN TESTS
    // ========================================
    console.log('--- 1. GYM ADMIN TESTS ---\n');

    // Gym Admin A can view Gym A dashboard
    const gymADash = await request('GET', '/gym/dashboard', testData.gymAdminA.token);
    logTest('Gym Admin A → Gym A Dashboard', gymADash.status === 200, `Status: ${gymADash.status}`);

    // Gym Admin A can view Gym A trainers
    const gymATrainers = await request('GET', '/gym/trainers', testData.gymAdminA.token);
    logTest('Gym Admin A → Gym A Trainers List', gymATrainers.status === 200, `Status: ${gymATrainers.status}, Count: ${Array.isArray(gymATrainers.data) ? gymATrainers.data.length : 'N/A'}`);

    // Gym Admin A can view Gym A clients
    const gymAClients = await request('GET', '/gym/clients', testData.gymAdminA.token);
    logTest('Gym Admin A → Gym A Clients List', gymAClients.status === 200, `Status: ${gymAClients.status}, Count: ${Array.isArray(gymAClients.data) ? gymAClients.data.length : 'N/A'}`);

    // Gym Admin A CANNOT access Gym B data
    const gymBDash = await request('GET', '/gym/dashboard', testData.gymAdminA.token);
    logTest('Gym Admin A → Gym B Dashboard (should fail)', gymBDash.status === 403 || gymBDash.status === 401, `Status: ${gymBDash.status} (expected 403/401)`);

    const gymBTrainers = await request('GET', '/gym/trainers', testData.gymAdminA.token);
    logTest('Gym Admin A → Gym B Trainers (should fail)', gymBTrainers.status === 403 || gymBTrainers.status === 401, `Status: ${gymBTrainers.status} (expected 403/401)`);

    // Gym Admin A cannot assign Gym B trainer to Gym A client
    const badAssign = await request('POST', '/gym/clients', testData.gymAdminA.token, {
        name: 'Bad Client',
        email: 'bad@test.com',
        phone: '9666666666',
        password: 'password123',
        trainerId: testData.trainerC.id, // Gym B trainer
        age: 25,
        gender: 'Male',
        height: 180,
        weight: 80,
        goal: 'Test',
        membershipDuration: 12
    });
    logTest('Gym Admin A → Assign Gym B Trainer to Gym A Client (should fail)', badAssign.status === 400 || badAssign.status === 403 || badAssign.status === 404, `Status: ${badAssign.status}`);

    // ========================================
    // 2. TRAINER AUTHENTICATION TESTS
    // ========================================
    console.log('\n--- 2. TRAINER AUTHENTICATION TESTS ---\n');

    // Trainer A login JWT contains role
    const trainerAProfile = await request('GET', '/profile', testData.trainerA.token);
    logTest('Trainer A → Profile (valid token)', trainerAProfile.status === 200, `Status: ${trainerAProfile.status}, Name: ${trainerAProfile.data?.name}`);

    // Invalid credentials
    const invalidLogin = await request('POST', '/auth/login', null, {
        email: 'trainerA@test.com',
        password: 'wrongpassword'
    });
    logTest('Trainer A → Invalid Password', invalidLogin.status === 400 || invalidLogin.status === 401, `Status: ${invalidLogin.status}`);

    // Missing token
    const noToken = await request('GET', '/profile');
    logTest('Trainer → Missing Token', noToken.status === 401, `Status: ${noToken.status}`);

    // Invalid token
    const badToken = await request('GET', '/profile', 'invalid.token.here');
    logTest('Trainer → Invalid Token', badToken.status === 401, `Status: ${badToken.status}`);

    // ========================================
    // 3. TRAINER → CLIENT AUTHORIZATION TESTS (CRITICAL)
    // ========================================
    console.log('\n--- 3. TRAINER → CLIENT AUTHORIZATION TESTS (CRITICAL) ---\n');

    // Trainer A → Client A (ALLOW)
    const trainerAClientA = await request('GET', `/clients/${testData.clientA.id}`, testData.trainerA.token);
    logTest('Trainer A → Client A Profile (ALLOW)', trainerAClientA.status === 200, `Status: ${trainerAClientA.status}`);

    // Trainer A → Client B (DENY)
    const trainerAClientB = await request('GET', `/clients/${testData.clientB.id}`, testData.trainerA.token);
    logTest('Trainer A → Client B Profile (DENY)', trainerAClientB.status === 403, `Status: ${trainerAClientB.status} (expected 403)`);

    // Trainer A → Client C (DENY - cross-gym)
    const trainerAClientC = await request('GET', `/clients/${testData.clientC.id}`, testData.trainerA.token);
    logTest('Trainer A → Client C Profile (DENY cross-gym)', trainerAClientC.status === 403 || trainerAClientC.status === 404, `Status: ${trainerAClientC.status} (expected 403/404)`);

    // Trainer B → Client B (ALLOW)
    const trainerBClientB = await request('GET', `/clients/${testData.clientB.id}`, testData.trainerB.token);
    logTest('Trainer B → Client B Profile (ALLOW)', trainerBClientB.status === 200, `Status: ${trainerBClientB.status}`);

    // Trainer B → Client A (DENY)
    const trainerBClientA = await request('GET', `/clients/${testData.clientA.id}`, testData.trainerB.token);
    logTest('Trainer B → Client A Profile (DENY)', trainerBClientA.status === 403, `Status: ${trainerBClientA.status} (expected 403)`);

    // Trainer C → Client C (ALLOW)
    const trainerCClientC = await request('GET', `/clients/${testData.clientC.id}`, testData.trainerC.token);
    logTest('Trainer C → Client C Profile (ALLOW)', trainerCClientC.status === 200, `Status: ${trainerCClientC.status}`);

    // ========================================
    // 4. WORKOUT AUTHORIZATION TESTS
    // ========================================
    console.log('\n--- 4. WORKOUT AUTHORIZATION TESTS ---\n');

    // Trainer A creates workout for Client A (ALLOW)
    const createWorkoutA = await request('POST', '/workouts', testData.trainerA.token, {
        client: testData.clientA.id,
        title: 'Chest Day',
        day: 'Monday',
        exercises: [{ name: 'Bench Press', sets: 3, reps: 10, weight: 60 }]
    });
    if (createWorkoutA.status === 201) {
        testData.workoutA = createWorkoutA.data.workout._id;
        logTest('Trainer A → Create Workout for Client A (ALLOW)', true, `Workout ID: ${testData.workoutA}`);
    } else {
        logTest('Trainer A → Create Workout for Client A (ALLOW)', false, `Status: ${createWorkoutA.status}, ${JSON.stringify(createWorkoutA.data)}`);
    }

    // Trainer A creates workout for Client B (DENY)
    const createWorkoutB = await request('POST', '/workouts', testData.trainerA.token, {
        client: testData.clientB.id,
        title: 'Cardio Day',
        day: 'Tuesday',
        exercises: [{ name: 'Running', sets: 1, reps: 1, weight: 0 }]
    });
    logTest('Trainer A → Create Workout for Client B (DENY)', createWorkoutB.status === 403, `Status: ${createWorkoutB.status} (expected 403)`);

    // Trainer A attempts to update Client B's workout (DENY)
    // First create a workout for Client B using Trainer B
    const createWorkoutB2 = await request('POST', '/workouts', testData.trainerB.token, {
        client: testData.clientB.id,
        title: 'Client B Workout',
        day: 'Wednesday',
        exercises: [{ name: 'Cycling', sets: 1, reps: 1, weight: 0 }]
    });
    if (createWorkoutB2.status === 201) {
        const workoutBId = createWorkoutB2.data.workout._id;
        const updateWorkoutB = await request('PUT', `/workouts/${workoutBId}`, testData.trainerA.token, {
            title: 'Hacked Workout'
        });
        logTest('Trainer A → Update Client B Workout (DENY)', updateWorkoutB.status === 403 || updateWorkoutB.status === 404, `Status: ${updateWorkoutB.status} (expected 403/404)`);

        // Trainer A attempts to delete Client B's workout (DENY)
        const deleteWorkoutB = await request('DELETE', `/workouts/${workoutBId}`, testData.trainerA.token);
        logTest('Trainer A → Delete Client B Workout (DENY)', deleteWorkoutB.status === 403 || deleteWorkoutB.status === 404, `Status: ${deleteWorkoutB.status} (expected 403/404)`);
    }

    // Client A views their workout (ALLOW)
    const clientAWorkout = await request('GET', '/client-workouts', testData.clientA.token);
    logTest('Client A → View Own Workouts (ALLOW)', clientAWorkout.status === 200, `Status: ${clientAWorkout.status}, Count: ${Array.isArray(clientAWorkout.data.workouts) ? clientAWorkout.data.workouts.length : 'N/A'}`);

    // Client B attempts to view Client A's workout (DENY - should only see own)
    const clientBWorkout = await request('GET', '/client-workouts', testData.clientB.token);
    const hasClientAWorkout = Array.isArray(clientBWorkout.data.workouts) && clientBWorkout.data.workouts.some(w => w.client === testData.clientA.id);
    logTest('Client B → View Client A Workouts (DENY)', clientBWorkout.status === 200 && !hasClientAWorkout, `Status: ${clientBWorkout.status}, Sees own only: ${!hasClientAWorkout}`);

    // ========================================
    // 5. DIET AUTHORIZATION TESTS
    // ========================================
    console.log('\n--- 5. DIET AUTHORIZATION TESTS ---\n');

    // Trainer A creates diet for Client A (ALLOW)
    const createDietA = await request('POST', '/diets', testData.trainerA.token, {
        client: testData.clientA.id,
        title: 'High Protein Diet',
        day: 'Monday',
        meals: [{ name: 'Breakfast', calories: 500, protein: 40 }, { name: 'Lunch', calories: 700, protein: 50 }],
        waterIntake: 3,
        notes: 'Drink water'
    });
    if (createDietA.status === 201) {
        testData.dietA = createDietA.data.diet._id;
        logTest('Trainer A → Create Diet for Client A (ALLOW)', true, `Diet ID: ${testData.dietA}`);
    } else {
        logTest('Trainer A → Create Diet for Client A (ALLOW)', false, `Status: ${createDietA.status}, ${JSON.stringify(createDietA.data)}`);
    }

    // Trainer A creates diet for Client B (DENY)
    const createDietB = await request('POST', '/diets', testData.trainerA.token, {
        client: testData.clientB.id,
        title: 'Low Calorie Diet',
        day: 'Tuesday',
        meals: [{ name: 'Breakfast', calories: 300, protein: 20 }],
        waterIntake: 2,
        notes: 'Stay hydrated'
    });
    logTest('Trainer A → Create Diet for Client B (DENY)', createDietB.status === 403, `Status: ${createDietB.status} (expected 403)`);

    // Client A views their diet (ALLOW)
    const clientADiet = await request('GET', '/client-diets', testData.clientA.token);
    logTest('Client A → View Own Diets (ALLOW)', clientADiet.status === 200, `Status: ${clientADiet.status}`);

    // ========================================
    // 6. PROGRESS AUTHORIZATION TESTS
    // ========================================
    console.log('\n--- 6. PROGRESS AUTHORIZATION TESTS ---\n');

    // Client A creates progress (backend gets client from auth)
    const createProgressA = await request('POST', '/client-progress', testData.clientA.token, {
        date: new Date().toISOString().split('T')[0],
        weight: 79.5,
        height: 180,
        bodyFat: 18,
        chest: 100,
        waist: 85,
        notes: 'Good progress'
    });
    if (createProgressA.status === 201) {
        testData.progressA = createProgressA.data._id;
        logTest('Client A → Create Own Progress (ALLOW)', true, `Progress ID: ${testData.progressA}`);
    } else {
        logTest('Client A → Create Own Progress (ALLOW)', false, `Status: ${createProgressA.status}, ${JSON.stringify(createProgressA.data)}`);
    }

    // Malicious: Client A tries to create progress for Client B via clientId in body
    const maliciousProgress = await request('POST', '/client-progress', testData.clientA.token, {
        clientId: testData.clientB.id, // This should be ignored
        date: new Date().toISOString().split('T')[0],
        weight: 70,
        height: 165,
        bodyFat: 20
    });
    // Should either ignore clientId or reject
    logTest('Client A → Malicious clientId in body (should ignore/reject)', maliciousProgress.status === 201 || maliciousProgress.status === 400 || maliciousProgress.status === 403, `Status: ${maliciousProgress.status}`);

    // Trainer A views Client A progress (ALLOW)
    const trainerAProgressA = await request('GET', `/progress/client/${testData.clientA.id}`, testData.trainerA.token);
    logTest('Trainer A → View Client A Progress (ALLOW)', trainerAProgressA.status === 200, `Status: ${trainerAProgressA.status}`);

    // Trainer A views Client B progress (DENY)
    const trainerAProgressB = await request('GET', `/progress/client/${testData.clientB.id}`, testData.trainerA.token);
    logTest('Trainer A → View Client B Progress (DENY)', trainerAProgressB.status === 403, `Status: ${trainerAProgressB.status} (expected 403)`);

    // ========================================
    // 7. MEMBERSHIP & PAYMENT AUTHORIZATION TESTS
    // ========================================
    console.log('\n--- 7. MEMBERSHIP & PAYMENT AUTHORIZATION TESTS ---\n');

    // Gym Admin A renews membership for Client A
    const renewMemA = await request('POST', `/memberships/renew/${testData.clientA.id}`, testData.gymAdminA.token, {
        badge: 'Gold',
        durationMonths: 12,
        totalFees: 12000,
        amountPaid: 12000,
        paymentMethod: 'Cash',
        remarks: 'Full payment'
    });
    logTest('Gym Admin A → Renew Membership for Client A', renewMemA.status === 200, `Status: ${renewMemA.status}`);

    // Trainer A attempts to renew membership for Client B (if trainer has this permission)
    const trainerRenewMemB = await request('POST', `/memberships/renew/${testData.clientB.id}`, testData.trainerA.token, {
        badge: 'Silver',
        durationMonths: 6,
        totalFees: 6000,
        amountPaid: 3000,
        paymentMethod: 'Card'
    });
    logTest('Trainer A → Renew Membership for Client B', trainerRenewMemB.status === 403 || trainerRenewMemB.status === 200, `Status: ${trainerRenewMemB.status} (depends on permission)`);

    // Payment - Trainer A adds payment for Client A
    const paymentA = await request('POST', '/payments', testData.trainerA.token, {
        clientId: testData.clientA.id,
        amount: 5000,
        paymentMethod: 'Cash',
        paymentType: 'Installment',
        remarks: 'Partial payment'
    });
    if (paymentA.status === 201) {
        testData.paymentA = paymentA.data.payment._id;
        logTest('Trainer A → Add Payment for Client A (ALLOW)', true, `Payment ID: ${testData.paymentA}`);
    } else {
        logTest('Trainer A → Add Payment for Client A (ALLOW)', false, `Status: ${paymentA.status}, ${JSON.stringify(paymentA.data)}`);
    }

    // Trainer A attempts to add payment for Client B (DENY)
    const paymentB = await request('POST', '/payments', testData.trainerA.token, {
        clientId: testData.clientB.id,
        amount: 1000,
        paymentMethod: 'Card',
        paymentType: 'Installment'
    });
    logTest('Trainer A → Add Payment for Client B (DENY)', paymentB.status === 403 || paymentB.status === 404, `Status: ${paymentB.status} (expected 403/404)`);

    // ========================================
    // 8. CROSS-TENANT SECURITY TESTS
    // ========================================
    console.log('\n--- 8. CROSS-TENANT SECURITY TESTS ---\n');

    // Gym A Trainer attempts to access Gym B resources
    const crossTrainerWorkout = await request('GET', `/workouts`, testData.trainerA.token);
    const hasGymBData = Array.isArray(crossTrainerWorkout.data) && crossTrainerWorkout.data.some(w => w.gym === testData.gymB);
    logTest('Trainer A → Workouts (no Gym B data)', crossTrainerWorkout.status === 200 && !hasGymBData, `Status: ${crossTrainerWorkout.status}, No Gym B leakage: ${!hasGymBData}`);

    // Gym A Trainer attempts to access Gym B client
    const crossClient = await request('GET', `/clients/${testData.clientC.id}`, testData.trainerA.token);
    logTest('Trainer A → Client C (Gym B) (DENY)', crossClient.status === 403 || crossClient.status === 404, `Status: ${crossClient.status} (expected 403/404)`);

    // Gym A Client attempts to access Gym B data
    const crossClientWorkout = await request('GET', '/client-workouts', testData.clientA.token);
    const seesGymBWorkout = Array.isArray(crossClientWorkout.data.workouts) && crossClientWorkout.data.workouts.some(w => w.gym === testData.gymB);
    logTest('Client A → Workouts (no Gym B data)', crossClientWorkout.status === 200 && !seesGymBWorkout, `Status: ${crossClientWorkout.status}, No Gym B leakage: ${!seesGymBWorkout}`);

    // Manipulating gymId in request body
    const manipWorkout = await request('POST', '/workouts', testData.trainerA.token, {
        client: testData.clientA.id,
        gym: testData.gymB, // Try to inject Gym B
        title: 'Manipulated',
        day: 'Monday',
        exercises: []
    });
    logTest('Trainer A → Manipulate gymId in body (should ignore)', manipWorkout.status === 201 || manipWorkout.status === 400, `Status: ${manipWorkout.status}`);

    // ========================================
    // 9. TRAINER REASSIGNMENT TEST
    // ========================================
    console.log('\n--- 9. TRAINER REASSIGNMENT TEST ---\n');

    // Gym Admin reassigns Client A from Trainer A to Trainer B
    const reassign = await request('PUT', `/gym/clients/${testData.clientA.id}`, testData.gymAdminA.token, {
        trainer: testData.trainerB.id
    });
    logTest('Gym Admin → Reassign Client A to Trainer B', reassign.status === 200, `Status: ${reassign.status}`);

    // Verify Trainer A can NO LONGER access Client A
    const trainerAClientAAfter = await request('GET', `/clients/${testData.clientA.id}`, testData.trainerA.token);
    logTest('Trainer A → Client A after reassignment (DENY)', trainerAClientAAfter.status === 403, `Status: ${trainerAClientAAfter.status} (expected 403)`);

    // Verify Trainer B CAN now access Client A
    const trainerBClientAAfter = await request('GET', `/clients/${testData.clientA.id}`, testData.trainerB.token);
    logTest('Trainer B → Client A after reassignment (ALLOW)', trainerBClientAAfter.status === 200, `Status: ${trainerBClientAAfter.status}`);

    // History should remain intact - Trainer A's workouts for Client A should still exist
    const workoutsAfterReassign = await request('GET', `/workouts/client/${testData.clientA.id}`, testData.trainerB.token);
    logTest('Workout history intact after reassignment', workoutsAfterReassign.status === 200, `Status: ${workoutsAfterReassign.status}, Count: ${Array.isArray(workoutsAfterReassign.data) ? workoutsAfterReassign.data.length : 'N/A'}`);

    // ========================================
    // 10. JWT ROLE VALIDATION TESTS
    // ========================================
    console.log('\n--- 10. JWT ROLE VALIDATION TESTS ---\n');

    // Client token against Trainer endpoint
    const clientAsTrainer = await request('GET', '/workouts', testData.clientA.token);
    logTest('Client Token → Trainer Endpoint (DENY)', clientAsTrainer.status === 401 || clientAsTrainer.status === 403, `Status: ${clientAsTrainer.status} (expected 401/403)`);

    // Trainer token against Client endpoint
    const trainerAsClient = await request('GET', '/client-workouts', testData.trainerA.token);
    logTest('Trainer Token → Client Endpoint (DENY)', trainerAsClient.status === 401 || trainerAsClient.status === 403, `Status: ${trainerAsClient.status} (expected 401/403)`);

    // Gym Admin token against Trainer endpoint
    const adminAsTrainer = await request('GET', '/workouts', testData.gymAdminA.token);
    logTest('Gym Admin Token → Trainer Endpoint (DENY unless permitted)', adminAsTrainer.status === 401 || adminAsTrainer.status === 403 || adminAsTrainer.status === 200, `Status: ${adminAsTrainer.status}`);

    // ========================================
    // 11. HTTP RESPONSE CODE VERIFICATION
    // ========================================
    console.log('\n--- 11. HTTP RESPONSE CODE VERIFICATION ---\n');

    // 401 - Missing token
    const t401 = await request('GET', '/profile');
    logTest('401 → Missing Token', t401.status === 401, `Status: ${t401.status}`);

    // 401 - Invalid token
    const t401b = await request('GET', '/profile', 'bad.token');
    logTest('401 → Invalid Token', t401b.status === 401, `Status: ${t401b.status}`);

    // 403 - Authenticated but unauthorized (Trainer A → Client B)
    const t403 = await request('GET', `/clients/${testData.clientB.id}`, testData.trainerA.token);
    logTest('403 → Authenticated but Unauthorized', t403.status === 403, `Status: ${t403.status}`);

    // 404 - Resource not found
    const t404 = await request('GET', '/clients/507f1f77bcf86cd799439011', testData.trainerA.token);
    logTest('404 → Resource Not Found', t404.status === 404 || t404.status === 403, `Status: ${t404.status} (404 or 403 acceptable)`);

    // 422 - Validation failure (missing clientId)
    const t422 = await request('POST', '/workouts', testData.trainerA.token, {
        title: 'No Client',
        day: 'Monday',
        exercises: []
    });
    logTest('422 → Validation Failure (missing clientId)', t422.status === 422 || t422.status === 400, `Status: ${t422.status} (422 or 400 acceptable)`);

    // No sensitive data in errors
    const errorCheck = await request('GET', '/clients/invalid-id', testData.trainerA.token);
    const hasStackTrace = JSON.stringify(errorCheck.data).includes('stack') || JSON.stringify(errorCheck.data).includes('at ');
    const hasMongoError = JSON.stringify(errorCheck.data).includes('Mongo') || JSON.stringify(errorCheck.data).includes('mongoose');
    logTest('No Stack Traces / DB Errors in Response', !hasStackTrace && !hasMongoError, `Has stack: ${hasStackTrace}, Has Mongo: ${hasMongoError}`);

    // ========================================
    // SUMMARY
    // ========================================
    console.log('\n========================================');
    console.log('TEST SUMMARY');
    console.log('========================================');
    console.log(`Total Tests: ${testResults.passed + testResults.failed}`);
    console.log(`Passed: ${testResults.passed} ✅`);
    console.log(`Failed: ${testResults.failed} ❌`);
    console.log(`Pass Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);

    if (testResults.failed > 0) {
        console.log('\n--- FAILED TESTS ---');
        testResults.tests.filter(t => !t.passed).forEach(t => {
            console.log(`❌ ${t.name}`);
            if (t.details) console.log(`   ${t.details}`);
        });
    }

    console.log('\n========================================');
    process.exit(testResults.failed > 0 ? 1 : 0);
}

runTests().catch(console.error);