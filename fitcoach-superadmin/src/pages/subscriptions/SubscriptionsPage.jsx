import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  Grid,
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
  CircularProgress,
  Divider,
} from "@mui/material";

import {
  Add as AddIcon,
  CardMembership as PlanIcon,
  Autorenew as RenewIcon,
  Upgrade as UpgradeIcon,
} from "@mui/icons-material";

import {
  getPlans,
  createPlan,
  getSubscriptions,
  renewSubscription,
  changeSubscriptionPlan,
} from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const SubscriptionsPage = () => {
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Plan Modal State
  const [openPlanModal, setOpenPlanModal] = useState(false);
  const [newPlan, setNewPlan] = useState({
    name: "",
    code: "STARTER",
    price: 2999,
    billingCycle: "monthly",
    maxBranches: 1,
    maxEmployees: 5,
    maxMembers: 100,
    storageLimitGB: 5,
    backupFrequency: "daily",
    features: "Multi-branch POS, Member Portal, Basic Reports",
  });

  // Renew / Upgrade Modal State
  const [openRenewModal, setOpenRenewModal] = useState(false);
  const [selectedGymId, setSelectedGymId] = useState("");
  const [renewDays, setRenewDays] = useState(30);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plansRes, subsRes] = await Promise.all([getPlans(), getSubscriptions()]);
      if (plansRes.success) setPlans(plansRes.data);
      if (subsRes.success) setSubscriptions(subsRes.data);
    } catch (error) {
      toast.error("Failed to load subscription data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePlan = async () => {
    try {
      const featureArr = newPlan.features.split(",").map((f) => f.trim());
      const res = await createPlan({ ...newPlan, features: featureArr });
      if (res.success) {
        toast.success("SaaS Subscription Plan created.");
        setOpenPlanModal(false);
        loadData();
      }
    } catch (error) {
      toast.error("Failed to create plan.");
    }
  };

  const handleRenew = async () => {
    try {
      const res = await renewSubscription(selectedGymId, Number(renewDays));
      if (res.success) {
        toast.success("Gym Subscription renewed successfully.");
        setOpenRenewModal(false);
        loadData();
      }
    } catch (error) {
      toast.error("Failed to renew subscription.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            Subscription & Plan Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configure FitCoach SaaS pricing tiers and manage customer gym subscription lifecycles
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenPlanModal(true)}
          sx={{ borderRadius: 2, bgcolor: "#2563EB", textTransform: "none" }}
        >
          Create New Plan Tier
        </Button>
      </Stack>

      {/* SaaS Plan Tiers Matrix */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Available FitCoach ERP SaaS Plans
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {plans.map((p) => (
          <Grid item xs={12} sm={6} md={3} key={p._id}>
            <Card sx={{ borderRadius: 3, height: "100%", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", borderTop: "4px solid #2563EB" }}>
              <CardContent>
                <Chip label={p.code} size="small" color="primary" sx={{ mb: 1 }} />
                <Typography variant="h5" fontWeight={800}>
                  {p.name}
                </Typography>
                <Typography variant="h4" fontWeight={800} color="primary" sx={{ my: 1 }}>
                  ₹{p.price.toLocaleString()} <Typography component="span" variant="caption" color="text.secondary">/ {p.billingCycle}</Typography>
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1} sx={{ fontSize: 13, color: "#475569" }}>
                  <Box>🏢 <strong>{p.maxBranches < 0 ? "Unlimited" : p.maxBranches}</strong> Branches</Box>
                  <Box>👥 <strong>{p.maxEmployees}</strong> Employees</Box>
                  <Box>🏋️ <strong>{p.maxMembers}</strong> Max Members</Box>
                  <Box>☁️ <strong>{p.storageLimitGB} GB</strong> Storage</Box>
                  <Box>💾 <strong>{p.backupFrequency}</strong> Backups</Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Customer Gym Subscriptions Table */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Active Customer Gym Subscriptions
      </Typography>
      <Card sx={{ borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Customer Gym</strong></TableCell>
                <TableCell><strong>Current Plan</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Start Date</strong></TableCell>
                <TableCell><strong>End Date</strong></TableCell>
                <TableCell><strong>Price Paid</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subscriptions.map((sub) => (
                <TableRow key={sub._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {sub.gym?.gymName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {sub.gym?.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={sub.plan?.name || "Starter Plan"} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={sub.status}
                      size="small"
                      color={sub.status === "Active" ? "success" : "warning"}
                    />
                  </TableCell>
                  <TableCell>{dayjs(sub.startDate).format("DD MMM YYYY")}</TableCell>
                  <TableCell>{dayjs(sub.endDate).format("DD MMM YYYY")}</TableCell>
                  <TableCell>₹{sub.pricePaid?.toLocaleString()}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      startIcon={<RenewIcon />}
                      onClick={() => {
                        setSelectedGymId(sub.gym?._id);
                        setOpenRenewModal(true);
                      }}
                    >
                      Renew
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Create Plan Modal */}
      <Dialog open={openPlanModal} onClose={() => setOpenPlanModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Create SaaS Subscription Plan</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Plan Name"
              fullWidth
              value={newPlan.name}
              onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
            />
            <TextField
              select
              label="Plan Code Tier"
              fullWidth
              value={newPlan.code}
              onChange={(e) => setNewPlan({ ...newPlan, code: e.target.value })}
            >
              <MenuItem value="STARTER">Starter</MenuItem>
              <MenuItem value="PROFESSIONAL">Professional</MenuItem>
              <MenuItem value="ENTERPRISE">Enterprise</MenuItem>
              <MenuItem value="CUSTOM">Custom</MenuItem>
            </TextField>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Price (INR)"
                type="number"
                fullWidth
                value={newPlan.price}
                onChange={(e) => setNewPlan({ ...newPlan, price: Number(e.target.value) })}
              />
              <TextField
                select
                label="Billing Cycle"
                fullWidth
                value={newPlan.billingCycle}
                onChange={(e) => setNewPlan({ ...newPlan, billingCycle: e.target.value })}
              >
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="yearly">Yearly</MenuItem>
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Max Branches (-1 for unlimited)"
                type="number"
                fullWidth
                value={newPlan.maxBranches}
                onChange={(e) => setNewPlan({ ...newPlan, maxBranches: Number(e.target.value) })}
              />
              <TextField
                label="Max Members"
                type="number"
                fullWidth
                value={newPlan.maxMembers}
                onChange={(e) => setNewPlan({ ...newPlan, maxMembers: Number(e.target.value) })}
              />
            </Stack>
            <TextField
              label="Storage Limit (GB)"
              type="number"
              fullWidth
              value={newPlan.storageLimitGB}
              onChange={(e) => setNewPlan({ ...newPlan, storageLimitGB: Number(e.target.value) })}
            />
            <TextField
              label="Features (comma separated)"
              fullWidth
              multiline
              rows={2}
              value={newPlan.features}
              onChange={(e) => setNewPlan({ ...newPlan, features: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPlanModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreatePlan} sx={{ bgcolor: "#2563EB" }}>
            Save Plan Tier
          </Button>
        </DialogActions>
      </Dialog>

      {/* Renew Subscription Modal */}
      <Dialog open={openRenewModal} onClose={() => setOpenRenewModal(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Renew Customer Gym Subscription</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1, minWidth: 300 }}>
            <TextField
              label="Extension Duration (Days)"
              type="number"
              fullWidth
              value={renewDays}
              onChange={(e) => setRenewDays(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRenewModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleRenew} sx={{ bgcolor: "#2563EB" }}>
            Process Renewal & Invoice
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SubscriptionsPage;
