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
  Tooltip,
  IconButton,
  CircularProgress,
  Tabs,
  Tab,
} from "@mui/material";
import {
  Edit as EditIcon,
  ToggleOn as ActivateIcon,
  Business as BranchIcon,
  Send as SendIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";
import {
  getBranches,
  updateBranch,
  updateBranchStatus,
  createBranchRequest,
  getMyBranchRequests,
  cancelBranchRequest,
} from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import { formatDate } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import dayjs from "dayjs";


const emptyForm = {
  branchName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  openingTime: "06:00",
  closingTime: "22:00",
};

const BranchesPage = () => {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toggleTarget, setToggleTarget] = useState(null);

  // Branch Requests
  const [activeTab, setActiveTab] = useState(0); // 0 = Branches, 1 = Requests
  const [requestRows, setRequestRows] = useState([]);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestSearch, setRequestSearch] = useState("");
  const [requestStatusFilter, setRequestStatusFilter] = useState("");
  const [openRequestForm, setOpenRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    branchName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    openingTime: "06:00",
    closingTime: "22:00",
    reason: "",
    priority: "Medium",
  });
  const [requestSaving, setRequestSaving] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [viewRequest, setViewRequest] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBranches();
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (b) =>
              b.branchName?.toLowerCase().includes(q) ||
              b.branchCode?.toLowerCase().includes(q) ||
              b.city?.toLowerCase().includes(q) ||
              b.phone?.includes(q)
          );
        }
        if (statusFilter) {
          data = data.filter((b) => b.status === statusFilter);
        }
        setRows(data);
      }
    } catch {
      toast.error("Failed to load branches.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const loadRequests = useCallback(async () => {
    setRequestLoading(true);
    try {
      const res = await getMyBranchRequests({
        status: requestStatusFilter,
        search: requestSearch
      });
      if (res.success) {
        let data = res.data || [];
        if (requestSearch) {
          const q = requestSearch.toLowerCase();
          data = data.filter(
            (r) =>
              r.branchName?.toLowerCase().includes(q) ||
              r.requestedBy?.fullName?.toLowerCase().includes(q) ||
              r.status?.toLowerCase().includes(q)
          );
        }
        if (requestStatusFilter) {
          data = data.filter((r) => r.status === requestStatusFilter);
        }
        setRequestRows(data);
      }
    } catch {
      toast.error("Failed to load branch requests.");
    } finally {
      setRequestLoading(false);
    }
  }, [requestSearch, requestStatusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const openEdit = (b) => {
    setEditMode(true);
    setSelectedId(b._id);
    setForm({
      branchName: b.branchName || "",
      email: b.email || "",
      phone: b.phone || "",
      address: b.address || "",
      city: b.city || "",
      state: b.state || "",
      pincode: b.pincode || "",
      openingTime: b.openingTime || "06:00",
      closingTime: b.closingTime || "22:00",
    });
    setOpenForm(true);
  };

  const handleSave = async () => {
    if (!form.branchName) {
      toast.error("Branch name is required.");
      return;
    }
    setSaving(true);
    try {
      const res = await updateBranch(selectedId, form);
      if (res.success) {
        toast.success("Branch updated.");
        setOpenForm(false);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    const target = rows.find((b) => b._id === toggleTarget);
    const newStatus = target?.status === "Active" ? "Inactive" : "Active";
    try {
      const res = await updateBranchStatus(toggleTarget, newStatus);
      if (res.success) {
        toast.success(`Branch ${newStatus === "Active" ? "activated" : "deactivated"}.`);
        setToggleTarget(null);
        load();
      }
    } catch {
      toast.error("Failed to update branch status.");
    }
  };

  // Branch Request Functions
  const openRequestCreate = () => {
    setRequestForm({
      branchName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      openingTime: "06:00",
      closingTime: "22:00",
      reason: "",
      priority: "Medium",
    });
    setOpenRequestForm(true);
  };

  const handleRequestSave = async () => {
    if (!requestForm.branchName) {
      toast.error("Branch name is required.");
      return;
    }
    setRequestSaving(true);
    try {
      const res = await createBranchRequest(requestForm);
      if (res.success) {
        toast.success("Branch request submitted for approval.");
        setOpenRequestForm(false);
        loadRequests();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit request.");
    } finally {
      setRequestSaving(false);
    }
  };

  const handleViewRequest = (request) => {
    setViewRequest(request);
    setSelectedRequestId(request._id);
  };

  const handleCancelRequest = async (id) => {
    try {
      const res = await cancelBranchRequest(id);
      if (res.success) {
        toast.success("Branch request cancelled.");
        loadRequests();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel request.");
    }
  };

  const renderRequestName = (r) => (
    <Box>
      <Typography variant="subtitle2" fontWeight={700}>
        {r.branchName}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Requested by {r.requestedBy?.fullName || "Unknown"}
      </Typography>
    </Box>
  );

  const renderRequestActions = (r) => (
    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
      <Tooltip title="View Details">
        <IconButton size="small" onClick={() => handleViewRequest(r)}>
          <ViewIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {r.status === "Pending" && (
        <Tooltip title="Cancel Request">
          <IconButton
            size="small"
            color="error"
            onClick={() => handleCancelRequest(r._id)}
          >
            <SendIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );

  const requestColumns = [
    { key: "branch", label: "Branch", nowrap: true, render: renderRequestName },
    { key: "phone", label: "Phone", nowrap: true, render: (r) => r.phone || "—" },
    { key: "city", label: "City", nowrap: true, render: (r) => r.city || "—" },
    { key: "priority", label: "Priority", nowrap: true, render: (r) => <StatusChip status={r.priority} /> },
    { key: "requestedAt", label: "Requested", nowrap: true, render: (r) => formatDate(r.createdAt) },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { key: "actions", label: "Actions", align: "right", nowrap: true, render: renderRequestActions },
  ];

  const requestExportColumns = [
    { key: "branchName", label: "Branch Name" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "priority", label: "Priority" },
    { key: "status", label: "Status" },
    { key: "createdAt", label: "Requested At" },
  ];

  const requestToolbar = (
    <SearchToolbar
      search={requestSearch}
      onSearchChange={setRequestSearch}
      placeholder="Search requests by name, requester, or status..."
    >
      <TextField
        select
        size="small"
        label="Status"
        value={requestStatusFilter}
        onChange={(e) => setRequestStatusFilter(e.target.value)}
        sx={{ minWidth: 130 }}
      >
        <MenuItem value="">All</MenuItem>
        <MenuItem value="Pending">Pending</MenuItem>
        <MenuItem value="Approved">Approved</MenuItem>
        <MenuItem value="Rejected">Rejected</MenuItem>
        <MenuItem value="Cancelled">Cancelled</MenuItem>
      </TextField>
      <ExportButton rows={requestRows} columns={requestExportColumns} filename="branch-requests" title="Branch Requests Report" subtitle={`Generated ${dayjs().format("DD MMM YYYY HH:mm")}`} />
    </SearchToolbar>
  );

  const renderName = (r) => (
    <Box>
      <Typography variant="subtitle2" fontWeight={700}>
        {r.branchName}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {r.branchCode}
      </Typography>
    </Box>
  );

  const renderLocation = (r) => (
    <Typography variant="body2">
      {[r.city, r.state].filter(Boolean).join(", ") || "—"}
    </Typography>
  );

  const renderActions = (r) => (
    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
      {hasPermission("BRANCH_UPDATE") && (
        <Tooltip title="Edit Branch">
          <IconButton size="small" onClick={() => openEdit(r)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {hasPermission("BRANCH_UPDATE") && (
        <Tooltip title={r.status === "Active" ? "Deactivate" : "Activate"}>
          <IconButton
            size="small"
            color={r.status === "Active" ? "warning" : "success"}
            onClick={() => setToggleTarget(r._id)}
          >
            <ActivateIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );

  const columns = [
    { key: "branch", label: "Branch", nowrap: true, render: renderName },
    { key: "phone", label: "Phone", nowrap: true, render: (r) => r.phone || "—" },
    { key: "location", label: "Location", render: renderLocation },
    { key: "hours", label: "Hours", nowrap: true, render: (r) => `${r.openingTime || "—"} — ${r.closingTime || "—"}` },
    { key: "joined", label: "Created", nowrap: true, render: (r) => formatDate(r.createdAt) },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { key: "actions", label: "Actions", align: "right", nowrap: true, render: renderActions },
  ];

  const exportColumns = [
    { key: "branchCode", label: "Code" },
    { key: "branchName", label: "Branch Name" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "openingTime", label: "Opens" },
    { key: "closingTime", label: "Closes" },
    { key: "status", label: "Status" },
  ];

  const toolbar = (
    <SearchToolbar
      search={search}
      onSearchChange={setSearch}
      placeholder="Search branches by name, code, city, or phone..."
    >
      <TextField
        select
        size="small"
        label="Status"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        sx={{ minWidth: 130 }}
      >
        <MenuItem value="">All</MenuItem>
        <MenuItem value="Active">Active</MenuItem>
        <MenuItem value="Inactive">Inactive</MenuItem>
      </TextField>
      <ExportButton rows={rows} columns={exportColumns} filename="branches" title="Branches Report" subtitle={`Generated ${dayjs().format("DD MMM YYYY HH:mm")}`} />
    </SearchToolbar>
  );

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        title="Branch Management"
        subtitle="Manage your gym locations. Branch count is limited by your subscription plan. All new branches require SuperAdmin approval."
        actions={
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ minWidth: 200 }}>
              <Tab label="Branches" icon={<BranchIcon />} />
              <Tab label="Requests" icon={<SendIcon />} />
            </Tabs>
            {activeTab === 1 && hasPermission("BRANCH_CREATE") && (
              <Button variant="contained" startIcon={<SendIcon />} onClick={openRequestCreate} sx={{ bgcolor: "#6366F1" }}>
                Request Branch
              </Button>
            )}
          </Box>
        }
      />


      {activeTab === 0 && (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            loading={loading}
            toolbar={toolbar}
            emptyTitle="No branches found"
            emptyDescription="Request a new branch through the Requests tab. All new branches require SuperAdmin approval."
            emptyIcon={<BranchIcon />}
          />

          <Dialog open={openForm} onClose={() => !saving && setOpenForm(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>
              Edit Branch
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField label="Branch Name *" fullWidth size="small" value={form.branchName} onChange={(e) => setForm({ ...form, branchName: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Phone" fullWidth size="small" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Email" fullWidth size="small" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Address" fullWidth size="small" multiline rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="City" fullWidth size="small" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="State" fullWidth size="small" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Opens" type="time" fullWidth size="small" InputLabelProps={{ shrink: true }} value={form.openingTime} onChange={(e) => setForm({ ...form, openingTime: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Closes" type="time" fullWidth size="small" InputLabelProps={{ shrink: true }} value={form.closingTime} onChange={(e) => setForm({ ...form, closingTime: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Pincode" fullWidth size="small" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenForm(false)} disabled={saving}>Cancel</Button>
              <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ bgcolor: "#10B981" }}>
                {saving ? <CircularProgress size={18} color="inherit" /> : "Update Branch"}
              </Button>
            </DialogActions>
          </Dialog>

          <ConfirmDialog
            open={!!toggleTarget}
            title={rows.find((b) => b._id === toggleTarget)?.status === "Active" ? "Deactivate branch?" : "Activate branch?"}
            message="Update the status of this branch."
            confirmText="Confirm"
            color={rows.find((b) => b._id === toggleTarget)?.status === "Active" ? "warning" : "success"}
            onConfirm={handleToggle}
            onCancel={() => setToggleTarget(null)}
          />
        </>
      )}

      {activeTab === 1 && (
        <>
          <DataTable
            columns={requestColumns}
            rows={requestRows}
            loading={requestLoading}
            toolbar={requestToolbar}
            emptyTitle="No branch requests found"
            emptyDescription="Request a new branch location if you've reached your plan limit."
            emptyActionText="Request Branch"
            onEmptyAction={openRequestCreate}
            emptyIcon={<SendIcon />}
          />

          <Dialog open={openRequestForm} onClose={() => !requestSaving && setOpenRequestForm(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>
              Request New Branch
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField label="Branch Name *" fullWidth size="small" value={requestForm.branchName} onChange={(e) => setRequestForm({ ...requestForm, branchName: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Phone" fullWidth size="small" value={requestForm.phone} onChange={(e) => setRequestForm({ ...requestForm, phone: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Email" fullWidth size="small" value={requestForm.email} onChange={(e) => setRequestForm({ ...requestForm, email: e.target.value })} />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Address" fullWidth size="small" multiline rows={2} value={requestForm.address} onChange={(e) => setRequestForm({ ...requestForm, address: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="City" fullWidth size="small" value={requestForm.city} onChange={(e) => setRequestForm({ ...requestForm, city: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="State" fullWidth size="small" value={requestForm.state} onChange={(e) => setRequestForm({ ...requestForm, state: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Opens" type="time" fullWidth size="small" InputLabelProps={{ shrink: true }} value={requestForm.openingTime} onChange={(e) => setRequestForm({ ...requestForm, openingTime: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Closes" type="time" fullWidth size="small" InputLabelProps={{ shrink: true }} value={requestForm.closingTime} onChange={(e) => setRequestForm({ ...requestForm, closingTime: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Pincode" fullWidth size="small" value={requestForm.pincode} onChange={(e) => setRequestForm({ ...requestForm, pincode: e.target.value })} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField select label="Priority" fullWidth size="small" value={requestForm.priority} onChange={(e) => setRequestForm({ ...requestForm, priority: e.target.value })}>
                    <MenuItem value="Low">Low</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                    <MenuItem value="Urgent">Urgent</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Reason" fullWidth size="small" value={requestForm.reason} onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })} placeholder="Why do you need this branch?" />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenRequestForm(false)} disabled={requestSaving}>Cancel</Button>
              <Button variant="contained" onClick={handleRequestSave} disabled={requestSaving} sx={{ bgcolor: "#6366F1" }}>
                {requestSaving ? <CircularProgress size={18} color="inherit" /> : "Submit Request"}
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog open={!!viewRequest} onClose={() => setViewRequest(null)} maxWidth="md" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>
              Branch Request Details
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField label="Branch Name" fullWidth size="small" value={viewRequest?.branchName || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Status" fullWidth size="small" value={viewRequest?.status || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Priority" fullWidth size="small" value={viewRequest?.priority || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Phone" fullWidth size="small" value={viewRequest?.phone || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Email" fullWidth size="small" value={viewRequest?.email || ""} disabled />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Address" fullWidth size="small" multiline rows={2} value={viewRequest?.address || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="City" fullWidth size="small" value={viewRequest?.city || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="State" fullWidth size="small" value={viewRequest?.state || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Opens" fullWidth size="small" value={viewRequest?.openingTime || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Closes" fullWidth size="small" value={viewRequest?.closingTime || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField label="Pincode" fullWidth size="small" value={viewRequest?.pincode || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Requested By" fullWidth size="small" value={viewRequest?.requestedBy?.fullName || ""} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField label="Requested At" fullWidth size="small" value={viewRequest?.createdAt ? formatDate(viewRequest.createdAt) : ""} disabled />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Reason" fullWidth size="small" multiline rows={3} value={viewRequest?.reason || ""} disabled />
                </Grid>
                {viewRequest?.status !== "Pending" && (
                  <>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Reviewed By" fullWidth size="small" value={viewRequest?.reviewedBy?.name || ""} disabled />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Reviewed At" fullWidth size="small" value={viewRequest?.reviewedAt ? formatDate(viewRequest.reviewedAt) : ""} disabled />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField label="Review Notes" fullWidth size="small" multiline rows={3} value={viewRequest?.reviewNotes || ""} disabled />
                    </Grid>
                  </>
                )}
                {viewRequest?.createdBranch && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="success" gutterBottom>
                      Approved Branch Created: {viewRequest.createdBranch.branchName} ({viewRequest.createdBranch.branchCode})
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewRequest(null)}>Close</Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Box>
  );
};

export default BranchesPage;