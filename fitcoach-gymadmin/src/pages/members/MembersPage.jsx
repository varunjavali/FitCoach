import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Stack,
  Button,
  TextField,
  MenuItem,
  Avatar,
  Tooltip,
  IconButton,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  InputAdornment,
  Drawer,
  Divider,
  CircularProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Block as SuspendIcon,
  LockReset as ResetPassIcon,
  Person as PersonIcon,
  GridView as GridViewIcon,
  Assignment as PlanIcon,
} from "@mui/icons-material";
import {
  getMembers,
  createMember,
  updateMember,
  deleteMember,
  updateMemberStatus,
  resetMemberPassword,
  getMemberById,
  getBranches,
  createMembership,
  getTrainers,
} from "../../services/gymAdminService";
import { getMembershipPlans } from "../../services/membershipPlanService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import { formatDate, initials, formatCurrency } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import dayjs from "dayjs";


const GENDERS = ["Male", "Female", "Other"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  gender: "Male",
  dateOfBirth: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  bloodGroup: "",
  allergies: "",
  medicalNotes: "",
  height: "",
  weight: "",
  fitnessGoal: "General Fitness",
  branch: "",
  assignedTrainer: "",
  bankDetails: { bankName: "", accountNumber: "", ifscCode: "", accountHolderName: "" },
};

const emptyUser = {
  _id: "",
  memberCode: "",
  fullName: "Member",
  email: "",
  phone: "",
  gender: "Male",
  bloodGroup: "",
  status: "Active",
  createdAt: null,
  gym: {},
  branch: { branchName: "" },
  currentMembership: null,
  height: 0,
  weight: 0,
  bmi: 0,
  fitnessGoal: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  allergies: "",
  medicalNotes: "",
  joiningDate: null,
  lastVisit: null,
  totalVisits: 0,
  membershipPlanId: "",
  paidAmount: "",
};

