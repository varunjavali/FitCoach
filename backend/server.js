require("dotenv").config({ path: __dirname + "/.env" });
console.log("MONGO_URI loaded:", process.env.MONGO_URI ? "YES" : "NO");

const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const connectDB = require("./config/database");


// Routes

const authRoutes = require("./routes/authRoutes");
const clientRoutes = require("./routes/clientRoutes");
const workoutRoutes = require("./routes/workoutRoutes");
const dietRoutes = require("./routes/dietRoutes");
const progressRoutes = require("./routes/progressRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const clientDashboardRoutes = require("./routes/clientDashboardRoutes");
const clientAuthRoutes = require("./routes/clientAuthRoutes");
const chatRoutes = require("./routes/chatRoutes");
const membershipRoutes = require("./routes/membershipRoutes");
const membershipPlanRoutes = require("./routes/membershipPlanRoutes");
const branchRoutes = require("./routes/branchRoutes");
const branchRequestRoutes = require("./routes/branchRequestRoutes");

const clientMembershipRoutes = require("./routes/clientMembershipRoutes");
const clientPaymentRoutes = require("./routes/clientPaymentRoutes");
const clientWorkoutRoutes = require("./routes/clientWorkoutRoutes");
const clientDietRoutes = require("./routes/clientDietRoutes");
const clientProgressRoutes = require("./routes/clientProgressRoutes");

// Gym Admin Routes
const gymAuthRoutes = require("./routes/gymAuthRoutes");
const gymTrainerRoutes = require("./routes/gymTrainerRoutes");
const gymClientRoutes = require("./routes/gymClientRoutes");
const gymDashboardRoutes = require("./routes/gymDashboardRoutes");

// Super Admin Routes
const superAdminRoutes = require("./routes/superAdminRoutes");

// Socket
const initializeSocket = require("./socket/socket");

const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

// Middleware
const authMiddleware = require("./middleware/authMiddleware");
const errorHandler = require("./middleware/errorMiddleware");
const AppError = require("./utils/appError");



const app = express();
const server = http.createServer(app);

const foodRoutes = require("./routes/foodRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const stockMovementRoutes = require("./routes/stockMovementRoutes");
const saleRoutes = require("./routes/saleRoutes");
const expenseRoutes = require("./routes/expenseRoutes");




// ==================================
// Socket.IO
// ==================================
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});


// Make io available everywhere
app.set("io", io);

// Initialize Socket Events
initializeSocket(io);

// ==================================
// Database
// ==================================
connectDB();

// ==================================
// Middleware & Security
// ==================================
// Configure CORS for production
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.stack);

  // Never expose error details in production
  const isDevelopment = process.env.NODE_ENV === "development";
  const errorMessage = isDevelopment ? err.message : "Internal Server Error";

  res.status(err.status || 500).json({
    message: errorMessage,
    ...(isDevelopment && { stack: err.stack }),
  });
});

// ==================================
// Static files (chat media uploads)
// ==================================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));



app.use(
  "/api/client-membership",
  clientMembershipRoutes
);
app.use(
  "/api/client-payments",
  clientPaymentRoutes
);

// ==================================
// Trainer APIs
// ==================================
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/membership-plans", membershipPlanRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/diets", dietRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/branch-requests", branchRequestRoutes);

// ==================================
// Client APIs
// ==================================
app.use("/api/client-auth", clientAuthRoutes);
app.use("/api/client-dashboard", clientDashboardRoutes);
app.use("/api/client-workouts", clientWorkoutRoutes);
app.use("/api/client-diets", clientDietRoutes);
app.use("/api/client-progress", clientProgressRoutes);

// ==================================
// Chat APIs
// ==================================
app.use("/api/chat", chatRoutes);

const gymBannerRoutes = require("./routes/gymBannerRoutes");
const gymPaymentRoutes = require("./routes/gymPaymentRoutes");
const gymStaffRoutes = require("./routes/gymStaffRoutes");

// ==================================
// Gym Admin APIs
// ==================================
app.use("/api/gym/auth", gymAuthRoutes);
app.use("/api/gym/trainers", gymTrainerRoutes);
app.use("/api/gym/clients", gymClientRoutes);
app.use("/api/gym/dashboard", gymDashboardRoutes);
app.use("/api/gym/banners", gymBannerRoutes);
app.use("/api/gym/payments", gymPaymentRoutes);
app.use("/api/gym/staff", gymStaffRoutes);

// ==================================
// Super Admin APIs
// ==================================
app.use("/api/super-admin", superAdminRoutes);

// ==================================
// Home
// ==================================
app.get("/", (req, res) => {
  res.send("FitCoach API Running");
});


// Trainer Profile

app.get("/api/profile", authMiddleware, (req, res) => {
  res.json(req.trainer);
});

// Handle Unhandled Routes (404)
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});



// Global Error Handler
app.use(errorHandler);


// Start Server


const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});