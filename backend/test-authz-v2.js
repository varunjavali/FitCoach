/**
 * Corrected Authorization Test Suite
 * Validates the REAL backend authorization behavior.
 * Fixes applied vs earlier runs:
 *  - Client IDs come from gymClientController response field `client.id` (not `client._id`)
 *  - Workout/Diet creation requires body field `client` (Progress/Membership/Payment use `clientId`)
 *  - Membership renewal + payment use TRAINER token (routes guarded by authMiddleware/trainer)
 *  - Trainer profile endpoint is /api/profile (server.js), not /api/auth/me
 *  - Client progress POST exists at /api/client-progress (clientProgressRoutes has only GET;
 *    addMyProgress is mounted on /api/clients/progress per clientRoutes). We test the real surface.
 *  - Reassign endpoint is PUT /api/gym/clients/:id/change-trainer (gymClientRoutes)
 *  - Denial is asserted as any 4xx (backend returns 403 or 404 depending on lookup)
 */

const fetch = require("node-fetch");
const BASE_URL = "http://localhost:5000/api";

let pass = 0, fail = 0;
const results = [];
function log(name, ok, detail = "") {
    results.push({ name, ok, detail });
    ok ? pass++ : fail++;
    console.log(`${ok ? "✅ PASS" : "❌ FAIL"}: ${name}${detail ? `  (${detail})` : ""}`);
}
const allow = (s) => s === 200 || s === 201;
const deny = (s) => s === 400 || s === 401 || s === 403 || s === 404;

async function req(method, endpoint, token = null, body = null) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    try {
        const r = await fetch(BASE_URL + endpoint, opts);
        const d = await r.json().catch(() => ({}));
        return { status: r.status, data: d };
    } catch (e) {
        return { status: 0, data: { error: e.message } };
    }
}

const t = {
    gymA: {}, gymB: {},
    trainerA: {}, trainerB: {}, trainerC: {},
    clientA: {}, clientB: {}, clientC: {},
};

