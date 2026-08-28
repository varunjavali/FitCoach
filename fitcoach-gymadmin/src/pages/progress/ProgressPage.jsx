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
import { Add as AddIcon, MonitorWeight as ProgressIcon } from "@mui/icons-material";
import {
  getProgressLogs,
  getMembers,
  createProgressLog,
  deleteProgressLog,
} from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import { formatDate } from "../../utils/formatters";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const el = React.createElement;

const emptyForm = {
  memberId: "",
  weight: "",
  height: "",
  bodyFatPercentage: "",
  chest: "",
  waist: "",
  hips: "",
  arms: "",
  thighs: "",
  notes: "",
};

const ProgressPage = () => {
  const [logs, setLogs] = React.useState([]);
  const [members, setMembers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState(null);
  const [form, setForm] = React.useState(emptyForm);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProgressLogs();
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (l) =>
              l.member?.fullName?.toLowerCase().includes(q) ||
              l.member?.phone?.includes(q)
          );
        }
        setLogs(data);
      }
    } catch {
      toast.error("Failed to load progress logs.");
    } finally {
      setLoading(false);
    }
  }, [search]);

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

  const handleSave = async () => {
    if (!form.memberId || !form.weight) {
      toast.error("Please select a member and provide weight.");
      return;
    }
    setSaving(true);
    try {
      const res = await createProgressLog({
        member: form.memberId,
        weight: Number(form.weight),
        height: form.height ? Number(form.height) : undefined,
        bodyFatPercentage: form.bodyFatPercentage
          ? Number(form.bodyFatPercentage)
          : undefined,
        chest: form.chest ? Number(form.chest) : undefined,
        waist: form.waist ? Number(form.waist) : undefined,
        hips: form.hips ? Number(form.hips) : undefined,
        arms: form.arms ? Number(form.arms) : undefined,
        thighs: form.thighs ? Number(form.thighs) : undefined,
        notes: form.notes,
      });
      if (res.success) {
        toast.success("Progress log recorded.");
        setOpen(false);
        setForm(emptyForm);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await deleteProgressLog(deleteTarget);
      if (res.success) {
        toast.success("Progress log deleted.");
        setDeleteTarget(null);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const renderMember = (r) =>
    el(
      Box,
      null,
      el(
        Typography,
        { variant: "subtitle2", fontWeight: 700 },
        r.member?.fullName || "—"
      ),
      el(
        Typography,
        { variant: "caption", color: "text.secondary" },
        r.member?.phone
      )
    );

  const renderWeight = (r) =>
    el(
      Typography,
      { fontWeight: 700, color: "#10B981" },
      r.weight ? `${r.weight} kg` : "—"
    );

  const renderActions = (r) =>
    el(
      Button,
      {
        size: "small",
        color: "error",
        onClick: () => setDeleteTarget(r._id),
      },
      "Delete"
    );

  const columns = [
    { key: "member", label: "Member", nowrap: true, render: renderMember },
    { key: "weight", label: "Weight", nowrap: true, render: renderWeight },
    {
      key: "height",
      label: "Height",
      nowrap: true,
      render: (r) => (r.height ? `${r.height} cm` : "—"),
    },
    {
      key: "bodyfat",
      label: "Body Fat %",
      nowrap: true,
      render: (r) => (r.bodyFatPercentage ? `${r.bodyFatPercentage}%` : "—"),
    },
    {
      key: "measurements",
      label: "Chest/Waist/Arms",
      render: (r) => `${r.chest || "—"} / ${r.waist || "—"} / ${r.arms || "—"} cm`,
    },
    { key: "notes", label: "Notes", render: (r) => r.notes || "—" },
    {
      key: "date",
      label: "Log Date",
      nowrap: true,
      render: (r) => formatDate(r.progressDate || r.createdAt),
    },
    { key: "actions", label: "Actions", align: "right", nowrap: true, render: renderActions },
  ];

  const exportColumns = [
    { key: "member", label: "Member", accessor: (r) => r.member?.fullName || "" },
    { key: "phone", label: "Phone", accessor: (r) => r.member?.phone || "" },
    { key: "weight", label: "Weight (kg)" },
    { key: "height", label: "Height (cm)" },
    { key: "bodyFatPercentage", label: "Body Fat %" },
    { key: "chest", label: "Chest (cm)" },
    { key: "waist", label: "Waist (cm)" },
    { key: "arms", label: "Arms (cm)" },
    { key: "notes", label: "Notes" },
    {
      key: "date",
      label: "Log Date",
      accessor: (r) => formatDate(r.progressDate || r.createdAt, "DD/MM/YYYY"),
    },
  ];

  const toolbar = el(
    SearchToolbar,
    {
      search,
      onSearchChange: setSearch,
      placeholder: "Search by member name or phone...",
    },
    el(ExportButton, {
      rows: logs,
      columns: exportColumns,
      filename: "progress",
      title: "Member Progress Report",
      subtitle: `Generated ${dayjs().format("DD MMM YYYY HH:mm")}`,
    })
  );

  const renderField = (label, key, props = {}) =>
    el(TextField, {
      label,
      fullWidth: true,
      size: "small",
      value: form[key] || "",
      onChange: (e) => setForm({ ...form, [key]: e.target.value }),
      ...props,
    });

  return el(
    Box,
    { sx: { pb: 4 } },
    el(PageHeader, {
      title: "Member Body Progress",
      subtitle: "Track weight, body fat %, and physical body measurements over time",
      actions: el(
        Button,
        {
          variant: "contained",
          startIcon: el(AddIcon, null),
          onClick: () => setOpen(true),
          sx: { bgcolor: "#10B981" },
        },
        "Log Progress"
      ),
    }),
    el(DataTable, {
      columns,
      rows: logs,
      loading,
      toolbar,
      emptyTitle: "No progress logs found",
      emptyDescription: "Log a member's body measurements to start tracking progress.",
      emptyActionText: "Log Progress",
      onEmptyAction: () => setOpen(true),
      emptyIcon: el(ProgressIcon, null),
    }),
    el(
      Dialog,
      {
        open,
        onClose: () => !saving && setOpen(false),
        maxWidth: "md",
        fullWidth: true,
      },
      el(DialogTitle, { sx: { fontWeight: 700 } }, "Log Member Progress"),
      el(
        DialogContent,
        { dividers: true },
        el(
          Box,
          { sx: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 } },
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
          renderField("Weight (kg) *", "weight", { type: "number" }),
          renderField("Height (cm)", "height", { type: "number" }),
          renderField("Body Fat %", "bodyFatPercentage", { type: "number" }),
          renderField("Chest (cm)", "chest", { type: "number" }),
          renderField("Waist (cm)", "waist", { type: "number" }),
          renderField("Hips (cm)", "hips", { type: "number" }),
          renderField("Arms (cm)", "arms", { type: "number" }),
          renderField("Thighs (cm)", "thighs", { type: "number" }),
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
            onClick: handleSave,
            disabled: saving,
            sx: { bgcolor: "#10B981" },
          },
          saving
            ? el(CircularProgress, { size: 18, color: "inherit" })
            : "Save Log"
        )
      )
    ),
    el(ConfirmDialog, {
      open: !!deleteTarget,
      title: "Delete progress log?",
      message: "This progress entry will be permanently removed.",
      confirmText: "Delete",
      onConfirm: handleDelete,
      onCancel: () => setDeleteTarget(null),
    })
  );
};

export default ProgressPage;