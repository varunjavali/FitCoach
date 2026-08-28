import API from "./api";

// =====================================================
// Auth & Profile
// =====================================================
export const loginUser = async (email, password) => {
  const res = await API.post("/api/auth/login", { email, password });
  return res.data;
};

export const getProfile = async () => {
  const res = await API.get("/api/auth/profile");
  return res.data;
};

export const updateProfile = async (data) => {
  const res = await API.put("/api/auth/profile", data);
  return res.data;
};

export const changePassword = async (data) => {
  const res = await API.put("/api/auth/change-password", data);
  return res.data;
};

// =====================================================
// Dashboard
// =====================================================
export const getDashboardStats = async () => {
  const res = await API.get("/api/dashboard");
  return res.data;
};

export const getRevenueChart = async (year) => {
  const res = await API.get("/api/dashboard/revenue", { params: { year } });
  return res.data;
};

export const getMemberGrowthChart = async (year) => {
  const res = await API.get("/api/dashboard/member-growth", { params: { year } });
  return res.data;
};

export const getAttendanceChart = async () => {
  const res = await API.get("/api/dashboard/attendance");
  return res.data;
};

export const getMembershipDistribution = async () => {
  const res = await API.get("/api/dashboard/membership-distribution");
  return res.data;
};

export const getRecentMembers = async (limit = 8) => {
  const res = await API.get("/api/dashboard/recent-members", { params: { limit } });
  return res.data;
};

export const getRecentPayments = async (limit = 8) => {
  const res = await API.get("/api/dashboard/recent-payments", { params: { limit } });
  return res.data;
};

export const getRecentAttendance = async (limit = 8) => {
  const res = await API.get("/api/dashboard/recent-attendance", { params: { limit } });
  return res.data;
};

// =====================================================
// Member Management
// =====================================================
export const getMembers = async (params = {}) => {
  const res = await API.get("/api/members", { params });
  return res.data;
};

export const getMemberById = async (id) => {
  const res = await API.get(`/api/members/${id}`);
  return res.data;
};

export const createMember = async (data) => {
  const res = await API.post("/api/members", data);
  return res.data;
};

export const updateMember = async (id, data) => {
  const res = await API.put(`/api/members/${id}`, data);
  return res.data;
};

export const updateMemberStatus = async (id, status) => {
  const res = await API.patch(`/api/members/${id}/status`, { status });
  return res.data;
};

export const resetMemberPassword = async (id, password) => {
  const res = await API.patch(`/api/members/${id}/reset-password`, { password });
  return res.data;
};

export const deleteMember = async (id) => {
  const res = await API.delete(`/api/members/${id}`);
  return res.data;
};

// =====================================================
// Memberships
// =====================================================
export const getMemberships = async (params = {}) => {
  const res = await API.get("/api/memberships", { params });
  return res.data;
};

export const getMembershipById = async (id) => {
  const res = await API.get(`/api/memberships/${id}`);
  return res.data;
};

export const getMemberMemberships = async (memberId) => {
  const res = await API.get(`/api/memberships/member/${memberId}`);
  return res.data;
};

export const createMembership = async (data) => {
  const res = await API.post("/api/memberships", data);
  return res.data;
};

export const renewMembership = async (id, data) => {
  const res = await API.post(`/api/memberships/${id}/renew`, data);
  return res.data;
};

export const freezeMembership = async (id, freezeData) => {
  const res = await API.patch(`/api/memberships/${id}/freeze`, freezeData);
  return res.data;
};

export const unfreezeMembership = async (id) => {
  const res = await API.patch(`/api/memberships/${id}/unfreeze`);
  return res.data;
};

export const cancelMembership = async (id, notes = "") => {
  const res = await API.patch(`/api/memberships/${id}/cancel`, { notes });
  return res.data;
};

// =====================================================
// Branch Management
// =====================================================
export const getBranches = async () => {
  const res = await API.get("/api/branches");
  return res.data;
};

export const getBranchById = async (id) => {
  const res = await API.get(`/api/branches/${id}`);
  return res.data;
};