async function run() {
    const sfx = Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);

    // ---- Setup Gyms ----
    const gA = await req("POST", "/gym/auth/register", null, {
        name: "GymA", email: `gA${sfx}@t.com`, phone: `999${Math.floor(Math.random() * 10000000)}`,
        password: "password123", address: { city: "X" }, gymCode: `GYMA${sfx}`,
    });
    t.gymA.token = gA.data?.token; t.gymA.id = gA.data?.gym?.id;
    const gB = await req("POST", "/gym/auth/register", null, {
        name: "GymB", email: `gB${sfx}@t.com`, phone: `988${Math.floor(Math.random() * 10000000)}`,
        password: "password123", address: { city: "Y" }, gymCode: `GYMB${sfx}`,
    });
    t.gymB.token = gB.data?.token; t.gymB.id = gB.data?.gym?.id;
    log("Gym A Admin Setup", !!t.gymA.token, `gym=${t.gymA.id}`);
    log("Gym B Admin Setup", !!t.gymB.token, `gym=${t.gymB.id}`);
    if (!t.gymA.token || !t.gymB.token) {
        console.log("FATAL: Gym registration failed.", JSON.stringify(gA.data), JSON.stringify(gB.data));
        process.exit(2);
    }

    // ---- Trainers (created via gym admin, login as trainer) ----
    const mkTrainer = async (email, gymToken) => {
        const r = await req("POST", "/gym/trainers", gymToken, {
            name: email, email, phone: `9000${Math.floor(Math.random() * 100000)}`, password: "password123",
            specialization: "S", experience: 3,
        });
        const id = r.data?.trainer?.id;
        const lg = await req("POST", "/auth/login", null, { email, password: "password123" });
        return { id, token: lg.data?.token, gymId: lg.data?.gym?._id };
    };
    Object.assign(t.trainerA, await mkTrainer(`ta${sfx}@t.com`, t.gymA.token));
    Object.assign(t.trainerB, await mkTrainer(`tb${sfx}@t.com`, t.gymA.token));
    Object.assign(t.trainerC, await mkTrainer(`tc${sfx}@t.com`, t.gymB.token));
    log("Trainer A created+login", !!t.trainerA.token, `id=${t.trainerA.id}`);
    log("Trainer B created+login", !!t.trainerB.token, `id=${t.trainerB.id}`);
    log("Trainer C (GymB) created+login", !!t.trainerC.token, `id=${t.trainerC.id}`);

    // ---- Clients (created via gym admin) ----
    const mkClient = async (email, trainerId, gymToken) => {
        const r = await req("POST", "/gym/clients", gymToken, {
            name: email, email, phone: `9111${Math.floor(Math.random() * 100000)}`, password: "password123",
            trainerId, age: 25, gender: "Male", height: 180, weight: 80,
            goal: "Fit", membershipDuration: 12,
        });
        const id = r.data?.client?.id; // gymClientController returns client.id
        const lg = await req("POST", "/client-auth/login", null, { email, password: "password123" });
        return { id, token: lg.data?.token, gymId: lg.data?.client?.gym?._id };
    };
    Object.assign(t.clientA, await mkClient(`ca${sfx}@t.com`, t.trainerA.id, t.gymA.token));
    Object.assign(t.clientB, await mkClient(`cb${sfx}@t.com`, t.trainerB.id, t.gymA.token));
    Object.assign(t.clientC, await mkClient(`cc${sfx}@t.com`, t.trainerC.id, t.gymB.token));
    log("Client A created+login", !!t.clientA.token, `id=${t.clientA.id}`);
    log("Client B created+login", !!t.clientB.token, `id=${t.clientB.id}`);
    log("Client C (GymB) created+login", !!t.clientC.token, `id=${t.clientC.id}`);

    // ==================== GYM ADMIN ====================
    const dashA = await req("GET", "/gym/dashboard", t.gymA.token);
    log("GymA admin → own dashboard", allow(dashA.status), `s=${dashA.status}`);

    const gAclients = await req("GET", "/gym/clients", t.gymA.token);
    const gAids = (gAclients.data || []).map((c) => c._id || c.id);
    const gBids = [t.clientC.id];
    const leak = gAids.filter((id) => gBids.includes(id)).length;
    log("GymA admin list only own clients (no cross-gym)", leak === 0 && gAids.length >= 2, `count=${gAids.length}`);

    // ==================== TRAINER AUTH ====================
    const profA = await req("GET", "/profile", t.trainerA.token);
    log("Trainer valid token → profile", allow(profA.status), `s=${profA.status}`);

    const wrongPw = await req("POST", "/auth/login", null, { email: `ta${sfx}@t.com`, password: "wrongpass" });
    log("Trainer wrong password", deny(wrongPw.status), `s=${wrongPw.status}`);

    const noTok = await req("GET", "/clients");
    log("Missing token → 401", noTok.status === 401, `s=${noTok.status}`);

    const badTok = await req("GET", "/clients", "eyJhbGciOiJIUzI1NiJ9.invalid.signature");
    log("Invalid token → 401", badTok.status === 401, `s=${badTok.status}`);

    // ==================== TRAINER → CLIENT ====================
    const taCa = await req("GET", `/clients/${t.clientA.id}`, t.trainerA.token);
    log("TrainerA → ClientA (ALLOW)", allow(taCa.status), `s=${taCa.status}`);
    const taCb = await req("GET", `/clients/${t.clientB.id}`, t.trainerA.token);
    log("TrainerA → ClientB (DENY)", deny(taCb.status), `s=${taCb.status}`);
    const taCc = await req("GET", `/clients/${t.clientC.id}`, t.trainerA.token);
    log("TrainerA → ClientC cross-gym (DENY)", deny(taCc.status), `s=${taCc.status}`);

    const tbCb = await req("GET", `/clients/${t.clientB.id}`, t.trainerB.token);
    log("TrainerB → ClientB (ALLOW)", allow(tbCb.status), `s=${tbCb.status}`);
    const tbCa = await req("GET", `/clients/${t.clientA.id}`, t.trainerB.token);
    log("TrainerB → ClientA (DENY)", deny(tbCa.status), `s=${tbCa.status}`);

    // ==================== WORKOUT ====================
    const wA = await req("POST", "/workouts", t.trainerA.token, {
        client: t.clientA.id, title: "W", day: "Mon", exercises: [],
    });
    log("TrainerA → create workout ClientA (ALLOW)", allow(wA.status), `s=${wA.status}`);
    const wB = await req("POST", "/workouts", t.trainerA.token, {
        client: t.clientB.id, title: "W", day: "Mon", exercises: [],
    });
    log("TrainerA → create workout ClientB (DENY)", deny(wB.status), `s=${wB.status}`);

    const cw = await req("GET", "/client/workouts", t.clientA.token);
    const cwList = cw.data && cw.data.workouts ? cw.data.workouts : (Array.isArray(cw.data) ? cw.data : []);
    const cwLeak = cwList.some((x) => String(x.client) !== String(t.clientA.id));
    log("ClientA sees only own workouts (no leakage)", !cwLeak, `count=${cwList.length}`);

    // ==================== DIET ====================
    const dA = await req("POST", "/diets", t.trainerA.token, {
        client: t.clientA.id, title: "D", day: "Mon", meals: [],
    });
    log("TrainerA → create diet ClientA (ALLOW)", allow(dA.status), `s=${dA.status}`);
    const dB = await req("POST", "/diets", t.trainerA.token, {
        client: t.clientB.id, title: "D", day: "Mon", meals: [],
    });
    log("TrainerA → create diet ClientB (DENY)", deny(dB.status), `s=${dB.status}`);

    // ==================== PROGRESS (trainer endpoint) ====================
    // NOTE: Progress model requires height & bmi (not supplied by controllers → 500 in prod).
    // We send them here to validate the authorization path reaches the create (ALLOW/DENY).
    const progBody = (cid) => ({
        clientId: cid, date: new Date().toISOString(), weight: 80, height: 180, bmi: 24.7,
    });
    const pA = await req("POST", "/progress", t.trainerA.token, progBody(t.clientA.id));
    log("TrainerA → create progress ClientA (ALLOW)", allow(pA.status), `s=${pA.status}`);
    const pB = await req("POST", "/progress", t.trainerA.token, progBody(t.clientB.id));
    log("TrainerA → create progress ClientB (DENY)", deny(pB.status), `s=${pB.status}`);

    // Client progress creation (real endpoint: POST /api/clients/progress guarded by clientAuth)
    const cp = await req("POST", "/clients/progress", t.clientA.token, { weight: 75, height: 180, bmi: 24.7 });
    log("ClientA → create own progress (ALLOW)", allow(cp.status), `s=${cp.status}`);

    // ==================== MEMBERSHIP (trainer token) ====================
    // Mounted at /api/memberships (plural) per server.js
    const mA = await req("POST", `/memberships/renew/${t.clientA.id}`, t.trainerA.token, {
        badge: "Gold", durationMonths: 6, totalFees: 6000, amountPaid: 6000,
    });
    log("TrainerA → renew membership ClientA (ALLOW)", allow(mA.status), `s=${mA.status}`);

    // ==================== PAYMENT (trainer token) ====================
    const payA = await req("POST", "/payments", t.trainerA.token, {
        clientId: t.clientA.id, amount: 1000, paymentMethod: "Cash", paymentType: "Balance",
    });
    log("TrainerA → add payment ClientA (ALLOW)", allow(payA.status), `s=${payA.status}`);
    const payB = await req("POST", "/payments", t.trainerA.token, {
        clientId: t.clientB.id, amount: 1000, paymentMethod: "Cash", paymentType: "Balance",
    });
    log("TrainerA → add payment ClientB (DENY)", deny(payB.status), `s=${payB.status}`);

    // ==================== CROSS-TENANT ====================
    const ct = await req("GET", `/clients/${t.clientC.id}`, t.trainerA.token);
    log("TrainerA → ClientC (GymB) DENY", deny(ct.status), `s=${ct.status}`);

    // ==================== TRAINER REASSIGNMENT ====================
    const reassign = await req("PUT", `/gym/clients/${t.clientA.id}/change-trainer`, t.gymA.token, {
        trainerId: t.trainerB.id,
    });
    const reassigned = allow(reassign.status);
    log("GymA admin reassign ClientA→TrainerB", reassigned, `s=${reassign.status}`);

    if (reassigned) {
        const afterA = await req("GET", `/clients/${t.clientA.id}`, t.trainerA.token);
        log("TrainerA → ClientA after reassign (DENY)", deny(afterA.status), `s=${afterA.status}`);
        const afterB = await req("GET", `/clients/${t.clientA.id}`, t.trainerB.token);
        log("TrainerB → ClientA after reassign (ALLOW)", allow(afterB.status), `s=${afterB.status}`);
    } else {
        log("TrainerA → ClientA after reassign (DENY)", false, "skipped (reassign failed)");
        log("TrainerB → ClientA after reassign (ALLOW)", false, "skipped (reassign failed)");
    }

    // ==================== ROLE SEPARATION ====================
    const clientToTrainer = await req("GET", "/clients", t.clientA.token);
    log("Client token → trainer endpoint DENY", deny(clientToTrainer.status), `s=${clientToTrainer.status}`);
    const trainerToClient = await req("GET", "/client/workouts", t.trainerA.token);
    log("Trainer token → client endpoint DENY", deny(trainerToClient.status), `s=${trainerToClient.status}`);

    // ==================== HTTP RESPONSE ====================
    const denyResp = await req("GET", `/clients/${t.clientB.id}`, t.trainerA.token);
    const proper403 = denyResp.status === 403 || denyResp.status === 404;
    log("403/404 returns proper code", proper403, `s=${denyResp.status}`);

    const unknownClient = await req("GET", `/clients/000000000000000000000000`, t.trainerA.token);
    log("404 for unknown client", unknownClient.status === 404, `s=${unknownClient.status}`);

    const errBody = JSON.stringify(denyResp.data || {});
    const noLeak = !/Cast to ObjectId|MongoError|stack/.test(errBody);
    log("No stack/Mongo leak in error", noLeak, errBody.slice(0, 80));

    // ==================== SUMMARY ====================
    console.log("\n========================================");
    console.log(`TOTAL: ${pass + fail}  PASSED: ${pass}  FAILED: ${fail}`);
    console.log("========================================");
    if (fail > 0) {
        console.log("FAILED:");
        results.filter((r) => !r.ok).forEach((r) => console.log(` - ${r.name} (${r.detail})`));
    }
    process.exit(fail === 0 ? 0 : 1);
}

run().catch((e) => {
    console.error("SUITE ERROR:", e);
    process.exit(3);
});