const MembersPage = () => {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [openForm, setOpenForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [selectedId, setSelectedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState("");
  const [profile, setProfile] = useState(emptyUser);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [branches, setBranches] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);

  // Assign Plan State
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignForm, setAssignForm] = useState({ membershipPlanId: "", paidAmount: "" });
  const [assigning, setAssigning] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        search,
      };
      if (statusFilter) params.status = statusFilter;
      if (genderFilter) params.gender = genderFilter;
      const res = await getMembers(params);
      if (res.success) {
        setRows(res.data);
        setTotal(res.total || 0);
      }
    } catch {
      toast.error("Failed to load members.");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, statusFilter, genderFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const loadBranches = useCallback(async () => {
    try {
      const res = await getBranches();
      const list = res.success ? res.data || [] : [];
      setBranches(list);
      // Auto-select the first available branch so the user isn't forced to pick one manually.
      if (list.length) {
        setForm((f) => (f.branch ? f : { ...f, branch: list[0]._id }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  const loadPlans = useCallback(async () => {
    try {
      const res = await getMembershipPlans({ status: "Active" });
      if (res.success) setPlans(res.data || []);
    } catch {
      /* ignore */
    }
  }, []);

  const loadTrainers = useCallback(async () => {
    try {
      const res = await getTrainers();
      if (res.success) setTrainers(res.data || []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadBranches();
    loadPlans();
    loadTrainers();
  }, [loadBranches, loadPlans, loadTrainers]);

  const openCreate = () => {
    setEditMode(false);
    setSelectedId(null);
    setForm(emptyForm);
    loadBranches();
    setOpenForm(true);
  };

  const openEdit = (member) => {
    setEditMode(true);
    setSelectedId(member._id);
    setForm({
      firstName: member.firstName || "",
      lastName: member.lastName || "",
      email: member.email || "",
      phone: member.phone || "",
      gender: member.gender || "Male",
      dateOfBirth: member.dateOfBirth ? dayjs(member.dateOfBirth).format("YYYY-MM-DD") : "",
      address: member.address || "",
      city: member.city || "",
      state: member.state || "",
      pincode: member.pincode || "",
      emergencyContactName: member.emergencyContactName || "",
      emergencyContactPhone: member.emergencyContactPhone || "",
      bloodGroup: member.bloodGroup || "",
      allergies: member.allergies || "",
      medicalNotes: member.medicalNotes || "",
      height: member.height || "",
      weight: member.weight || "",
      fitnessGoal: member.fitnessGoal || "General Fitness",
      branch: member.branch?._id || member.branch || "",
      assignedTrainer: member.assignedTrainer?._id || member.assignedTrainer || "",
      bankDetails: {
        accountHolderName: member.bankDetails?.accountHolderName || "",
        bankName: member.bankDetails?.bankName || "",
        accountNumber: member.bankDetails?.accountNumber || "",
        ifscCode: member.bankDetails?.ifscCode || "",
      },
    });
    loadBranches();
    setOpenForm(true);
  };

  const handleSave = async () => {
    if (!form.firstName || !form.phone) {
      toast.error("First name and phone are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form };
      if (payload.dateOfBirth) {
        payload.dateOfBirth = dayjs(payload.dateOfBirth).toISOString();
      }
      const res = editMode
        ? await updateMember(selectedId, payload)
        : await createMember(payload);
      if (res.success) {
        toast.success(editMode ? "Member updated." : "Member registered.");
        setOpenForm(false);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await deleteMember(deleteTarget);
      if (res.success) {
        toast.success("Member deleted.");
        setDeleteTarget(null);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const handleAssignPlan = async () => {
    if (!assignForm.membershipPlanId) {
      toast.error("Please select a plan.");
      return;
    }
    setAssigning(true);
    try {
      const plan = plans.find((p) => p._id === assignForm.membershipPlanId);
      const member = assignTarget;
      const cost = plan ? plan.price + plan.admissionFee + plan.tax : 0;

      const payload = {
        member: member._id,
        membershipPlan: plan._id,
        gym: member.gym?._id || member.gym,
        branch: member.branch?._id || member.branch,
        startDate: dayjs().toISOString(),
        paidAmount: Number(assignForm.paidAmount || cost),
        admissionFee: Number(plan.admissionFee || 0),
        membershipFee: Number(plan.price || 0),
        tax: Number(plan.tax || 0),
      };

      const res = await createMembership(payload);
      if (res.success) {
        toast.success("Plan assigned successfully.");
        setAssignTarget(null);
        setAssignForm({ membershipPlanId: "", paidAmount: "" });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to assign plan.");
    } finally {
      setAssigning(false);
    }
  };


  const handleSuspend = async () => {
    try {
      const res = await updateMemberStatus(suspendTarget, "Suspended");
      if (res.success) {
        toast.success("Member suspended.");
        setSuspendTarget(null);
        load();
      }
    } catch {
      toast.error("Failed to suspend member.");
    }
  };

  const handleResetPassword = async () => {
    if (!resetPassword) {
      toast.error("Enter a new password.");
      return;
    }
    try {
      const res = await resetMemberPassword(resetTarget, resetPassword);
      if (res.success) {
        toast.success("Password reset.");
        setResetTarget(null);
        setResetPassword("");
      }
    } catch {
      toast.error("Failed to reset password.");
    }
  };

  const openProfile = async (id) => {
    setProfileOpen(true);
    setProfileLoading(true);
    try {
      const res = await getMemberById(id);
      if (res.success) setProfile(res.data);
    } catch {
      toast.error("Failed to load member profile.");
      setProfileOpen(false);
    } finally {
      setProfileLoading(false);
    }
  };

  const exportColumns = [
    { key: "memberCode", label: "Member Code" },
    { key: "fullName", label: "Name", accessor: (r) => r.fullName || `${r.firstName || ""} ${r.lastName || ""}`.trim() },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "gender", label: "Gender" },
    { key: "bloodGroup", label: "Blood Group" },
    { key: "status", label: "Status" },
    { key: "createdAt", label: "Joined", accessor: (r) => formatDate(r.createdAt, "DD/MM/YYYY") },
  ];

  const columns = [
    {
      key: "member",
      label: "Member",
      nowrap: true,
      render: (r) => (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar sx={{ bgcolor: "#10B981", width: 36, height: 36, fontSize: 14, fontWeight: 700 }}>
            {initials(r.fullName || r.firstName)}
          </Avatar>
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              {r.fullName || `${r.firstName || ""} ${r.lastName || ""}`.trim()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {r.memberCode}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    { key: "phone", label: "Phone", nowrap: true },
    { key: "gender", label: "Gender" },
    { key: "bloodGroup", label: "Blood Group" },
    { key: "joined", label: "Joined", nowrap: true, render: (r) => formatDate(r.createdAt) },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      nowrap: true,
      render: (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <Tooltip title="View Profile">
            <IconButton size="small" onClick={() => openProfile(r._id)}>
              <ViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          {hasPermission("MEMBER_UPDATE") && (
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => openEdit(r)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("MEMBERSHIP_CREATE") && (
            <Tooltip title="Assign Plan">
              <IconButton size="small" color="primary" onClick={() => {
                setAssignTarget(r);
                setAssignForm({ membershipPlanId: "", paidAmount: "" });
              }}>
                <PlanIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("MEMBER_UPDATE") && (
            <Tooltip title="Suspend">
              <IconButton size="small" color="warning" onClick={() => setSuspendTarget(r._id)}>
                <SuspendIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("MEMBER_UPDATE") && (
            <Tooltip title="Reset Password">
              <IconButton size="small" color="info" onClick={() => setResetTarget(r._id)}>
                <ResetPassIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("MEMBER_DELETE") && (
            <Tooltip title="Delete">
              <IconButton size="small" color="error" onClick={() => setDeleteTarget(r._id)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      ),
    },
  ];

  const toolbar = (
    <SearchToolbar
      search={search}
      onSearchChange={(v) => {
        setSearch(v);
        setPage(0);
      }}
      placeholder="Search members by name, phone, email, or code..."
    >
      <TextField
        select
        size="small"
        label="Status"
        value={statusFilter}
        onChange={(e) => {
          setStatusFilter(e.target.value);
          setPage(0);
        }}
        sx={{ minWidth: 130 }}
      >
        <MenuItem value="">All</MenuItem>
        <MenuItem value="Active">Active</MenuItem>
        <MenuItem value="Inactive">Inactive</MenuItem>
        <MenuItem value="Expired">Expired</MenuItem>
        <MenuItem value="Suspended">Suspended</MenuItem>
        <MenuItem value="Freeze">Freeze</MenuItem>
      </TextField>
      <TextField
        select
        size="small"
        label="Gender"
        value={genderFilter}
        onChange={(e) => {
          setGenderFilter(e.target.value);
          setPage(0);
        }}
        sx={{ minWidth: 120 }}
      >
        <MenuItem value="">All</MenuItem>
        {GENDERS.map((g) => (
          <MenuItem key={g} value={g}>{g}</MenuItem>
        ))}
      </TextField>
      <ExportButton rows={rows} columns={exportColumns} filename="members" title="Members Report" subtitle={`Generated ${dayjs().format("DD MMM YYYY HH:mm")}`} />
    </SearchToolbar>
  );

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        title="Member Management"
        subtitle="Manage gym members, profiles, medical info, memberships, and attendance history"
        actions={
          hasPermission("MEMBER_CREATE") ? (
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate} sx={{ bgcolor: "#10B981" }}>
              Register Member
            </Button>
          ) : null
        }
      />

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        toolbar={toolbar}
        page={page}
        rowsPerPage={rowsPerPage}
        total={total}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        emptyTitle="No members found"
        emptyDescription="Add your first member to get started with FitCoach ERP."
        emptyActionText="Register Member"
        onEmptyAction={openCreate}
        emptyIcon={<PersonIcon />}
      />

      {/* Create / Edit Dialog */}
      <Dialog open={openForm} onClose={() => !saving && setOpenForm(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editMode ? "Edit Member" : "Register New Member"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField label="First Name *" fullWidth size="small" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Last Name" fullWidth size="small" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Email" fullWidth size="small" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Phone *" fullWidth size="small" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select label="Branch *" fullWidth size="small" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                <MenuItem value="">Select Branch</MenuItem>
                {branches.map((b) => (
                  <MenuItem key={b._id} value={b._id}>{b.branchName}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select label="Assigned Trainer" fullWidth size="small" value={form.assignedTrainer} onChange={(e) => setForm({ ...form, assignedTrainer: e.target.value })}>
                <MenuItem value="">None</MenuItem>
                {trainers.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.fullName || `${t.firstName} ${t.lastName}`.trim()}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select label="Gender" fullWidth size="small" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                {GENDERS.map((g) => (
                  <MenuItem key={g} value={g}>{g}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select label="Blood Group" fullWidth size="small" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                <MenuItem value="">None</MenuItem>
                {BLOOD_GROUPS.map((bg) => (
                  <MenuItem key={bg} value={bg}>{bg}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Date of Birth" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select label="Fitness Goal" fullWidth size="small" value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}>
                {["Weight Loss", "Weight Gain", "Muscle Building", "General Fitness", "Bodybuilding", "Strength", "Other"].map((g) => (
                  <MenuItem key={g} value={g}>{g}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Height (cm)" type="number" fullWidth size="small" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Weight (kg)" type="number" fullWidth size="small" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Pincode" fullWidth size="small" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Address" fullWidth size="small" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="City" fullWidth size="small" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="State" fullWidth size="small" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Emergency Phone" fullWidth size="small" value={form.emergencyContactPhone} onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Allergies" fullWidth size="small" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Medical Notes" fullWidth size="small" multiline rows={2} value={form.medicalNotes} onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })} />
            </Grid>

            {/* Assign Membership Plan (Create only) */}
            {!editMode && (
              <>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 1, mb: 0.5 }}>
                    Assign Membership Plan (Optional)
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField select label="Membership Plan" fullWidth size="small" value={form.membershipPlanId} onChange={(e) => setForm({ ...form, membershipPlanId: e.target.value })}>
                    <MenuItem value="">None</MenuItem>
                    {plans.map((p) => (
                      <MenuItem key={p._id} value={p._id}>{p.planName} - {formatCurrency(p.price)}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                {form.membershipPlanId && (
                  <Grid item xs={12} sm={6}>
                    <TextField label="Amount Paid Now" type="number" fullWidth size="small" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} />
                  </Grid>
                )}
              </>
            )}

            {/* Bank Details */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 1, mb: 0.5 }}>
                Bank Details
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Account Holder Name" fullWidth size="small" value={form.bankDetails.accountHolderName} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, accountHolderName: e.target.value } })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Bank Name" fullWidth size="small" value={form.bankDetails.bankName} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, bankName: e.target.value } })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Account Number" fullWidth size="small" value={form.bankDetails.accountNumber} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, accountNumber: e.target.value } })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="IFSC Code" fullWidth size="small" value={form.bankDetails.ifscCode} onChange={(e) => setForm({ ...form, bankDetails: { ...form.bankDetails, ifscCode: e.target.value } })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForm(false)} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ bgcolor: "#10B981" }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : editMode ? "Update Member" : "Register Member"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Plan Modal */}
      <Dialog open={Boolean(assignTarget)} onClose={() => !assigning && setAssignTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Assign Membership Plan</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Assign a new membership plan to <strong>{assignTarget?.fullName || assignTarget?.firstName}</strong>.
            </Typography>
            <TextField select label="Select Plan" fullWidth value={assignForm.membershipPlanId} onChange={(e) => setAssignForm({ ...assignForm, membershipPlanId: e.target.value })}>
              <MenuItem value="">-- Select a Plan --</MenuItem>
              {plans.map((p) => (
                <MenuItem key={p._id} value={p._id}>{p.planName} - {formatCurrency(p.price)}</MenuItem>
              ))}
            </TextField>
            {assignForm.membershipPlanId && (
              <TextField label="Amount Paid Now" type="number" fullWidth value={assignForm.paidAmount} onChange={(e) => setAssignForm({ ...assignForm, paidAmount: e.target.value })} helperText="Leave empty to mark as fully paid" />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button onClick={() => setAssignTarget(null)} color="inherit" disabled={assigning}>Cancel</Button>
          <Button variant="contained" onClick={handleAssignPlan} disabled={assigning} sx={{ bgcolor: "#10B981" }}>
            {assigning ? <CircularProgress size={20} /> : "Assign Plan"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile Drawer */}
      <Drawer anchor="right" open={profileOpen} onClose={() => setProfileOpen(false)} PaperProps={{ sx: { width: { xs: "100%", sm: 420 } } }}>
        <Box sx={{ p: 3 }}>
          {profileLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress sx={{ color: "#10B981" }} />
            </Box>
          ) : (
            <>
              <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                <Avatar sx={{ bgcolor: "#10B981", width: 64, height: 64, fontSize: 24, fontWeight: 700 }}>
                  {initials(profile.fullName || profile.firstName)}
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {profile.fullName || `${profile.firstName || ""} ${profile.lastName || ""}`.trim()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {profile.memberCode}
                  </Typography>
                </Box>
              </Stack>
              <StatusChip status={profile.status} />
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={1.5}>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Phone</Typography><Typography variant="body2" fontWeight={600}>{profile.phone}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Email</Typography><Typography variant="body2" fontWeight={600}>{profile.email || "—"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Gender</Typography><Typography variant="body2" fontWeight={600}>{profile.gender}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Blood Group</Typography><Typography variant="body2" fontWeight={600}>{profile.bloodGroup || "—"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">BMI</Typography><Typography variant="body2" fontWeight={600}>{profile.bmi || "—"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Fitness Goal</Typography><Typography variant="body2" fontWeight={600}>{profile.fitnessGoal || "—"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Branch</Typography><Typography variant="body2" fontWeight={600}>{profile.branch?.branchName || "—"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Assigned Trainer</Typography><Typography variant="body2" fontWeight={600}>{profile.assignedTrainer?.fullName || profile.assignedTrainer?.firstName || "—"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Joined</Typography><Typography variant="body2" fontWeight={600}>{formatDate(profile.joiningDate)}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total Visits</Typography><Typography variant="body2" fontWeight={600}>{profile.totalVisits || 0}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Last Visit</Typography><Typography variant="body2" fontWeight={600}>{profile.lastVisit ? formatDate(profile.lastVisit) : "—"}</Typography></Grid>
                {(profile.address || profile.city) && (
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary">Address</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {[profile.address, profile.city, profile.state].filter(Boolean).join(", ")}
                    </Typography>
                  </Grid>
                )}
                {(profile.allergies || profile.medicalNotes) && (
                  <>
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">Allergies</Typography>
                      <Typography variant="body2" fontWeight={600}>{profile.allergies || "—"}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">Medical Notes</Typography>
                      <Typography variant="body2" fontWeight={600}>{profile.medicalNotes || "—"}</Typography>
                    </Grid>
                  </>
                )}
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">Emergency Contact</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {profile.emergencyContactName || "—"} {profile.emergencyContactPhone ? `(${profile.emergencyContactPhone})` : ""}
                  </Typography>
                </Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              {profile.currentMembership ? (
                <Typography variant="body2">
                  <strong>Membership:</strong> {profile.currentMembership.membershipNumber || "—"} —{" "}
                  <StatusChip status={profile.currentMembership.status} />
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No active membership
                </Typography>
              )}
            </>
          )}
        </Box>
      </Drawer>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete member?"
        message="This will soft-delete the member. This action cannot be undone."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Suspend Confirm */}
      <ConfirmDialog
        open={!!suspendTarget}
        title="Suspend member?"
        message="The member will not be able to access the member app or check in while suspended."
        confirmText="Suspend"
        color="warning"
        onConfirm={handleSuspend}
        onCancel={() => setSuspendTarget(null)}
      />

      {/* Reset Password Dialog */}
      <Dialog open={!!resetTarget} onClose={() => setResetTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Reset Member Password</DialogTitle>
        <DialogContent>
          <TextField
            label="New Password"
            fullWidth
            size="small"
            sx={{ mt: 1 }}
            value={resetPassword}
            onChange={(e) => setResetPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleResetPassword();
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetTarget(null)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: "#10B981" }} onClick={handleResetPassword}>
            Reset Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MembersPage;