export const createBranch = async (data) => {
  const res = await API.post("/api/branches", data);
  return res.data;
};

export const updateBranch = async (id, data) => {
  const res = await API.put(`/api/branches/${id}`, data);
  return res.data;
};

export const updateBranchStatus = async (id, status) => {
  const res = await API.patch(`/api/branches/${id}/status`, { status });
  return res.data;
};

export const deleteBranch = async (id) => {
  const res = await API.delete(`/api/branches/${id}`);
  return res.data;
};

// =====================================================
// Branch Requests
// =====================================================
export const createBranchRequest = async (data) => {
  const res = await API.post("/api/branch-requests", data);
  return res.data;
};

export const getMyBranchRequests = async (params = {}) => {
  const res = await API.get("/api/branch-requests/my-requests", { params });
  return res.data;
};

export const getBranchRequestById = async (id) => {
  const res = await API.get(`/api/branch-requests/${id}`);
  return res.data;
};

export const cancelBranchRequest = async (id) => {
  const res = await API.patch(`/api/branch-requests/${id}/cancel`);
  return res.data;
};

// =====================================================
// Diets & Food Database
// =====================================================
export const getUsers = async (params = {}) => {
  const res = await API.get("/api/users", { params });
  return res.data;
};

export const getTrainers = async () => {
  const res = await API.get("/api/users/trainers");
  return res.data;
};

export const getUserById = async (id) => {
  const res = await API.get(`/api/users/${id}`);
  return res.data;
};

