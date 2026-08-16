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
  Grid,
  Avatar,
  Tooltip,
  IconButton,
  CircularProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Badge as EmployeeIcon,
} from "@mui/icons-material";
import {
  getUsers,
  getRoles,
  getBranches,
  createUser,
  updateUser,
  deleteUser,
} from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import { initials, formatDate } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const el = React.createElement;

const DESIGNATIONS = ["Branch Manager", "Trainer", "Receptionist", "Accountant", "Nutritionist"];

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  role: "",
  branch: "",
  designation: "",
  employeeId: "",
  salary: "",
  joiningDate: dayjs().format("YYYY-MM-DD"),
};

const EmployeesPage = () => {
  const { user } = useAuth();
  const [rows, setRows] = React.useState([]);
  const [roles, setRoles] = React.useState([]);
  const [branches, setBranches] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [designationFilter, setDesignationFilter] = React.useState("");
  const [openForm, setOpenForm] = React.useState(false);
  const [editMode, setEditMode] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState(null);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState(null);

  const loadUsers = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (u) =>
              u.fullName?.toLowerCase().includes(q) ||
              u.firstName?.toLowerCase().includes(q) ||
              u.lastName?.toLowerCase().includes(q) ||
              u.email?.toLowerCase().includes(q) ||
              u.phone?.includes(q) ||
              u.employeeId?.toLowerCase().includes(q)
          );
        }
        if (designationFilter) {
          data = data.filter((u) => u.designation === designationFilter);
        }
        setRows(data);
      }
    } catch {
      toast.error("Failed to load employees.");
    } finally {
      setLoading(false);
    }
  }, [search, designationFilter]);

  const loadMeta = React.useCallback(async () => {
    try {
      const [rolesRes, branchesRes] = await Promise.all([getRoles(), getBranches()]);
      if (rolesRes.success) setRoles(rolesRes.data || []);
      if (branchesRes.success) setBranches(branchesRes.data || []);
    } catch {
      /* silent */
    }
  }, []);

  React.useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  React.useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  const openCreate = () => {
    setEditMode(false);
    setSelectedId(null);
    setForm({
      ...emptyForm,
      branch: user?.branch?._id || user?.branch || "",
      role: roles[0]?._id || "",
    });
    setOpenForm(true);
  };

  const openEdit = (u) => {
    setEditMode(true);
    setSelectedId(u._id);
    setForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email || "",
      phone: u.phone || "",
      password: "",
      role: u.role?._id || "",
      branch: u.branch?._id || u.branch || "",
      designation: u.designation || "",
      employeeId: u.employeeId || "",
      salary: u.salary || "",
      joiningDate: u.joiningDate
        ? dayjs(u.joiningDate).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD"),
    });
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
      payload.gym = user?.gym?._id || user?.gym;
      if (payload.joiningDate) {
        payload.joiningDate = dayjs(payload.joiningDate).toISOString();
      }
      if (!editMode && !payload.password) {
        payload.password = "Password@123";
      }
      const res = editMode
        ? await updateUser(selectedId, payload)
        : await createUser(payload);
      if (res.success) {
        toast.success(editMode ? "Employee updated." : "Employee added.");
        setOpenForm(false);
        loadUsers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await deleteUser(deleteTarget);
      if (res.success) {
        toast.success("Employee removed.");
        setDeleteTarget(null);
        loadUsers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const renderName = (r) =>
    el(
      Stack,
      { direction: "row", spacing: 1.5, alignItems: "center" },
      el(
        Avatar,
        {
          sx: {
            bgcolor: "#6366F1",
            width: 36,
            height: 36,
            fontSize: 13,
          },
        },
        initials(r.fullName || r.firstName)
      ),
      el(
        Box,
        null,
        el(
          Typography,
          { variant: "subtitle2", fontWeight: 700 },
          r.fullName || `${r.firstName || ""} ${r.lastName || ""}`.trim()
        ),
        el(
          Typography,
          { variant: "caption", color: "text.secondary" },
          r.email
        )
      )
    );

  const renderRole = (r) =>
    el(Typography, { variant: "body2", fontWeight: 600 }, r.role?.name || "—");

  const renderActions = (r) =>
    el(
      Stack,
      { direction: "row", spacing: 0.5, justifyContent: "flex-end" },
      el(
        Tooltip,
        { title: "Edit" },
        el(
          IconButton,
          { size: "small", onClick: () => openEdit(r) },
          el(EditIcon, { fontSize: "small" })
        )
      ),
      el(
        Tooltip,
        { title: "Delete" },
        el(
          IconButton,
          {
            size: "small",
            color: "error",
            onClick: () => setDeleteTarget(r._id),
          },
          el(DeleteIcon, { fontSize: "small" })
        )
      )
    );

  const columns = [
    { key: "employee", label: "Employee", nowrap: true, render: renderName },
    { key: "phone", label: "Phone", nowrap: true, render: (r) => r.phone || "—" },
    { key: "employeeId", label: "Emp ID", nowrap: true, render: (r) => r.employeeId || "—" },
    { key: "designation", label: "Designation", render: (r) => r.designation || "—" },
    { key: "role", label: "Role", render: renderRole },
    { key: "branch", label: "Branch", render: (r) => r.branch?.branchName || "—" },
    {
      key: "joined",
      label: "Joined",
      nowrap: true,
      render: (r) => formatDate(r.joiningDate),
    },
    { key: "status", label: "Status", render: (r) => el(StatusChip, { status: r.status }) },
    { key: "actions", label: "Actions", align: "right", nowrap: true, render: renderActions },
  ];

  const exportColumns = [
    { key: "firstName", label: "First Name" },
    { key: "lastName", label: "Last Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "employeeId", label: "Employee ID" },
    { key: "designation", label: "Designation" },
    { key: "role", label: "Role", accessor: (r) => r.role?.name || "" },
    { key: "status", label: "Status" },
    {
      key: "joiningDate",
      label: "Joined",
      accessor: (r) => formatDate(r.joiningDate, "DD/MM/YYYY"),
    },
  ];

  const toolbar = el(
    SearchToolbar,
    {
      search,
      onSearchChange: setSearch,
      placeholder: "Search employees by name, email, phone, or ID...",
    },
    el(
      TextField,
      {
        select: true,
        size: "small",
        label: "Designation",
        value: designationFilter,
        onChange: (e) => setDesignationFilter(e.target.value),
        sx: { minWidth: 150 },
      },
      el(MenuItem, { value: "" }, "All"),
      DESIGNATIONS.map((d) => el(MenuItem, { key: d, value: d }, d))
    ),
    el(ExportButton, {
      rows,
      columns: exportColumns,
      filename: "employees",
      title: "Employees Report",
      subtitle: `Generated ${dayjs().format("DD MMM YYYY HH:mm")}`,
    })
  );

  const renderTextField = (label, key, props = {}) =>
    el(TextField, {
      label,
      fullWidth: true,
      size: "small",
      value: form[key],
      onChange: (e) => setForm({ ...form, [key]: e.target.value }),
      ...props,
    });

  return el(
    Box,
    { sx: { pb: 4 } },
    el(PageHeader, {
      title: "Employee Management",
      subtitle: "Manage trainers, receptionists, managers, and all gym staff",
      actions: el(
        Button,
        {
          variant: "contained",
          startIcon: el(AddIcon, null),
          onClick: openCreate,
          sx: { bgcolor: "#10B981" },
        },
        "Add Employee"
      ),
    }),
    el(DataTable, {
      columns,
      rows,
      loading,
      toolbar,
      emptyTitle: "No employees found",
      emptyDescription: "Add your first employee to start building your gym team.",
      emptyActionText: "Add Employee",
      onEmptyAction: openCreate,
      emptyIcon: el(EmployeeIcon, null),
    }),
    el(
      Dialog,
      {
        open: openForm,
        onClose: () => !saving && setOpenForm(false),
        maxWidth: "md",
        fullWidth: true,
      },
      el(
        DialogTitle,
        { sx: { fontWeight: 700 } },
        editMode ? "Edit Employee" : "Add New Employee"
      ),
      el(
        DialogContent,
        { dividers: true },
        el(
          Grid,
          { container: true, spacing: 2 },
          el(Grid, { item: true, xs: 12, sm: 6 }, renderTextField("First Name *", "firstName")),
          el(Grid, { item: true, xs: 12, sm: 6 }, renderTextField("Last Name", "lastName")),
          el(Grid, { item: true, xs: 12, sm: 6 }, renderTextField("Email *", "email")),
          el(Grid, { item: true, xs: 12, sm: 6 }, renderTextField("Phone *", "phone")),
          !editMode
            ? el(
              Grid,
              { item: true, xs: 12, sm: 6 },
              renderTextField("Password", "password", {
                type: "password",
                helperText: "Defaults to Password@123",
              })
            )
            : el(Grid, { item: true, xs: 12, sm: 6 }, renderTextField("Employee ID", "employeeId")),
          el(
            Grid,
            { item: true, xs: 12, sm: 6 },
            el(
              TextField,
              {
                select: true,
                label: "Role *",
                fullWidth: true,
                size: "small",
                value: form.role,
                onChange: (e) => setForm({ ...form, role: e.target.value }),
              },
              el(MenuItem, { value: "" }, "Select role..."),
              roles.map((r) => el(MenuItem, { key: r._id, value: r._id }, r.name))
            )
          ),
          el(
            Grid,
            { item: true, xs: 12, sm: 6 },
            el(
              TextField,
              {
                select: true,
                label: "Branch",
                fullWidth: true,
                size: "small",
                value: form.branch,
                onChange: (e) => setForm({ ...form, branch: e.target.value }),
              },
              el(MenuItem, { value: "" }, "Select branch..."),
              branches.map((b) =>
                el(MenuItem, { key: b._id, value: b._id }, b.branchName)
              )
            )
          ),
          el(
            Grid,
            { item: true, xs: 12, sm: 6 },
            el(
              TextField,
              {
                select: true,
                label: "Designation",
                fullWidth: true,
                size: "small",
                value: form.designation,
                onChange: (e) =>
                  setForm({ ...form, designation: e.target.value }),
              },
              el(MenuItem, { value: "" }, "Select designation..."),
              DESIGNATIONS.map((d) =>
                el(MenuItem, { key: d, value: d }, d)
              )
            )
          ),
          el(Grid, { item: true, xs: 12, sm: 6 }, renderTextField("Salary", "salary", { type: "number" })),
          el(
            Grid,
            { item: true, xs: 12, sm: 6 },
            renderTextField("Joining Date", "joiningDate", {
              type: "date",
              InputLabelProps: { shrink: true },
            })
          )
        )
      ),
      el(
        DialogActions,
        null,
        el(
          Button,
          { onClick: () => setOpenForm(false), disabled: saving },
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
            : editMode
              ? "Update Employee"
              : "Add Employee"
        )
      )
    ),
    el(ConfirmDialog, {
      open: !!deleteTarget,
      title: "Remove employee?",
      message: "This will soft-delete the employee account. This action cannot be undone.",
      confirmText: "Remove",
      onConfirm: handleDelete,
      onCancel: () => setDeleteTarget(null),
    })
  );
};

export default EmployeesPage;