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
import { Add as AddIcon, AttachMoney as PayIcon, Receipt as ReceiptIcon } from "@mui/icons-material";
import {
  getPayments,
  getMembers,
  collectPayment,
  refundPayment,
} from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import { formatDate, formatCurrency } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import dayjs from "dayjs";


const el = React.createElement;

const PaymentsPage = () => {
  const { hasPermission } = useAuth();
  const [rows, setRows] = React.useState([]);

  const [loading, setLoading] = React.useState(true);
  const [members, setMembers] = React.useState([]);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [refundTarget, setRefundTarget] = React.useState(null);
  const [form, setForm] = React.useState({
    memberId: "",
    amount: "",
    paymentType: "Cash",
    description: "",
    paymentDate: dayjs().format("YYYY-MM-DD"),
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPayments();
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (p) =>
              p.member?.fullName?.toLowerCase().includes(q) ||
              p.member?.phone?.includes(q) ||
              p.paymentNumber?.toLowerCase().includes(q) ||
              p.receiptNumber?.toLowerCase().includes(q)
          );
        }
        if (statusFilter) {
          data = data.filter((p) => p.paymentStatus === statusFilter);
        }
        setRows(data);
      }
    } catch {
      toast.error("Failed to load payments.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const loadMembers = React.useCallback(async () => {
    try {
      const res = await getMembers({ limit: 200 });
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

  const totalRevenue = rows.reduce((s, p) => s + (p.amount || 0), 0);
  const thisMonth = rows
    .filter((p) => dayjs(p.paymentDate).month() === dayjs().month())
    .reduce((s, p) => s + (p.amount || 0), 0);

  const handleSave = async () => {
    if (!form.amount) {
      toast.error("Amount is required.");
      return;
    }
    setSaving(true);
    try {
      const res = await collectPayment({
        member: form.memberId,
        amount: Number(form.amount),
        paymentMethod: form.paymentType,
        description: form.description,
        paymentDate: dayjs(form.paymentDate).toISOString(),
      });
      if (res.success) {
        toast.success("Payment recorded.");
        setOpen(false);
        setForm({
          memberId: "",
          amount: "",
          paymentType: "Cash",
          description: "",
          paymentDate: dayjs().format("YYYY-MM-DD"),
        });
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleRefund = async () => {
    try {
      const res = await refundPayment(refundTarget, {});
      if (res.success) {
        toast.success("Payment refunded.");
        setRefundTarget(null);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Refund failed.");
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
        <ReceiptIcon sx={{ color: "#10B981", fontSize: 20 }} />
      </Box>
      <Box>
        <Typography variant="subtitle2" fontWeight={700}>
          {r.member?.fullName || "—"}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {r.paymentNumber || r.receiptNumber || r.member?.phone}
        </Typography>
      </Box>
    </Stack>
  );

  const columns = [
    { key: "member", label: "Member", nowrap: true, render: renderMember },
    { key: "amount", label: "Amount", nowrap: true, render: (r) => <Typography variant="body2" fontWeight={700} color="#10B981">{formatCurrency(r.amount)}</Typography> },
    { key: "method", label: "Method", render: (r) => r.paymentMethod || r.paymentType || "—" },
    { key: "description", label: "Description", render: (r) => r.description || "—" },
    { key: "date", label: "Date", nowrap: true, render: (r) => formatDate(r.paymentDate) },
    { key: "status", label: "Status", render: (r) => <StatusChip status={r.paymentStatus || r.status} /> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      nowrap: true,
      render: (r) =>
        (r.paymentStatus === "Paid" || r.paymentStatus === "Success") && hasPermission("PAYMENT_UPDATE")
          ? el(
            Button,
            {
              size: "small",
              color: "error",
              variant: "outlined",
              onClick: () => setRefundTarget(r._id),
            },
            "Refund"
          )
          : null,
    },
  ];

  const exportColumns = [
    { key: "member", label: "Member", accessor: (r) => r.member?.fullName || "" },
    { key: "amount", label: "Amount" },
    { key: "method", label: "Method", accessor: (r) => r.paymentMethod || r.paymentType || "" },
    { key: "description", label: "Description" },
    { key: "date", label: "Date", accessor: (r) => formatDate(r.paymentDate, "DD/MM/YYYY") },
    { key: "status", label: "Status", accessor: (r) => r.paymentStatus || r.status || "" },
  ];

  const toolbar = el(
    SearchToolbar,
    {
      search,
      onSearchChange: setSearch,
      placeholder: "Search by member, phone, or receipt number...",
    },
    el(
      TextField,
      {
        select: true,
        size: "small",
        label: "Status",
        value: statusFilter,
        onChange: (e) => setStatusFilter(e.target.value),
        sx: { minWidth: 130 },
      },
      el(MenuItem, { value: "" }, "All"),
      ["Paid", "Partial", "Pending", "Refunded", "Failed"].map((s) =>
        el(MenuItem, { key: s, value: s }, s)
      )
    ),
    el(ExportButton, {
      rows,
      columns: exportColumns,
      filename: "payments",
      title: "Payments Report",
      subtitle: `Generated ${dayjs().format("DD MMM YYYY HH:mm")}`,
    })
  );

  const summaryCards = (title, value, color) =>
    el(
      Box,
      {
        sx: {
          flex: 1,
          p: 2.5,
          border: 1,
          borderColor: "divider",
          borderRadius: 2,
        },
      },
      el(
        Typography,
        { variant: "caption", color: "text.secondary", fontWeight: 600 },
        title
      ),
      el(
        Typography,
        { variant: "h5", fontWeight: 800, color },
        value
      )
    );

  return el(
    Box,
    { sx: { pb: 4 } },
    el(PageHeader, {
      title: "Payments & Fees",
      subtitle: "Record and track all membership fees and payments",
      actions: hasPermission("PAYMENT_CREATE")
        ? el(
          Button,
          {
            variant: "contained",
            startIcon: el(AddIcon, null),
            onClick: () => setOpen(true),
            sx: { bgcolor: "#10B981" },
          },
          "Record Payment"
        )
        : null,
    }),

    el(
      Stack,
      { direction: "row", spacing: 2.5, sx: { mb: 3 } },
      summaryCards("TOTAL REVENUE", formatCurrency(totalRevenue), "#10B981"),
      summaryCards("THIS MONTH", formatCurrency(thisMonth), "#3B82F6"),
      summaryCards("TRANSACTIONS", String(rows.length), "#0F172A")
    ),
    el(DataTable, {
      columns,
      rows,
      loading,
      toolbar,
      emptyTitle: "No payments recorded",
      emptyDescription: "Record your first payment to start tracking revenue.",
      emptyActionText: "Record Payment",
      onEmptyAction: () => setOpen(true),
      emptyIcon: el(PayIcon, null),
    }),
    el(
      Dialog,
      {
        open,
        onClose: () => !saving && setOpen(false),
        maxWidth: "sm",
        fullWidth: true,
      },
      el(DialogTitle, { sx: { fontWeight: 700 } }, "Record Payment"),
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
              label: "Member",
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
            label: "Amount (INR) *",
            type: "number",
            fullWidth: true,
            size: "small",
            value: form.amount,
            onChange: (e) => setForm({ ...form, amount: e.target.value }),
          }),
          el(
            TextField,
            {
              select: true,
              label: "Payment Method",
              fullWidth: true,
              size: "small",
              value: form.paymentType,
              onChange: (e) =>
                setForm({ ...form, paymentType: e.target.value }),
            },
            ["Cash", "UPI", "Card", "Bank Transfer", "Cheque"].map((t) =>
              el(MenuItem, { key: t, value: t }, t)
            )
          ),
          el(TextField, {
            label: "Description",
            fullWidth: true,
            size: "small",
            value: form.description,
            onChange: (e) =>
              setForm({ ...form, description: e.target.value }),
          }),
          el(TextField, {
            label: "Date",
            type: "date",
            fullWidth: true,
            size: "small",
            InputLabelProps: { shrink: true },
            value: form.paymentDate,
            onChange: (e) =>
              setForm({ ...form, paymentDate: e.target.value }),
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
            onClick: handleSave,
            disabled: saving,
            sx: { bgcolor: "#10B981" },
          },
          saving
            ? el(CircularProgress, { size: 18, color: "inherit" })
            : "Record Payment"
        )
      )
    ),
    el(ConfirmDialog, {
      open: !!refundTarget,
      title: "Refund payment?",
      message: "This will mark the payment as refunded.",
      confirmText: "Refund",
      color: "error",
      onConfirm: handleRefund,
      onCancel: () => setRefundTarget(null),
    })
  );
};

export default PaymentsPage;