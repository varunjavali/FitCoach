import { useEffect, useState, useCallback } from "react";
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
    Tabs,
    Tab,
    Grid,
} from "@mui/material";
import {
    CheckCircle as ApproveIcon,
    Block as RejectIcon,
    Visibility as ViewIcon,
    Delete as CancelIcon,
} from "@mui/icons-material";
import {
    getAllBranchRequests,
    approveBranchRequest,
    rejectBranchRequest,
    getBranchRequestStats,
} from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const BranchRequestsPage = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [viewRequest, setViewRequest] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);

    // Stats
    const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, cancelled: 0, total: 0 });

    const loadStats = useCallback(async () => {
        try {
            const res = await getBranchRequestStats();
            if (res.success) {
                setStats(res.data);
            }
        } catch (error) {
            console.error("Failed to load branch request stats:", error);
        }
    }, []);

    const loadRequests = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                status: statusFilter,
                search: search,
                page,
                limit: 20,
            };
            const res = await getAllBranchRequests(params);
            if (res.success) {
                setRequests(res.data || []);
                setTotal(res.total || 0);
                setTotalPages(res.totalPages || 1);
            }
        } catch (error) {
            toast.error("Failed to load branch requests.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, search, page]);

    useEffect(() => {
        loadRequests();
        loadStats();
    }, [loadRequests, loadStats]);

    const handleView = (request) => {
        setViewRequest(request);
    };

    const handleApprove = async (request) => {
        setActionLoading(request._id);
        try {
            const res = await approveBranchRequest(request._id);
            if (res.success) {
                toast.success("Branch request approved and branch created.");
                loadRequests();
                loadStats();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to approve request.");
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (request) => {
        const notes = window.prompt("Enter rejection reason (required):");
        if (!notes || notes.trim() === "") {
            toast.error("Rejection reason is required.");
            return;
        }

        setActionLoading(request._id);
        try {
            const res = await rejectBranchRequest(request._id, notes.trim());
            if (res.success) {
                toast.success("Branch request rejected.");
                loadRequests();
                loadStats();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to reject request.");
        } finally {
            setActionLoading(null);
        }
    };

    const renderStatus = (status) => {
        const colors = {
            Pending: "warning",
            Approved: "success",
            Rejected: "error",
            Cancelled: "default",
        };
        return (
            <Chip
                label={status}
                size="small"
                color={colors[status] || "default"}
                variant="outlined"
            />
        );
    };

    const renderPriority = (priority) => {
        const colors = {
            Low: "success",
            Medium: "info",
            High: "warning",
            Urgent: "error",
        };
        return (
            <Chip label={priority} size="small" color={colors[priority] || "default"} variant="outlined" />
        );
    };

    const renderActions = (r) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
            <Tooltip title="View Details">
                <IconButton size="small" onClick={() => handleView(r)}>
                    <ViewIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            {r.status === "Pending" && (
                <>
                    <Tooltip title="Approve Request">
                        <IconButton
                            size="small"
                            color="success"
                            onClick={() => handleApprove(r)}
                            disabled={actionLoading === r._id}
                        >
                            <ApproveIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Reject Request">
                        <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleReject(r)}
                            disabled={actionLoading === r._id}
                        >
                            <RejectIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </>
            )}
        </Stack>
    );

    const columns = [
        {
            key: "branch", label: "Branch Requested", render: (r) => (
                <Box>
                    <Typography variant="subtitle2" fontWeight={700}>{r.branchName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                        {r.gym?.gymName} ({r.gym?.gymCode})
                    </Typography>
                </Box>
            )
        },
        {
            key: "requestedBy", label: "Requested By", render: (r) => (
                <Box>
                    <Typography variant="body2">{r.requestedBy?.fullName || "Unknown"}</Typography>
                    <Typography variant="caption" color="text.secondary">{r.requestedBy?.email}</Typography>
                </Box>
            )
        },
        { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
        { key: "city", label: "City", render: (r) => r.city || "—" },
        { key: "priority", label: "Priority", render: (r) => renderPriority(r.priority) },
        { key: "requestedAt", label: "Requested", render: (r) => dayjs(r.createdAt).format("DD MMM YYYY HH:mm") },
        { key: "status", label: "Status", render: (r) => renderStatus(r.status) },
        { key: "actions", label: "Actions", align: "right", render: renderActions },
    ];

    const handlePageChange = (newPage) => {
        setPage(newPage);
    };

    return (
        <Box sx={{ pb: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3, flexWrap: "wrap", gap: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
                        Branch Requests
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Review and approve/reject branch expansion requests from gym admins
                    </Typography>
                </Box>
                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
                    {["pending", "approved", "rejected", "cancelled"].map((key) => (
                        <Box key={key} sx={{ textAlign: "center", minWidth: 80 }}>
                            <Typography variant="h6" fontWeight={700} color={key === "pending" ? "warning.main" : key === "approved" ? "success.main" : key === "rejected" ? "error.main" : "text.secondary"}>
                                {stats[key] || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" textTransform="capitalize">
                                {key}
                            </Typography>
                        </Box>
                    ))}
                </Stack>
            </Stack>

            {/* Filter Bar */}
            <Card sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ py: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ flexWrap: "wrap" }}>
                        <TextField
                            placeholder="Search by branch name, gym, requester..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            size="small"
                            sx={{ minWidth: 300 }}
                            InputProps={{
                                startAdornment: (
                                    <IconButton>
                                        <Tooltip title="Search"><ViewIcon fontSize="small" /></Tooltip>
                                    </IconButton>
                                ),
                            }}
                        />
                        <TextField
                            select
                            size="small"
                            label="Status"
                            value={statusFilter}
                            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                            sx={{ minWidth: 150 }}
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                            <MenuItem value="Approved">Approved</MenuItem>
                            <MenuItem value="Rejected">Rejected</MenuItem>
                            <MenuItem value="Cancelled">Cancelled</MenuItem>
                        </TextField>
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
                    <>
                        <Table>
                            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                                <TableRow>
                                    {columns.map((col) => (
                                        <TableCell key={col.key} align={col.align}>
                                            <strong>{col.label}</strong>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {requests.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">No branch requests found</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    requests.map((r) => (
                                        <TableRow key={r._id} hover>
                                            {columns.map((col) => (
                                                <TableCell key={col.key} align={col.align}>
                                                    {col.render ? col.render(r) : r[col.key] || "—"}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                        {totalPages > 1 && (
                            <Box sx={{ p: 2, display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => handlePageChange(page - 1)}
                                    disabled={page === 1}
                                >
                                    Previous
                                </Button>
                                <Typography variant="body2">
                                    Page {page} of {totalPages} ({total} total)
                                </Typography>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => handlePageChange(page + 1)}
                                    disabled={page === totalPages}
                                >
                                    Next
                                </Button>
                            </Box>
                        )}
                    </>
                )}
            </Card>

            {/* View Request Dialog */}
            <Dialog open={!!viewRequest} onClose={() => setViewRequest(null)} maxWidth="lg" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Branch Request Details
                </DialogTitle>
                <DialogContent dividers>
                    {viewRequest && (
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Branch Name" fullWidth size="small" value={viewRequest.branchName} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Status" fullWidth size="small" value={viewRequest.status} disabled InputProps={{ style: { background: "#f5f5f5" } }} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Priority" fullWidth size="small" value={viewRequest.priority} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Phone" fullWidth size="small" value={viewRequest.phone} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Email" fullWidth size="small" value={viewRequest.email} disabled />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Address" fullWidth size="small" multiline rows={2} value={viewRequest.address} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="City" fullWidth size="small" value={viewRequest.city} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="State" fullWidth size="small" value={viewRequest.state} disabled />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField label="Country" fullWidth size="small" value={viewRequest.country || "India"} disabled />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField label="Pincode" fullWidth size="small" value={viewRequest.pincode} disabled />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField label="Opens" fullWidth size="small" value={viewRequest.openingTime} disabled />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField label="Closes" fullWidth size="small" value={viewRequest.closingTime} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Gym" fullWidth size="small" value={viewRequest.gym?.gymName || ""} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Gym Code" fullWidth size="small" value={viewRequest.gym?.gymCode || ""} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Requested By" fullWidth size="small" value={viewRequest.requestedBy?.fullName || ""} disabled />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Requested At" fullWidth size="small" value={dayjs(viewRequest.createdAt).format("DD MMM YYYY HH:mm")} disabled />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Reason" fullWidth size="small" multiline rows={3} value={viewRequest.reason} disabled />
                            </Grid>
                            {viewRequest.status !== "Pending" && (
                                <>
                                    <Grid item xs={12} sm={6}>
                                        <TextField label="Reviewed By" fullWidth size="small" value={viewRequest.reviewedBy?.name || ""} disabled />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField label="Reviewed At" fullWidth size="small" value={viewRequest.reviewedAt ? dayjs(viewRequest.reviewedAt).format("DD MMM YYYY HH:mm") : ""} disabled />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField label="Review Notes" fullWidth size="small" multiline rows={3} value={viewRequest.reviewNotes} disabled />
                                    </Grid>
                                </>
                            )}
                            {viewRequest.createdBranch && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="success" gutterBottom>
                                        Approved Branch Created: {viewRequest.createdBranch.branchName} ({viewRequest.createdBranch.branchCode})
                                    </Typography>
                                </Grid>
                            )}
                            {viewRequest.isPlanLimitRequest && (
                                <Grid item xs={12}>
                                    <Chip label="Plan Limit Request" color="warning" variant="outlined" size="small" icon={<Tooltip title="Gym has reached plan branch limit"><ViewIcon fontSize="small" /></Tooltip>} />
                                </Grid>
                            )}
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewRequest(null)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default BranchRequestsPage;