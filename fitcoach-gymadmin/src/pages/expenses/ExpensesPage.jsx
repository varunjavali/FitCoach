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
import { Add as AddIcon, Receipt as ExpenseIcon } from "@mui/icons-material";
import { getExpenses, createExpense } from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ExportButton from "../../components/common/ExportButton";
import { formatDate, formatCurrency } from "../../utils/formatters";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const el = React.createElement;

const CATEGORIES = ["Salaries", "Electricity", "Water", "Rent", "Maintenance", "Equipment", "Marketing", "Miscellaneous"];

const emptyForm = {
  title: "",
  category: "Rent",
  amount: "",
  date: dayjs().format("YYYY-MM-DD"),
  paidTo: "",
  description: "",
};

const ExpensesPage = () => {
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getExpenses();
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (e) =>
              e.title?.toLowerCase().includes(q) ||
              e.paidTo?.toLowerCase().includes(q) ||
              e.description?.toLowerCase().includes(q)
          );
        }
        if (categoryFilter) {
          data = data.filter((e) => e.category === categoryFilter);
        }
        setRows(data);
      }
    } catch {
      toast.error("Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  React.useEffect(() => {
    load();
  }, [load]);

  const total = rows.reduce((s, e) => s + (e.amount || 0), 0);
  const thisMonth = rows
    .filter((e) => dayjs(e.date).month() === dayjs().month())
    .reduce((s, e) => s + (e.amount || 0), 0);

  const handleSave = async () => {
    if (!form.title || !form.amount) {
      toast.error("Title and amount are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await createExpense({
        title: form.title,
        category: form.category,
        amount: Number(form.amount),
        date: dayjs(form.date).toISOString(),
        paidTo: form.paidTo,
        description: form.description,
      });
      if (res.success) {
        toast.success("Expense logged.");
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

  const renderTitle = (r) =>
    el(
      Box,
      null,
      el(Typography, { variant: "subtitle2", fontWeight: 700 }, r.title),
      r.description
        ? el(Typography, { variant: "caption", color: "text.secondary" }, r.description)
        : null
    );

  const renderAmount = (r) =>
    el(Typography, { fontWeight: 700, color: "#EF4444" }, formatCurrency(r.amount));

  const columns = [
    { key: "title", label: "Expense", nowrap: true, render: renderTitle },
    { key: "category", label: "Category", render: (r) => r.category || "—" },
    { key: "amount", label: "Amount", nowrap: true, render: renderAmount },
    { key: "paidTo", label: "Paid To", render: (r) => r.paidTo || "—" },
    { key: "date", label: "Date", nowrap: true, render: (r) => formatDate(r.date) },
  ];

  const exportColumns = [
    { key: "title", label: "Expense" },
    { key: "category", label: "Category" },
    { key: "amount", label: "Amount" },
    { key: "paidTo", label: "Paid To" },
    { key: "date", label: "Date", accessor: (r) => formatDate(r.date, "DD/MM/YYYY") },
    { key: "description", label: "Description" },
  ];

  const toolbar = el(
    SearchToolbar,
    {
      search,
      onSearchChange: setSearch,
      placeholder: "Search expenses...",
    },
    el(
      TextField,
      {
        select: true,
        size: "small",
        label: "Category",
        value: categoryFilter,
        onChange: (e) => setCategoryFilter(e.target.value),
        sx: { minWidth: 150 },
      },
      el(MenuItem, { value: "" }, "All"),
      CATEGORIES.map((c) => el(MenuItem, { key: c, value: c }, c))
    ),
    el(ExportButton, {
      rows,
      columns: exportColumns,
      filename: "expenses",
      title: "Expenses Report",
      subtitle: `Generated ${dayjs().format("DD MMM YYYY HH:mm")}`,
    })
  );

  const summaryCard = (title, value, color) =>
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
      el(Typography, { variant: "h5", fontWeight: 800, color }, value)
    );

  return el(
    Box,
    { sx: { pb: 4 } },
    el(PageHeader, {
      title: "Expense Management",
      subtitle: "Track gym operational costs and expenditure",
      actions: el(
        Button,
        {
          variant: "contained",
          startIcon: el(AddIcon, null),
          onClick: () => setOpen(true),
          sx: { bgcolor: "#10B981" },
        },
        "Log Expense"
      ),
    }),
    el(
      Stack,
      { direction: "row", spacing: 2.5, sx: { mb: 3 } },
      summaryCard("TOTAL EXPENSES", formatCurrency(total), "#EF4444"),
      summaryCard("THIS MONTH", formatCurrency(thisMonth), "#F59E0B")
    ),
    el(DataTable, {
      columns,
      rows,
      loading,
      toolbar,
      emptyTitle: "No expenses logged",
      emptyDescription: "Log your first expense to start tracking operational costs.",
      emptyActionText: "Log Expense",
      onEmptyAction: () => setOpen(true),
      emptyIcon: el(ExpenseIcon, null),
    }),
    el(
      Dialog,
      {
        open,
        onClose: () => !saving && setOpen(false),
        maxWidth: "sm",
        fullWidth: true,
      },
      el(DialogTitle, { sx: { fontWeight: 700 } }, "Log Expense"),
      el(
        DialogContent,
        { dividers: true },
        el(
          Stack,
          { spacing: 2, sx: { pt: 1 } },
          el(TextField, {
            label: "Title *",
            fullWidth: true,
            size: "small",
            value: form.title,
            onChange: (e) => setForm({ ...form, title: e.target.value }),
          }),
          el(
            TextField,
            {
              select: true,
              label: "Category",
              fullWidth: true,
              size: "small",
              value: form.category,
              onChange: (e) =>
                setForm({ ...form, category: e.target.value }),
            },
            CATEGORIES.map((c) => el(MenuItem, { key: c, value: c }, c))
          ),
          el(TextField, {
            label: "Amount (INR) *",
            type: "number",
            fullWidth: true,
            size: "small",
            value: form.amount,
            onChange: (e) => setForm({ ...form, amount: e.target.value }),
          }),
          el(TextField, {
            label: "Paid To",
            fullWidth: true,
            size: "small",
            value: form.paidTo,
            onChange: (e) => setForm({ ...form, paidTo: e.target.value }),
          }),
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
            label: "Description",
            fullWidth: true,
            size: "small",
            multiline: true,
            rows: 2,
            value: form.description,
            onChange: (e) =>
              setForm({ ...form, description: e.target.value }),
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
            : "Save Expense"
        )
      )
    )
  );
};

export default ExpensesPage;