import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
  CircularProgress,
} from "@mui/material";

import {
  Add as AddIcon,
  CheckCircle as ApproveIcon,
  Block as SuspendIcon,
  PlayArrow as ActivateIcon,
  Delete as DeleteIcon,
  Info as InfoIcon,
  Storage as StorageIcon,
  PersonAdd as AssignAdminIcon,
} from "@mui/icons-material";

import {
  getGyms,
  createGym,
  approveGym,
  suspendGym,
  activateGym,
  deleteGym,
  updateGymStorageQuota,
} from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const GymsPage = () => {
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");

  // Create Modal State
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [newGymData, setNewGymData] = useState({
    gymName: "",
    ownerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    adminPassword: "",
  });

  // Storage Modal State
  const [openStorageModal, setOpenStorageModal] = useState(false);
  const [selectedGym, setSelectedGym] = useState(null);
  const [storageLimitGB, setStorageLimitGB] = useState(5);

  const loadGyms = async () => {
    setLoading(true);
    try {
      const res = await getGyms(statusFilter);
      if (res.success) {
        setGyms(res.data);
      }
    } catch (error) {
      toast.error("Failed to load customer gyms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGyms();
  }, [statusFilter]);

  const handleCreateGym = async () => {
    try {
      const res = await createGym(newGymData);
      if (res.success) {
        toast.success("Gym customer onboarded successfully.");
        
        // Show generated password if applicable
        if (res.adminUser?.generatedPassword) {
          alert(`Gym Admin account created!\nEmail: ${res.adminUser.email}\nPassword: ${res.adminUser.generatedPassword}\n\nPlease save this password.`);
        }

        setOpenCreateModal(false);
        setNewGymData({ gymName: "", ownerName: "", email: "", phone: "", address: "", city: "", state: "", adminPassword: "" });
        loadGyms();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create gym.");
    }
  };

  const handleApprove = async (id) => {
    try {
      const res = await approveGym(id);
      if (res.success) {
        toast.success("Gym approved.");
        loadGyms();
      }
    } catch (error) {
      toast.error("Action failed.");
    }
  };

  const handleSuspend = async (id) => {
    try {
      const res = await suspendGym(id);
      if (res.success) {
        toast.success("Gym account suspended.");
        loadGyms();
      }
    } catch (error) {
      toast.error("Action failed.");
    }
  };

  const handleActivate = async (id) => {
    try {
      const res = await activateGym(id);
      if (res.success) {
        toast.success("Gym reactivated.");
        loadGyms();
      }
    } catch (error) {
      toast.error("Action failed.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate this Gym?")) return;
    try {
      const res = await deleteGym(id);
      if (res.success) {
        toast.success("Gym deactivated.");
        loadGyms();
      }
    } catch (error) {
      toast.error("Action failed.");
    }
  };

  const handleSaveStorageQuota = async () => {
    try {
      const res = await updateGymStorageQuota(selectedGym._id, storageLimitGB);
      if (res.success) {
        toast.success("Storage quota updated.");
        setOpenStorageModal(false);
        loadGyms();
      }
    } catch (error) {
      toast.error("Failed to update storage.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            Gym Customer Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Onboard, inspect, suspend, and configure customer Gym accounts on FitCoach ERP
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenCreateModal(true)}
          sx={{ borderRadius: 2, bgcolor: "#2563EB", textTransform: "none" }}
        >
          Create / Onboard Gym
        </Button>
      </Stack>

      {/* Filter Bar */}
      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="subtitle2" color="text.secondary">
              Filter Status:
            </Typography>

            {["All", "Active", "Pending", "Suspended", "Trial"].map((st) => (
              <Chip
                key={st}
                label={st}
                clickable
                color={statusFilter === st ? "primary" : "default"}
                onClick={() => setStatusFilter(st)}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Table */}
      <Card sx={{ borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ p: 5, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Gym Code / Name</strong></TableCell>
                <TableCell><strong>Owner & Contact</strong></TableCell>
                <TableCell><strong>Subscription Plan</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Storage Limit</strong></TableCell>
                <TableCell><strong>Last Login</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {gyms.map((g) => (
                <TableRow key={g._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {g.gymName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {g.gymCode}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{g.ownerName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {g.email} | {g.phone}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={g.plan?.name || "Starter Plan"} size="small" variant="outlined" color="primary" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={g.status}
                      size="small"
                      color={
                        g.status === "Active"
                          ? "success"
                          : g.status === "Suspended"
                          ? "error"
                          : "warning"
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {(g.storageLimitBytes / (1024 * 1024 * 1024)).toFixed(1)} GB
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {g.lastLoginAt ? dayjs(g.lastLoginAt).format("DD MMM YYYY") : "Never"}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      {g.status === "Pending" && (
                        <Tooltip title="Approve Gym">
                          <IconButton size="small" color="success" onClick={() => handleApprove(g._id)}>
                            <ApproveIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {g.status === "Active" ? (
                        <Tooltip title="Suspend Account">
                          <IconButton size="small" color="warning" onClick={() => handleSuspend(g._id)}>
                            <SuspendIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <Tooltip title="Activate Account">
                          <IconButton size="small" color="success" onClick={() => handleActivate(g._id)}>
                            <ActivateIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      <Tooltip title="Adjust Cloud Storage Quota">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => {
                            setSelectedGym(g);
                            setStorageLimitGB(g.storageLimitBytes / (1024 * 1024 * 1024));
                            setOpenStorageModal(true);
                          }}
                        >
                          <StorageIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Deactivate Gym">
                        <IconButton size="small" color="error" onClick={() => handleDelete(g._id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Onboard Gym Modal */}
      <Dialog open={openCreateModal} onClose={() => setOpenCreateModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Onboard New Customer Gym</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Gym Name"
              fullWidth
              value={newGymData.gymName}
              onChange={(e) => setNewGymData({ ...newGymData, gymName: e.target.value })}
            />
            <TextField
              label="Owner Full Name"
              fullWidth
              value={newGymData.ownerName}
              onChange={(e) => setNewGymData({ ...newGymData, ownerName: e.target.value })}
            />
            <TextField
              label="Email Address"
              fullWidth
              type="email"
              value={newGymData.email}
              onChange={(e) => setNewGymData({ ...newGymData, email: e.target.value })}
            />
            <TextField
              label="Phone Number"
              fullWidth
              value={newGymData.phone}
              onChange={(e) => setNewGymData({ ...newGymData, phone: e.target.value })}
            />
            <TextField
              label="Initial Gym Admin Password"
              fullWidth
              type="password"
              value={newGymData.adminPassword}
              onChange={(e) => setNewGymData({ ...newGymData, adminPassword: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="City"
                fullWidth
                value={newGymData.city}
                onChange={(e) => setNewGymData({ ...newGymData, city: e.target.value })}
              />
              <TextField
                label="State"
                fullWidth
                value={newGymData.state}
                onChange={(e) => setNewGymData({ ...newGymData, state: e.target.value })}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreateModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateGym} sx={{ bgcolor: "#2563EB" }}>
            Onboard Gym Customer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Adjust Storage Modal */}
      <Dialog open={openStorageModal} onClose={() => setOpenStorageModal(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Adjust Cloud Storage Quota</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Set cloud storage limit in GB for <strong>{selectedGym?.gymName}</strong>:
          </Typography>
          <TextField
            label="Storage Limit (GB)"
            type="number"
            fullWidth
            value={storageLimitGB}
            onChange={(e) => setStorageLimitGB(Number(e.target.value))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStorageModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveStorageQuota}>
            Save Storage Quota
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GymsPage;
