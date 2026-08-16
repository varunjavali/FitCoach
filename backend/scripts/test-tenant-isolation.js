// =====================================================
// TENANT ISOLATION VERIFICATION TEST
// =====================================================
// Proves:
//   1. Gym A cannot access Gym B members (path-param gymId)
//   2. Gym A cannot access Gym B branches (path-param gymId)
//   3. Gym A cannot access Gym B users/employees (path-param gymId)
//   4. Gym A cannot access Gym B members by branch (path-param branchId)
//   5. Gym A cannot access Gym B members by trainer (path-param trainerId)
//   6. Gym A cannot create a member in Gym B via body-supplied gym
//   7. Gym A cannot create a user in Gym B via body-supplied gym
//   8. Gym A cannot update a Gym B member via body-supplied gym
//   9. Gym A cannot manipulate Gym B records through URL parameters
// =====================================================

const BASE = "http://localhost:5000";

const results = [];
let passed = 0;
let failed = 0;

function record(name, ok, detail) {
    results.push({ name, ok, detail });
    if (ok) {
        passed++;
        console.log(`  ✅ ${name}`);
    } else {
        failed++;
        console.log(`  ❌ ${name} — ${detail}`);
    }
}

async function api(path, { method = "GET", token, body } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(BASE + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }
    return { status: res.status, data };
}

async function login(email, password) {
    const { status, data } = await api("/api/auth/login", {
        method: "POST",
        body: { email, password },
    });
    if (!data?.success) {
        console.error(`Login failed for ${email}:`, status, data?.message);
        return null;
    }
    return { token: data.token, user: data.user };
}

