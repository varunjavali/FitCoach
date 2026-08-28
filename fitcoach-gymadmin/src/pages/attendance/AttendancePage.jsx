import React from "react";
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
  CircularProgress,
} from "@mui/material";
import {
  CheckCircle as CheckIcon,
  QrCodeScanner as QrIcon,
  Today as AttendanceIcon,
} from "@mui/icons-material";
import {
  getAttendance,
  getMembers,
  recordAttendance,
  checkOutAttendance,
} from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import { formatDate, formatTime } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const el = React.createElement;

const AttendancePage = () => {
  const { hasPermission } = useAuth();
  const [rows, setRows] = React.useState([]);

  const [loading, setLoading] = React.useState(true);
  const [members, setMembers] = React.useState([]);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [checkoutTarget, setCheckoutTarget] = React.useState(null);
  const [form, setForm] = React.useState({
    memberId: "",
    date: dayjs().format("YYYY-MM-DD"),
    checkInTime: dayjs().format("HH:mm"),
    notes: "",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAttendance({ date: dayjs().format("YYYY-MM-DD") });
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (r) =>
              r.member?.fullName?.toLowerCase().includes(q) ||
              r.member?.phone?.includes(q) ||
              r.member?.memberCode?.toLowerCase().includes(q)
          );
        }
        if (statusFilter) {
          data = data.filter((r) => r.status === statusFilter);
        }
        setRows(data);
      }
    } catch {
      toast.error("Failed to load attendance.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const loadMembers = React.useCallback(async () => {
    try {
      const res = await getMembers({ limit: 200, status: "Active" });
      if (res.success) setMembers(res.data || []);
    } catch {
      /* silent */
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  React.useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleMark = async () => {
    if (!form.memberId) {
      toast.error("Please select a member.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        member: form.memberId,
        date: dayjs(form.date).toISOString(),
        checkInTime: dayjs(`${form.date} ${form.checkInTime}`).toISOString(),
        notes: form.notes,
      };
      const res = await recordAttendance(payload);
      if (res.success) {
        toast.success("Attendance marked.");
        setOpen(false);
        setForm({
          memberId: "",
          date: dayjs().format("YYYY-MM-DD"),
          checkInTime: dayjs().format("HH:mm"),
          notes: "",
        });
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to mark attendance.");
    } finally {
      setSaving(false);
    }
  };

  const handleCheckout = async () => {
    try {
      const res = await checkOutAttendance(checkoutTarget);
      if (res.success) {
        toast.success("Member checked out.");
        setCheckoutTarget(null);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Checkout failed.");
    }
  };

  const renderMember = (r) => (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2,
          bgcolor: "#10B98118",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <QrIcon sx={{ color: "#10B981", fontSize: 20 }} />
      </Box>
      <Box>
        <Typography variant="subtitle2" fontWeight={700}>
          {r.member?.fullName || "—"}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {r.member?.phone}
        </Typography>
      </Box>
    </Stack>
  );

  const renderActions = (r) =>
    r.status === "Checked In" && hasPermission("ATTENDANCE_UPDATE")
      ? el(
        Button,
        {
          size: "small",
          variant: "outlined",
          color: "success",
          onClick: () => setCheckoutTarget(r._id),
        },
        "Check Out"
      )
      : el(Typography, { variant: "caption", color: "text.secondary" }, r.status);

  const columns = [
    { key: "member", label: "Member", nowrap: true, render: renderMember },
    { key: "branch", label: "Branch", render: (r) => r.branch?.branchName || "—" },
    { key: "date", label: "Date", nowrap: true, render: (r) => formatDate(r.attendanceDate || r.date) },
    { key: "checkin", label: "Check In", nowrap: true, render: (r) => formatTime(r.checkInTime) },
    { key: "checkout", label: "Check Out", nowrap: true, render: (r) => formatTime(r.checkOutTime) },
    { key: "method", label: "Method", render: (r) => r.entryMethod || "Manual" },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
    { key: "actions", label: "Actions", align: "right", nowrap: true, render: renderActions },
  ];

  const exportColumns = [
    { key: "member", label: "Member", accessor: (r) => r.member?.fullName || "" },
    { key: "phone", label: "Phone", accessor: (r) => r.member?.phone || "" },
    { key: "date", label: "Date", accessor: (r) => formatDate(r.attendanceDate || r.date, "DD/MM/YYYY") },
    { key: "checkIn", label: "Check In", accessor: (r) => formatTime(r.checkInTime) },
    { key: "checkOut", label: "Check Out", accessor: (r) => formatTime(r.checkOutTime) },
    { key: "method", label: "Method", accessor: (r) => r.entryMethod || "Manual" },
    { key: "status", label: "Status" },
  ];

  const toolbar = el(
    SearchToolbar,
    {
      search,
      onSearchChange: setSearch,
      placeholder: "Search by member name, phone, or code...",
    },
    el(
      TextField,
      {
        select: true,
        size: "small",
        label: "Status",
        value: statusFilter,
        onChange: (e) => setStatusFilter(e.target.value),
        sx: { minWidth: 140 },
      },
      el(MenuItem, { value: "" }, "All"),
      ["Checked In", "Checked Out", "Absent"].map((s) =>
        el(MenuItem, { key: s, value: s }, s)
      )
    ),
    el(ExportButton, {
      rows,
      columns: exportColumns,
      filename: "attendance",
      title: "Attendance Report",
      subtitle: `Generated ${dayjs().format("DD MMM YYYY HH:mm")}`,
    })
  );

  return el(
    Box,
    { sx: { pb: 4 } },
    el(PageHeader, {
      title: "Attendance & Check-in",
      subtitle: `Track daily check-ins and member attendance — ${dayjs().format("DD MMMM YYYY")}`,
      actions: hasPermission("ATTENDANCE_CREATE")
        ? el(
          Button,
          {
            variant: "contained",
            startIcon: el(CheckIcon, null),
            onClick: () => setOpen(true),
            sx: { bgcolor: "#10B981" },
          },
          "Mark Attendance"
        )
        : null,
    }),

    el(DataTable, {
      columns,
      rows,
      loading,
      toolbar,
      emptyTitle: "No attendance records",
      emptyDescription: "Mark attendance for today to start tracking check-ins.",
      emptyActionText: "Mark Attendance",
      onEmptyAction: () => setOpen(true),
      emptyIcon: el(AttendanceIcon, null),
    }),
    el(
      Dialog,
      {
        open,
        onClose: () => !saving && setOpen(false),
        maxWidth: "sm",
        fullWidth: true,
      },
      el(DialogTitle, { sx: { fontWeight: 700 } }, "Mark Attendance"),
      el(
        DialogContent,
        { dividers: true },
        el(
          Stack,
          { spacing: 2, sx: { pt: 1 } },
          el(
            TextField,
            {
              select: true,
              label: "Member *",
              fullWidth: true,
              size: "small",
              value: form.memberId,
              onChange: (e) =>
                setForm({ ...form, memberId: e.target.value }),
            },
            el(MenuItem, { value: "" }, "Select member..."),
            members.map((m) =>
              el(
                MenuItem,
                { key: m._id, value: m._id },
                `${m.fullName || ""} — ${m.phone}`
              )
            )
          ),
          el(TextField, {
            label: "Date",
            type: "date",
            fullWidth: true,
            size: "small",
            InputLabelProps: { shrink: true },
            value: form.date,
            onChange: (e) => setForm({ ...form, date: e.target.value }),
          }),
          el(TextField, {
            label: "Check-In Time",
            type: "time",
            fullWidth: true,
            size: "small",
            InputLabelProps: { shrink: true },
            value: form.checkInTime,
            onChange: (e) =>
              setForm({ ...form, checkInTime: e.target.value }),
          }),
          el(TextField, {
            label: "Notes",
            fullWidth: true,
            size: "small",
            multiline: true,
            rows: 2,
            value: form.notes,
            onChange: (e) => setForm({ ...form, notes: e.target.value }),
          })
        )
      ),
      el(
        DialogActions,
        null,
        el(
          Button,
          { onClick: () => setOpen(false), disabled: saving },
          "Cancel"
        ),
        el(
          Button,
          {
            variant: "contained",
            onClick: handleMark,
            disabled: saving,
            sx: { bgcolor: "#10B981" },
          },
          saving
            ? el(CircularProgress, { size: 18, color: "inherit" })
            : "Mark Attendance"
        )
      )
    ),
    el(ConfirmDialog, {
      open: !!checkoutTarget,
      title: "Check out member?",
      message: "This will mark the member as checked out and record the duration.",
      confirmText: "Check Out",
      color: "success",
      onConfirm: handleCheckout,
      onCancel: () => setCheckoutTarget(null),
    })
  );
};

export default AttendancePage;