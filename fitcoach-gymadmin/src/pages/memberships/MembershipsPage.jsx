import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Stack,
  Button,
  TextField,
  MenuItem,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  CircularProgress,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
} from "@mui/material";
import {
  Add as AddIcon,
  Autorenew as RenewIcon,
  AcUnit as FreezeIcon,
  PlayArrow as UnfreezeIcon,
  Block as CancelIcon,
  CardMembership as MembershipIcon,
  Assignment as PlanIcon,
} from "@mui/icons-material";
import {
  getMemberships,
  renewMembership,
  freezeMembership,
  unfreezeMembership,
  cancelMembership,
} from "../../services/gymAdminService";
import {
  getMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  deleteMembershipPlan,
} from "../../services/membershipPlanService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import { formatDate, formatCurrency } from "../../utils/formatters";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import { useAuth } from "../../context/AuthContext";

const MembershipsPage = () => {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState(0);

  // Memberships State
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  // Plans State
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansSearch, setPlansSearch] = useState("");
  const [planFormOpen, setPlanFormOpen] = useState(false);
  const [editPlanId, setEditPlanId] = useState(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [planForm, setPlanForm] = useState({
    planName: "",
    durationInDays: "",
    price: "",
    admissionFee: "0",
    tax: "0",
    description: "",
    status: "Active",
  });
  const [deletePlanId, setDeletePlanId] = useState(null);

  // Actions State
  const [freezeTarget, setFreezeTarget] = useState(null);
  const [freezeForm, setFreezeForm] = useState({ freezeReason: "", freezeStartDate: dayjs().format("YYYY-MM-DD"), freezeEndDate: "" });
  const [unfreezeTarget, setUnfreezeTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [renewTarget, setRenewTarget] = useState(null);

  const loadMemberships = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: page + 1, limit: rowsPerPage, search };
      if (statusFilter) params.status = statusFilter;
      if (paymentFilter) params.paymentStatus = paymentFilter;
      const res = await getMemberships(params);
      if (res.success) {
        setRows(res.data);
        setTotal(res.totalRecords || 0);
      }
    } catch {
      toast.error("Failed to load memberships.");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, statusFilter, paymentFilter]);

  const loadPlans = useCallback(async () => {
    setPlansLoading(true);
    try {
      const res = await getMembershipPlans({ search: plansSearch });
      if (res.success) {
        setPlans(res.data);
      }
    } catch {
      toast.error("Failed to load plans.");
    } finally {
      setPlansLoading(false);
    }
  }, [plansSearch]);

  useEffect(() => {
    if (tab === 0) loadMemberships();
    else loadPlans();
  }, [tab, loadMemberships, loadPlans]);

  // --- Plan Handlers ---
  const handleOpenPlanCreate = () => {
    setEditPlanId(null);
    setPlanForm({ planName: "", durationInDays: "", price: "", admissionFee: "0", tax: "0", description: "", status: "Active" });
    setPlanFormOpen(true);
  };

  const handleOpenPlanEdit = (plan) => {
    setEditPlanId(plan._id);
    setPlanForm({
      planName: plan.planName,
      durationInDays: plan.durationInDays,
      price: plan.price,
      admissionFee: plan.admissionFee || "0",
      tax: plan.tax || "0",
      description: plan.description || "",
      status: plan.status,
    });
    setPlanFormOpen(true);
  };

  const handleSavePlan = async () => {
    if (!planForm.planName || !planForm.durationInDays || !planForm.price) {
      toast.error("Name, duration, and price are required.");
      return;
    }
    setSavingPlan(true);
    try {
      const payload = {
        ...planForm,
        durationInDays: Number(planForm.durationInDays),
        price: Number(planForm.price),
        admissionFee: Number(planForm.admissionFee),
        tax: Number(planForm.tax),
      };
      const res = editPlanId ? await updateMembershipPlan(editPlanId, payload) : await createMembershipPlan(payload);
      if (res.success) {
        toast.success(editPlanId ? "Plan updated." : "Plan created.");
        setPlanFormOpen(false);
        loadPlans();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save plan.");
    } finally {
      setSavingPlan(false);
    }
  };

  const handleDeletePlan = async () => {
    try {
      const res = await deleteMembershipPlan(deletePlanId);
      if (res.success) {
        toast.success("Plan deleted.");
        setDeletePlanId(null);
        loadPlans();
      }
    } catch (err) {
      toast.error("Failed to delete plan.");
    }
  };

  // --- Membership Handlers ---
  const handleRenew = async () => {
    try {
      const res = await renewMembership(renewTarget, {});
      if (res.success) {
        toast.success("Membership renewed.");
        setRenewTarget(null);
        loadMemberships();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Renewal failed.");
    }
  };

  const handleFreeze = async () => {
    if (!freezeForm.freezeEndDate) {
      toast.error("Freeze end date is required.");
      return;
    }
    try {
      const res = await freezeMembership(freezeTarget, {
        freezeReason: freezeForm.freezeReason,
        freezeStartDate: dayjs(freezeForm.freezeStartDate).toISOString(),
        freezeEndDate: dayjs(freezeForm.freezeEndDate).toISOString(),
      });
      if (res.success) {
        toast.success("Membership frozen.");
        setFreezeTarget(null);
        setFreezeForm({ freezeReason: "", freezeStartDate: dayjs().format("YYYY-MM-DD"), freezeEndDate: "" });
        loadMemberships();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Freeze failed.");
    }
  };

  const handleUnfreeze = async () => {
    try {
      const res = await unfreezeMembership(unfreezeTarget);
      if (res.success) {
        toast.success("Membership unfrozen.");
        setUnfreezeTarget(null);
        loadMemberships();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Unfreeze failed.");
    }
  };

  const handleCancel = async () => {
    try {
      const res = await cancelMembership(cancelTarget);
      if (res.success) {
        toast.success("Membership cancelled.");
        setCancelTarget(null);
        loadMemberships();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancel failed.");
    }
  };

  const exportColumns = [
    { key: "membershipNumber", label: "Number" },
    { key: "member", label: "Member", accessor: (r) => r.member?.fullName || "—" },
    { key: "plan", label: "Plan", accessor: (r) => r.membershipPlan?.planName || "—" },
    { key: "startDate", label: "Start", accessor: (r) => formatDate(r.startDate, "DD/MM/YYYY") },
    { key: "endDate", label: "End", accessor: (r) => formatDate(r.endDate, "DD/MM/YYYY") },
    { key: "totalAmount", label: "Total", accessor: (r) => r.totalAmount ?? 0 },
    { key: "paymentStatus", label: "Payment" },
    { key: "status", label: "Status" },
  ];

  const membershipColumns = [
    {
      key: "member",
      label: "Member",
      nowrap: true,
      render: (r) => (
        <Box>
          <Typography variant="subtitle2" fontWeight={700}>
            {r.member?.fullName || "—"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {r.membershipNumber}
          </Typography>
        </Box>
      ),
    },
    { key: "plan", label: "Plan", nowrap: true, render: (r) => r.membershipPlan?.planName || "—" },
    { key: "start", label: "Start", nowrap: true, render: (r) => formatDate(r.startDate) },
    { key: "end", label: "End", nowrap: true, render: (r) => formatDate(r.endDate) },
    { key: "amount", label: "Amount", nowrap: true, render: (r) => formatCurrency(r.totalAmount) },
    { key: "paymentStatus", label: "Payment", render: (r) => <StatusChip status={r.paymentStatus} /> },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      nowrap: true,
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          {r.status === "Active" && hasPermission("MEMBERSHIP_UPDATE") && (
            <>
              <Button size="small" onClick={() => setFreezeTarget(r._id)}>Freeze</Button>
              <Button size="small" color="error" onClick={() => setCancelTarget(r._id)}>Cancel</Button>
            </>
          )}
          {r.status === "Frozen" && hasPermission("MEMBERSHIP_UPDATE") && (
            <Button size="small" color="warning" onClick={() => setUnfreezeTarget(r._id)}>Unfreeze</Button>
          )}
          {r.status === "Expired" && hasPermission("MEMBERSHIP_UPDATE") && (
            <Button size="small" color="success" onClick={() => setRenewTarget(r._id)}>Renew</Button>
          )}
        </Stack>
      ),
    },
  ];

  const planColumns = [
    { key: "planName", label: "Plan Name", nowrap: true, render: (r) => <Typography fontWeight={700}>{r.planName}</Typography> },
    { key: "duration", label: "Duration", render: (r) => `${r.durationInDays} days` },
    { key: "price", label: "Price", render: (r) => formatCurrency(r.price) },
    { key: "admissionFee", label: "Admission Fee", render: (r) => formatCurrency(r.admissionFee) },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          {hasPermission("MEMBERSHIP_UPDATE") && <Button size="small" onClick={() => handleOpenPlanEdit(r)}>Edit</Button>}
          {hasPermission("MEMBERSHIP_DELETE") && <Button size="small" color="error" onClick={() => setDeletePlanId(r._id)}>Delete</Button>}
        </Stack>
      ),
    }
  ];

  const membershipToolbar = (
    <SearchToolbar
      search={search}
      onSearchChange={setSearch}
      placeholder="Search member name or membership number..."
    >
      <TextField select size="small" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ width: 140, bgcolor: "#fff" }}>
        <MenuItem value="">All Statuses</MenuItem>
        <MenuItem value="Active">Active</MenuItem>
        <MenuItem value="Expired">Expired</MenuItem>
        <MenuItem value="Frozen">Frozen</MenuItem>
        <MenuItem value="Cancelled">Cancelled</MenuItem>
      </TextField>
      <TextField select size="small" value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} sx={{ width: 140, bgcolor: "#fff" }}>
        <MenuItem value="">All Payments</MenuItem>
        <MenuItem value="Pending">Pending</MenuItem>
        <MenuItem value="Partial">Partial</MenuItem>
        <MenuItem value="Paid">Paid</MenuItem>
      </TextField>
      <ExportButton rows={rows} columns={exportColumns} filename="memberships" title="Memberships Report" subtitle={`Generated ${dayjs().format("DD MMM YYYY")}`} />
    </SearchToolbar>
  );

  const planToolbar = (
    <SearchToolbar
      search={plansSearch}
      onSearchChange={setPlansSearch}
      placeholder="Search plan name..."
    />
  );

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        title="Memberships & Plans"
        subtitle="Manage assigned memberships and configure gym membership plans."
        actions={
          tab === 1 && hasPermission("MEMBERSHIP_CREATE") ? (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenPlanCreate}
              sx={{ bgcolor: "#10B981", "&:hover": { bgcolor: "#059669" } }}
            >
              Add Membership Plan
            </Button>
          ) : null
        }
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} TabIndicatorProps={{ style: { backgroundColor: '#10B981' } }}>
          <Tab label="Assigned Memberships" sx={{ fontWeight: 600, '&.Mui-selected': { color: '#10B981' } }} />
          <Tab label="Membership Plans" sx={{ fontWeight: 600, '&.Mui-selected': { color: '#10B981' } }} />
        </Tabs>
      </Box>

      {tab === 0 && (
        <DataTable
          columns={membershipColumns}
          rows={rows}
          loading={loading}
          toolbar={membershipToolbar}
          pagination
          page={page}
          rowsPerPage={rowsPerPage}
          totalRows={total}
          onPageChange={setPage}
          onRowsPerPageChange={setRowsPerPage}
          emptyTitle="No assigned memberships found"
          emptyDescription="Memberships are automatically created when you add a new member with a selected plan."
          emptyIcon={<MembershipIcon />}
        />
      )}

      {tab === 1 && (
        <DataTable
          columns={planColumns}
          rows={plans}
          loading={plansLoading}
          toolbar={planToolbar}
          emptyTitle="No membership plans found"
          emptyDescription="Create a membership plan to allow members to subscribe."
          emptyActionText="Create Plan"
          onEmptyAction={handleOpenPlanCreate}
          emptyIcon={<PlanIcon />}
        />
      )}

      {/* Plan Form Modal */}
      <Dialog open={planFormOpen} onClose={() => !savingPlan && setPlanFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editPlanId ? "Edit Membership Plan" : "Create Membership Plan"}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Plan Name" fullWidth value={planForm.planName} onChange={(e) => setPlanForm({ ...planForm, planName: e.target.value })} required />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField label="Duration (Days)" type="number" fullWidth value={planForm.durationInDays} onChange={(e) => setPlanForm({ ...planForm, durationInDays: e.target.value })} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Total Price" type="number" fullWidth value={planForm.price} onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Admission Fee" type="number" fullWidth value={planForm.admissionFee} onChange={(e) => setPlanForm({ ...planForm, admissionFee: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select label="Status" fullWidth value={planForm.status} onChange={(e) => setPlanForm({ ...planForm, status: e.target.value })}>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </TextField>
              </Grid>
            </Grid>
            <TextField label="Description" fullWidth multiline rows={2} value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button onClick={() => setPlanFormOpen(false)} color="inherit" disabled={savingPlan}>Cancel</Button>
          <Button onClick={handleSavePlan} variant="contained" sx={{ bgcolor: "#10B981" }} disabled={savingPlan}>
            {savingPlan ? <CircularProgress size={20} /> : "Save Plan"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirmation Dialogs for Memberships */}
      <Dialog open={Boolean(freezeTarget)} onClose={() => setFreezeTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Freeze Membership</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField label="Reason for Freeze" fullWidth multiline rows={2} value={freezeForm.freezeReason} onChange={(e) => setFreezeForm({ ...freezeForm, freezeReason: e.target.value })} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField label="Start Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={freezeForm.freezeStartDate} onChange={(e) => setFreezeForm({ ...freezeForm, freezeStartDate: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="End Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={freezeForm.freezeEndDate} onChange={(e) => setFreezeForm({ ...freezeForm, freezeEndDate: e.target.value })} />
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setFreezeTarget(null)} color="inherit">Cancel</Button>
          <Button variant="contained" color="warning" onClick={handleFreeze}>Freeze Membership</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog open={Boolean(unfreezeTarget)} title="Unfreeze Membership" subtitle="Are you sure you want to unfreeze this membership now?" onConfirm={handleUnfreeze} onCancel={() => setUnfreezeTarget(null)} confirmText="Yes, Unfreeze" confirmColor="success" icon={<UnfreezeIcon />} />
      <ConfirmDialog open={Boolean(cancelTarget)} title="Cancel Membership" subtitle="Are you sure you want to cancel this membership? This cannot be undone easily." onConfirm={handleCancel} onCancel={() => setCancelTarget(null)} confirmText="Yes, Cancel" confirmColor="error" icon={<CancelIcon />} />
      <ConfirmDialog open={Boolean(renewTarget)} title="Renew Membership" subtitle="This will create a new active membership based on the previous plan details." onConfirm={handleRenew} onCancel={() => setRenewTarget(null)} confirmText="Yes, Renew" confirmColor="success" icon={<RenewIcon />} />
      <ConfirmDialog open={Boolean(deletePlanId)} title="Delete Membership Plan" subtitle="Are you sure you want to delete this membership plan? This won't affect members who are already assigned to it." onConfirm={handleDeletePlan} onCancel={() => setDeletePlanId(null)} confirmText="Delete" confirmColor="error" />
    </Box>
  );
};

export default MembershipsPage;