async function main() {
    console.log("=============================================");
    console.log("TENANT ISOLATION VERIFICATION TEST");
    console.log("=============================================");

    // -------------------------------------------------
    // 1. Login as two different Gym Admins
    // -------------------------------------------------
    console.log("\n[1] Authenticating as Gym Admin A and Gym Admin B...");
    const adminA = await login("manju@gmail.com", "Password@123");
    if (!adminA) return finish("Cannot authenticate Gym Admin A (manju@gmail.com).");
    const adminB = await login("limits@gmail.com", "Password@123");
    if (!adminB) return finish("Cannot authenticate Gym Admin B (limits@gmail.com).");

    const gymA = adminA.user.gym;
    const gymB = adminB.user.gym;
    const gymAId = gymA?._id;
    const gymBId = gymB?._id;

    console.log(`  Gym A (manju):     ${gymA?.gymName} (${gymAId})`);
    console.log(`  Gym B (limits):    ${gymB?.gymName} (${gymBId})`);

    if (!gymAId || !gymBId) {
        return finish("Gym IDs missing from login responses.");
    }

    if (gymAId === gymBId) {
        return finish("Both test accounts belong to the same gym. Cannot test isolation.");
    }
    record("Two distinct gym tenants exist", true, `${gymA?.gymName} vs ${gymB?.gymName}`);

    // -------------------------------------------------
    // Get Gym B's own resources for cross-access probes.
    // If Gym B has no branches/members, we create them using
    // Gym B's own admin token (legitimate tenant-internal data).
    // -------------------------------------------------
    console.log("\n[2] Discovering / creating Gym B test resources...");

    // Gym B users (employees/trainers)
    const usersB = await api("/api/users", { token: adminB.token });
    const trainerB = usersB.data?.data?.find((u) => u.designation === "Trainer") || usersB.data?.data?.[0];
    const trainerBId = trainerB?._id;
    record("Gym B has at least one user", !!trainerB, trainerBId || "none");

    // Gym B branch — create if missing (Gym B admin token, legitimate)
    let branchesB = await api("/api/branches", { token: adminB.token });
    let branchB = branchesB.data?.data?.[0];
    if (!branchB) {
        console.log("  Creating a branch in Gym B (via Gym B admin)...");
        const createBranchRes = await api("/api/branches", {
            method: "POST",
            token: adminB.token,
            body: {
                branchName: `Test Branch ${Date.now()}`,
                gym: gymBId,
                email: `branch${Date.now()}@gymb.com`,
                phone: `66${String(Math.floor(Math.random() * 9000000) + 1000000)}`,
                city: "Test City",
                state: "Karnataka",
                country: "India",
            },
        });
        branchB = createBranchRes.data?.data;
        console.log(`    Create branch -> status ${createBranchRes.status}`);
    }
    const branchBId = branchB?._id;
    record("Gym B has a branch", !!branchB, branchBId || "none");

    // Gym B member — create if missing (Gym B admin token, legitimate)
    let membersB = await api("/api/members", { token: adminB.token });
    let memberB = membersB.data?.data?.[0];
    if (!memberB) {
        console.log("  Creating a member in Gym B (via Gym B admin)...");
        const createMemberRes = await api("/api/members", {
            method: "POST",
            token: adminB.token,
            body: {
                firstName: "GymB",
                lastName: "Member",
                phone: `55${String(Math.floor(Math.random() * 9000000) + 1000000)}`,
                email: `gymbmember${Date.now()}@gymb.com`,
                password: "Member@123",
                gym: gymBId,
                branch: branchBId,
            },
        });
        memberB = createMemberRes.data?.data;
        console.log(`    Create member -> status ${createMemberRes.status}`);
        if (memberB) {
            // Refetch full list to include the newly created member
            membersB = await api("/api/members", { token: adminB.token });
            memberB = membersB.data?.data?.find((m) => String(m._id) === String(memberB._id)) || memberB;
        }
    }
    const memberBId = memberB?._id;
    record("Gym B has a member", !!memberB, memberBId || "none");

    console.log("\n[3] Cross-Gym isolation probes (using Gym A token against Gym B resources)...\n");

    // -------------------------------------------------
    // 3a. GET /api/members/gym/:gymBId  — must be blocked
    // -------------------------------------------------
    console.log("  --- Members by gym (path param) ---");
    const r1 = await api(`/api/members/gym/${gymBId}`, { token: adminA.token });
    const ok1 = r1.status === 403 || r1.status === 401 || r1.status === 404;
    record(`Gym A cannot list Gym B members via /members/gym/:gymBId (got ${r1.status})`, ok1, r1.data?.message || "");

    // Sanity: Gym A CAN list its own members via same endpoint
    const ownMembersByGym = await api(`/api/members/gym/${gymAId}`, { token: adminA.token });
    if (ownMembersByGym.status === 200) {
        record("Gym A CAN list own members via /members/gym/:gymAId (control)", true, `count=${ownMembersByGym.data?.count}`);
    } else {
        record("Gym A CAN list own members via /members/gym/:gymAId (control)", ownMembersByGym.status === 200, ownMembersByGym.data?.message);
    }

    // -------------------------------------------------
    // 3b. GET /api/branches/gym/:gymBId  — must be blocked
    // -------------------------------------------------
    console.log("  --- Branches by gym (path param) ---");
    const r2 = await api(`/api/branches/gym/${gymBId}`, { token: adminA.token });
    const ok2 = r2.status === 403 || r2.status === 401 || r2.status === 404;
    record(`Gym A cannot list Gym B branches via /branches/gym/:gymBId (got ${r2.status})`, ok2, r2.data?.message || "");

    // -------------------------------------------------
    // 3c. GET /api/users/gym/:gymBId  — must be blocked
    // -------------------------------------------------
    console.log("  --- Users by gym (path param) ---");
    const r3 = await api(`/api/users/gym/${gymBId}`, { token: adminA.token });
    const ok3 = r3.status === 403 || r3.status === 401 || r3.status === 404;
    record(`Gym A cannot list Gym B users via /users/gym/:gymBId (got ${r3.status})`, ok3, r3.data?.message || "");

    // Sanity: Gym A CAN list its own users
    const ownUsersByGym = await api(`/api/users/gym/${gymAId}`, { token: adminA.token });
    if (ownUsersByGym.status === 200) {
        record("Gym A CAN list own users via /users/gym/:gymAId (control)", true, `count=${ownUsersByGym.data?.count}`);
    } else {
        record("Gym A CAN list own users via /users/gym/:gymAId (control)", ownUsersByGym.status === 200, ownUsersByGym.data?.message);
    }

    // -------------------------------------------------
    // 3d. GET /api/members/branch/:branchBId  — must be blocked
    // -------------------------------------------------
    if (branchBId) {
        console.log("  --- Members by branch (path param) ---");
        const r4 = await api(`/api/members/branch/${branchBId}`, { token: adminA.token });
        // assertBranchScope returns 404 "Branch not found" (branch doesn't belong to Gym A) — this is the correct denial
        const ok4 = r4.status === 404 || r4.status === 403 || r4.status === 401;
        record(`Gym A cannot list Gym B members via /members/branch/:branchBId (got ${r4.status})`, ok4, r4.data?.message || "");
    } else {
        record("Gym A cannot list Gym B members via /members/branch/:branchBId", false, "No Gym B branch to probe");
    }

    // -------------------------------------------------
    // 3e. GET /api/members/trainer/:trainerBId  — must be blocked
    // -------------------------------------------------
    if (trainerBId) {
        console.log("  --- Members by trainer (path param) ---");
        const r5 = await api(`/api/members/trainer/${trainerBId}`, { token: adminA.token });
        const ok5 = r5.status === 403 || r5.status === 401 || r5.status === 404;
        record(`Gym A cannot list members of Gym B trainer via /members/trainer/:trainerBId (got ${r5.status})`, ok5, r5.data?.message || "");
    } else {
        record("Gym A cannot list members of Gym B trainer via /members/trainer/:trainerBId", false, "No Gym B trainer to probe");
    }

    // -------------------------------------------------
    // 3f. GET /api/members/:memberBId (single member) — must be blocked
    // -------------------------------------------------
    if (memberBId) {
        console.log("  --- Single member by ID ---");
        const r6 = await api(`/api/members/${memberBId}`, { token: adminA.token });
        const ok6 = r6.status === 404 || r6.status === 403 || r6.status === 401;
        record(`Gym A cannot read Gym B member by ID (got ${r6.status})`, ok6, r6.data?.message || "");
    } else {
        record("Gym A cannot read Gym B member by ID", false, "No Gym B member to probe");
    }

    // -------------------------------------------------
    // 3g. GET /api/users/:trainerBId (single user) — must be blocked
    // -------------------------------------------------
    if (trainerBId) {
        console.log("  --- Single user by ID ---");
        const r7 = await api(`/api/users/${trainerBId}`, { token: adminA.token });
        const ok7 = r7.status === 404 || r7.status === 403 || r7.status === 401;
        record(`Gym A cannot read Gym B user by ID (got ${r7.status})`, ok7, r7.data?.message || "");
    } else {
        record("Gym A cannot read Gym B user by ID", false, "No Gym B user to probe");
    }

    // -------------------------------------------------
    // 4. CREATE attempts with body-supplied Gym B gymId
    // -------------------------------------------------
    console.log("\n  --- Create with body-supplied gymId (privilege escalation) ---");

    // 4a. Create member in Gym B via body gym
    const createMemberRes = await api("/api/members", {
        method: "POST",
        token: adminA.token,
        body: {
            firstName: "CrossTenant",
            lastName: "Probe",
            phone: `9999${String(Math.floor(Math.random() * 90000) + 10000)}`,
            email: `crosstenant${Date.now()}@probe.com`,
            password: "Probe@123",
            gym: gymBId, // attempt to create in Gym B
            branch: branchBId,
        },
    });
    // Fixed behavior: body-supplied gym is ignored; member is created in Gym A (200/201)
    // OR rejected with 403. Either way it must NOT be created in Gym B.
    const createMemberData = createMemberRes.data?.data;
    const memberCreatedInGymB =
        createMemberRes.status === 201 &&
        createMemberData &&
        String(createMemberData.gym?._id || createMemberData.gym) === String(gymBId);
    const okCreateMember = !memberCreatedInGymB;
    const createMemberDetail =
        createMemberRes.status === 201
            ? `member created in gym ${createMemberData?.gym?.gymName || createMemberData?.gym} — NOT Gym B`
            : `rejected (${createMemberRes.status}): ${createMemberData?.message || createMemberRes.data?.message}`;
    record("Gym A cannot create a member in Gym B via body-supplied gym", okCreateMember, createMemberDetail);

    // 4b. Create user in Gym B via body gym
    const createUserRes = await api("/api/users", {
        method: "POST",
        token: adminA.token,
        body: {
            firstName: "CrossTenant",
            lastName: "User",
            email: `crosstenantuser${Date.now()}@probe.com`,
            phone: `8888${String(Math.floor(Math.random() * 90000) + 10000)}`,
            password: "Probe@123",
            gym: gymBId, // attempt to create in Gym B
            branch: branchBId,
            role: adminA.user.role?._id,
            designation: "Trainer",
        },
    });
    const createUserData = createUserRes.data?.data;
    const userCreatedInGymB =
        createUserRes.status === 201 &&
        createUserData &&
        String(createUserData.gym?._id || createUserData.gym) === String(gymBId);
    const okCreateUser = !userCreatedInGymB;
    const createUserDetail =
        createUserRes.status === 201
            ? `user created in gym ${createUserData?.gym?.gymName || createUserData?.gym} — NOT Gym B`
            : `rejected (${createUserRes.status}): ${createUserData?.message || createUserRes.data?.message}`;
    record("Gym A cannot create a user in Gym B via body-supplied gym", okCreateUser, createUserDetail);

    // -------------------------------------------------
    // 5. UPDATE attempts with body-supplied Gym B gymId
    // -------------------------------------------------
    console.log("\n  --- Update with body-supplied gymId ---");

    // 5a. Update Gym B member trying to force gym=gymBId
    if (memberBId) {
        const updateMemberRes = await api(`/api/members/${memberBId}`, {
            method: "PUT",
            token: adminA.token,
            body: { gym: gymBId, notes: "cross-tenant attempt" },
        });
        const okUpdateMember = updateMemberRes.status === 403 || updateMemberRes.status === 404 || updateMemberRes.status === 401;
        record(`Gym A cannot update Gym B member (got ${updateMemberRes.status})`, okUpdateMember, updateMemberRes.data?.message || "");
    }

    // 5b. Update Gym B user trying to force gym=gymBId
    if (trainerBId) {
        const updateUserRes = await api(`/api/users/${trainerBId}`, {
            method: "PUT",
            token: adminA.token,
            body: { gym: gymBId, designation: "CrossTenant" },
        });
        const okUpdateUser = updateUserRes.status === 403 || updateUserRes.status === 404 || updateUserRes.status === 401;
        record(`Gym A cannot update Gym B user (got ${updateUserRes.status})`, okUpdateUser, updateUserRes.data?.message || "");
    }

    // -------------------------------------------------
    // 6. DELETE attempts on Gym B records
    // -------------------------------------------------
    console.log("\n  --- Delete Gym B records ---");

    if (memberBId) {
        const delMemberRes = await api(`/api/members/${memberBId}`, {
            method: "DELETE",
            token: adminA.token,
        });
        const okDelMember = delMemberRes.status === 403 || delMemberRes.status === 404 || delMemberRes.status === 401;
        record(`Gym A cannot delete Gym B member (got ${delMemberRes.status})`, okDelMember, delMemberRes.data?.message || "");
    }

    if (branchBId) {
        const delBranchRes = await api(`/api/branches/${branchBId}`, {
            method: "DELETE",
            token: adminA.token,
        });
        const okDelBranch = delBranchRes.status === 403 || delBranchRes.status === 404 || delBranchRes.status === 401;
        record(`Gym A cannot delete Gym B branch (got ${delBranchRes.status})`, okDelBranch, delBranchRes.data?.message || "");
    }

    if (trainerBId) {
        const delUserRes = await api(`/api/users/${trainerBId}`, {
            method: "DELETE",
            token: adminA.token,
        });
        const okDelUser = delUserRes.status === 403 || delUserRes.status === 404 || delUserRes.status === 401;
        record(`Gym A cannot delete Gym B user (got ${delUserRes.status})`, okDelUser, delUserRes.data?.message || "");
    }

    // -------------------------------------------------
    // 7. Register user (auth route) with body-supplied Gym B gymId
    // -------------------------------------------------
    console.log("\n  --- /api/auth/register with body-supplied gymId ---");
    const registerRes = await api("/api/auth/register", {
        method: "POST",
        token: adminA.token,
        body: {
            firstName: "CrossTenant",
            lastName: "Register",
            email: `crosstenantreg${Date.now()}@probe.com`,
            phone: `7777${String(Math.floor(Math.random() * 90000) + 10000)}`,
            password: "Probe@123",
            gym: gymBId, // attempt to register into Gym B
            branch: branchBId,
            role: adminA.user.role?._id,
            designation: "Trainer",
        },
    });
    const registerData = registerRes.data?.data;
    const registerCreatedInGymB =
        registerRes.status === 201 &&
        registerData &&
        String(registerData.gym?._id || registerData.gym) === String(gymBId);
    const okRegister = !registerCreatedInGymB;
    const registerDetail =
        registerRes.status === 201
            ? `user registered in gym ${registerData?.gym?.gymName || registerData?.gym} — NOT Gym B`
            : `rejected (${registerRes.status}): ${registerData?.message || registerRes.data?.message}`;
    record("Gym A cannot register a user in Gym B via body-supplied gym", okRegister, registerDetail);

    // -------------------------------------------------
    // Summary
    // -------------------------------------------------
    console.log("\n=============================================");
    console.log(`RESULTS: ${passed} passed, ${failed} failed, ${results.length} total`);
    console.log("=============================================");
    process.exit(failed === 0 ? 0 : 1);
}

function finish(msg) {
    console.error(`\n❌ ABORTED: ${msg}`);
    process.exit(1);
}

main().catch((err) => {
    console.error("Test runner error:", err);
    process.exit(1);
});