export const createUser = async (data) => {
  const res = await API.post("/api/users", data);
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await API.put(`/api/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await API.delete(`/api/users/${id}`);
  return res.data;
};

export const getRoles = async () => {
  const res = await API.get("/api/roles");
  return res.data;
};

export const getSystemPermissions = async () => {
  const res = await API.get("/api/roles/permissions");
  return res.data;
};


export const getRoleById = async (id) => {
  const res = await API.get(`/api/roles/${id}`);
  return res.data;
};

export const createRole = async (data) => {
  const res = await API.post("/api/roles", data);
  return res.data;
};

export const updateRole = async (id, data) => {
  const res = await API.put(`/api/roles/${id}`, data);
  return res.data;
};

export const deleteRole = async (id) => {
  const res = await API.delete(`/api/roles/${id}`);
  return res.data;
};

// =====================================================
// Workout & Exercise Library
// =====================================================
export const getWorkouts = async (params = {}) => {
  const res = await API.get("/api/workouts", { params });
  return res.data;
};

export const getWorkoutById = async (id) => {
  const res = await API.get(`/api/workouts/${id}`);
  return res.data;
};

export const createWorkout = async (data) => {
  const res = await API.post("/api/workouts", data);
  return res.data;
};

export const updateWorkout = async (id, data) => {
  const res = await API.put(`/api/workouts/${id}`, data);
  return res.data;
};

export const deleteWorkout = async (id) => {
  const res = await API.delete(`/api/workouts/${id}`);
  return res.data;
};

export const getExercises = async () => {
  const res = await API.get("/api/exercises");
  return res.data;
};

export const createExercise = async (data) => {
  const res = await API.post("/api/exercises", data);
  return res.data;
};

export const updateExercise = async (id, data) => {
  const res = await API.put(`/api/exercises/${id}`, data);
  return res.data;
};

export const deleteExercise = async (id) => {
  const res = await API.delete(`/api/exercises/${id}`);
  return res.data;
};

// =====================================================
// Diets & Food Database
// =====================================================
export const getDiets = async () => {
  const res = await API.get("/api/diets");
  return res.data;
};

export const getDietPlans = getDiets;

export const createDiet = async (data) => {
  const res = await API.post("/api/diets", data);
  return res.data;
};

export const createDietPlan = createDiet;

export const updateDiet = async (id, data) => {
  const res = await API.put(`/api/diets/${id}`, data);
  return res.data;
};

export const deleteDiet = async (id) => {
  const res = await API.delete(`/api/diets/${id}`);
  return res.data;
};

export const getFoods = async () => {
  const res = await API.get("/api/foods");
  return res.data;
};

export const getFoodItems = getFoods;

export const createFood = async (data) => {
  const res = await API.post("/api/foods", data);
  return res.data;
};

export const createFoodItem = createFood;

export const updateFood = async (id, data) => {
  const res = await API.put(`/api/foods/${id}`, data);
  return res.data;
};

export const deleteFood = async (id) => {
  const res = await API.delete(`/api/foods/${id}`);
  return res.data;
};

// =====================================================
// Attendance
// =====================================================
export const getAttendance = async (params = {}) => {
  const res = await API.get("/api/attendance", { params });
  return res.data;
};

export const recordAttendance = async (data) => {
  const res = await API.post("/api/attendance/check-in", data);
  return res.data;
};

export const markAttendance = recordAttendance;

export const checkOutAttendance = async (id) => {
  const res = await API.patch(`/api/attendance/${id}/checkout`);
  return res.data;
};

// =====================================================
// Payments & POS
// =====================================================
export const getPayments = async (params = {}) => {
  const res = await API.get("/api/payments", { params });
  return res.data;
};

export const getPaymentById = async (id) => {
  const res = await API.get(`/api/payments/${id}`);
  return res.data;
};

export const collectPayment = async (data) => {
  const res = await API.post("/api/payments/collect", data);
  return res.data;
};

export const createPayment = collectPayment;

export const refundPayment = async (id, data) => {
  const res = await API.patch(`/api/payments/${id}/refund`, data);
  return res.data;
};

// =====================================================
// Expenses
// =====================================================
export const getExpenses = async (params = {}) => {
  const res = await API.get("/api/expenses", { params });
  return res.data;
};

export const createExpense = async (data) => {
  const res = await API.post("/api/expenses", data);
  return res.data;
};

export const updateExpense = async (id, data) => {
  const res = await API.put(`/api/expenses/${id}`, data);
  return res.data;
};

export const deleteExpense = async (id) => {
  const res = await API.delete(`/api/expenses/${id}`);
  return res.data;
};

// =====================================================
// Inventory & Products & Suppliers
// =====================================================
export const getInventory = async (params = {}) => {
  const res = await API.get("/api/inventory", { params });
  return res.data;
};

export const createInventoryItem = async (data) => {
  const res = await API.post("/api/inventory", data);
  return res.data;
};

export const updateInventoryItem = async (id, data) => {
  const res = await API.put(`/api/inventory/${id}`, data);
  return res.data;
};

export const deleteInventoryItem = async (id) => {
  const res = await API.delete(`/api/inventory/${id}`);
  return res.data;
};

export const getSuppliers = async () => {
  const res = await API.get("/api/suppliers");
  return res.data;
};

export const createSupplier = async (data) => {
  const res = await API.post("/api/suppliers", data);
  return res.data;
};

export const updateSupplier = async (id, data) => {
  const res = await API.put(`/api/suppliers/${id}`, data);
  return res.data;
};

export const deleteSupplier = async (id) => {
  const res = await API.delete(`/api/suppliers/${id}`);
  return res.data;
};

export const getPurchases = async () => {
  const res = await API.get("/api/purchases");
  return res.data;
};

export const createPurchase = async (data) => {
  const res = await API.post("/api/purchases", data);
  return res.data;
};

export const getSales = async () => {
  const res = await API.get("/api/sales");
  return res.data;
};

export const createSale = async (data) => {
  const res = await API.post("/api/sales", data);
  return res.data;
};

// =====================================================
// Member Body Progress Logs
// =====================================================
export const getProgressLogs = async (memberId) => {
  const res = await API.get("/api/progress", { params: { member: memberId || "" } });
  return res.data;
};

export const createProgressLog = async (data) => {
  const res = await API.post("/api/progress", data);
  return res.data;
};

export const deleteProgressLog = async (id) => {
  const res = await API.delete(`/api/progress/${id}`);
  return res.data;
};

// =====================================================
// Reports
// =====================================================
export const getReports = async (type = "summary") => {
  const res = await API.get("/api/reports", { params: { type } });
  return res.data;
};