const express = require("express");
const router = express.Router();
const gymAuthMiddleware = require("../middleware/gymAuthMiddleware");
const requirePermission = require("../middleware/requirePermission");
const {
  createClient,
  getClients,
  getClient,
  updateClient,
  toggleClientStatus,
  deleteClient,
  changeTrainer,
  getClientsByTrainer,
  getActiveClients,
} = require("../controllers/gymClientController");

router.use(gymAuthMiddleware);

// Get All Clients
router.get("/", requirePermission("clients.view"), getClients);

// Get Active Clients
router.get("/active", requirePermission("clients.view"), getActiveClients);

// Get Clients by Trainer
router.get("/by-trainer", requirePermission("clients.view"), getClientsByTrainer);

// Create Client
router.post("/", requirePermission("clients.create"), createClient);

// Get Single Client
router.get("/:id", requirePermission("clients.view"), getClient);

// Update Client
router.put("/:id", requirePermission("clients.edit"), updateClient);

// Toggle Client Status (Activate/Deactivate)
router.put("/:id/toggle-status", requirePermission("clients.edit"), toggleClientStatus);

// Change Client Trainer
router.put("/:id/change-trainer", requirePermission("clients.edit"), changeTrainer);

// Delete Client
router.delete("/:id", requirePermission("clients.delete"), deleteClient);

module.exports = router;