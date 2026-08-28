# FitCoach - Quick Start Guide

## 🚀 Start All Services

### 1. Start Backend (Port 5000)
```bash
cd backend
npm run dev
```

### 2. Start Gym Admin Frontend (Port 5174)
```bash
cd fitcoach-gymadmin
npm run dev
```

### 3. Start Super Admin Frontend (Port 5175)
```bash
cd fitcoach-superadmin
npm run dev
```

---

## 🔐 Test Credentials

### Super Admin Portal (http://localhost:5175)
```
Email: admin@fitcoach.com
Password: password123
```

### Gym Admin Portal (http://localhost:5174)
Create new account via registration or use existing gyms in database.

---

## ✅ Verify Everything Works

### Run Authorization Tests
```bash
node test-authz-v2.js
```
**Expected:** 39/39 tests passing

### Check Backend Health
```bash
curl http://localhost:5000/api/gym/dashboard
```
**Expected:** 401 (auth required - means server is running)

---

## 📊 What You Can Test

### Super Admin (Port 5175)
1. Login with credentials above
2. View platform dashboard (shows 60 gyms)
3. Click "Gyms" to see all gyms
4. Click any gym to view/edit details
5. Toggle gym active/inactive status
6. Search for gyms by name
7. View analytics
8. Update your profile

### Gym Admin (Port 5174)
1. Register new gym or login
2. View gym dashboard
3. Create trainers
4. Create clients and assign to trainers
5. Manage payments
6. View memberships
7. Reassign clients to different trainers

### Test Multi-Tenant Isolation
1. Create 2 gym accounts
2. Create trainers and clients in each
3. Verify Gym A cannot see Gym B's data
4. Run authorization tests to confirm

---

## 🛠️ Troubleshooting

### Backend won't start
- Check MongoDB is running
- Verify `.env` has correct `MONGODB_URI` and `JWT_SECRET`
- Check port 5000 is not in use

### Frontend won't start
- Run `npm install` in the frontend directory
- Check ports 5174/5175 are not in use
- Clear browser cache and localStorage

### Authorization tests fail
- Ensure backend is running on port 5000
- Check MongoDB has test data
- Verify no other services are blocking requests

### Can't login
- Clear browser localStorage
- Check network tab for API errors
- Verify backend logs for authentication errors

---

## 📁 Project Structure

```
FITCOACH/
├── backend/                    # Node.js + Express + MongoDB
│   ├── models/                 # Mongoose models
│   ├── controllers/            # Business logic
│   ├── routes/                 # API routes
│   ├── middleware/             # Auth middleware
│   ├── server.js               # Entry point
│   └── test-authz-v2.js       # Authorization tests
│
├── fitcoach-gymadmin/         # React + Vite (Port 5174)
│   ├── src/
│   │   ├── pages/             # UI pages
│   │   └── api/               # Axios setup
│   └── package.json
│
└── fitcoach-superadmin/       # React + Vite (Port 5175)
    ├── src/
    │   ├── pages/             # UI pages
    │   └── api/               # Axios setup
    └── package.json
```

---

## 🔍 API Endpoints Reference

### Super Admin
- `POST /api/super-admin/login` - Login
- `GET /api/super-admin/dashboard` - Platform stats
- `GET /api/super-admin/gyms` - List all gyms
- `GET /api/super-admin/gyms/:id` - Gym details
- `PUT /api/super-admin/gyms/:id` - Update gym
- `PUT /api/super-admin/gyms/:id/status` - Toggle active status

### Gym Admin
- `POST /api/gym/auth/register` - Register gym
- `POST /api/gym/auth/login` - Login
- `GET /api/gym/dashboard` - Gym stats
- `GET /api/gym/clients` - List clients
- `POST /api/gym/clients` - Create client
- `GET /api/gym/trainers` - List trainers
- `POST /api/gym/trainers` - Create trainer

### Trainer
- `POST /api/auth/login` - Login
- `GET /api/clients` - List assigned clients
- `GET /api/clients/:id` - Client details
- `POST /api/workouts` - Create workout
- `POST /api/diets` - Create diet plan
- `POST /api/progress` - Add progress

### Client
- `POST /api/client-auth/login` - Login
- `GET /api/client/dashboard` - Dashboard
- `GET /api/client/workouts` - View workouts
- `GET /api/client/diets` - View diet plans
- `POST /api/clients/progress` - Submit progress

---

## 📈 Current Test Data

- **Super Admin:** 1 account
- **Gyms:** 60 gyms in database
- **Trainers:** Multiple trainers per gym
- **Clients:** Multiple clients per gym
- **All authorization tests:** ✅ 39/39 passing

---

## 🎯 Quick Test Scenarios

### Scenario 1: Super Admin Workflow
1. Login to http://localhost:5175
2. View dashboard → see 60 gyms
3. Go to Gyms page → see list
4. Click any gym → view details
5. Edit gym name → save
6. Toggle status → verify change
7. ✅ Success

### Scenario 2: Multi-Tenant Isolation
1. Create Gym A via registration
2. Create Gym B via registration
3. Create trainer in Gym A
4. Create client in Gym A
5. Login as Gym B admin
6. Try to access Gym A's client (should fail)
7. ✅ Verified isolation

### Scenario 3: Trainer-Client Flow
1. Gym Admin creates Trainer
2. Gym Admin creates Client, assigns to Trainer
3. Trainer logs in
4. Trainer sees assigned client
5. Trainer creates workout for client
6. Client logs in
7. Client sees workout
8. ✅ Complete flow

---

## 🔒 Security Notes

- All passwords hashed with bcrypt (10 rounds)
- JWT tokens expire after 7 days
- Role-based access control enforced
- Multi-tenant data isolation verified
- No password exposure in API responses
- Proper HTTP status codes (401, 403, 404)
- No stack traces in production errors

---

## 📞 Support

If you encounter issues:
1. Check backend logs in terminal
2. Check browser console for errors
3. Run authorization tests: `node test-authz-v2.js`
4. Verify MongoDB connection
5. Clear browser localStorage and retry

---

**Ready to go! 🚀**

Start all three services and login to Super Admin portal to explore the platform.
