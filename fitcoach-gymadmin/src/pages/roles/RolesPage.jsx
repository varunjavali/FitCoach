import React from "react";
import {
  Box,
  Stack,
  Button,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  CircularProgress,
  Paper,
  Checkbox,
  FormControlLabel,
  Grid,
  Divider,
  InputAdornment,
} from "@mui/material";
import {
  Add as AddIcon,
  AdminPanelSettings as RoleIcon,
  Search as SearchIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import {
  getRoles,
  getSystemPermissions,
  createRole,
  updateRole,
  deleteRole,
} from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ExportButton from "../../components/common/ExportButton";
import StatusChip from "../../components/common/StatusChip";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const el = React.createElement;

const RolesPage = () => {
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [editMode, setEditMode] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState(null);
  const [form, setForm] = React.useState({ name: "", description: "", permissions: [] });
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState(null);

  // Grouped system permissions from backend
  const [groupedPermissions, setGroupedPermissions] = React.useState({});
  const [loadingPerms, setLoadingPerms] = React.useState(false);
  const [permSearch, setPermSearch] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getRoles();
      if (res.success) {
        let data = res.data || [];
        if (search) {
          const q = search.toLowerCase();
          data = data.filter(
            (r) =>
              r.name?.toLowerCase().includes(q) ||
              (r.description || "").toLowerCase().includes(q)
          );
        }
        setRows(data);
      }
    } catch {
      toast.error("Failed to load roles.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  const loadPermissions = React.useCallback(async () => {
    setLoadingPerms(true);
    try {
      const res = await getSystemPermissions();
      if (res.success) {
        setGroupedPermissions(res.grouped || {});
      }
    } catch {
      toast.error("Failed to load system permissions.");
    } finally {
      setLoadingPerms(false);
    }
  }, []);

  React.useEffect(() => {
    load();
    loadPermissions();
  }, [load, loadPermissions]);

  const openCreate = () => {
    setEditMode(false);
    setSelectedId(null);
    setForm({ name: "", description: "", permissions: [] });
    setPermSearch("");
    setOpen(true);
  };

  const openEdit = (r) => {
    setEditMode(true);
    setSelectedId(r._id);
    const rawPerms = Array.isArray(r.permissions) ? r.permissions : [];
    const normalizedPerms = rawPerms
      .map((p) => (typeof p === "object" && p ? p.code || p._id : p))
      .filter(Boolean);
    setForm({
      name: r.name || "",
      description: r.description || "",
      permissions: normalizedPerms,
    });
    setPermSearch("");
    setOpen(true);
  };

  const togglePerm = (code) => {
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(code)
        ? f.permissions.filter((x) => x !== code)
        : [...f.permissions, code],
    }));
  };

  const toggleModulePermissions = (moduleName, permCodes, enableAll) => {
    setForm((f) => {
      let current = [...f.permissions];
      if (enableAll) {
        // Add all permCodes that aren't already present
        permCodes.forEach((code) => {
          if (!current.includes(code)) current.push(code);
        });
      } else {
        // Remove all permCodes of this module
        current = current.filter((code) => !permCodes.includes(code));
      }
      return { ...f, permissions: current };
    });
  };

  const handleSave = async () => {
    if (!form.name) {
      toast.error("Role name is required.");
      return;
    }
    setSaving(true);
    try {
      const res = editMode
        ? await updateRole(selectedId, form)
        : await createRole(form);
      if (res.success) {
        toast.success(editMode ? "Role updated successfully." : "Role created successfully.");
        setOpen(false);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save role.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await deleteRole(deleteTarget);
      if (res.success) {
        toast.success("Role deleted successfully.");
        setDeleteTarget(null);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const renderPermissions = (r) => {
    const rawPerms = r.permissions || [];
    const perms = rawPerms.map((p) => (typeof p === "object" && p ? p.code || p.name : p)).filter(Boolean);
    if (perms.length === 0) return el(Typography, { variant: "caption", color: "text.secondary" }, "No permissions");
    return el(
      Stack,
      { direction: "row", flexWrap: "wrap", gap: 0.5 },
      perms.slice(0, 4).map((p) =>
        el(
          Chip,
          {
            key: p,
            label: p,
            size: "small",
            sx: { bgcolor: "#F0FDF4", color: "#15803D", fontSize: 11 },
          }
        )
      ),
      perms.length > 4
        ? el(
          Chip,
          {
            size: "small",
            label: `+${perms.length - 4} more`,
            sx: { fontSize: 11 },
          }
        )
        : null
    );
  };


  const renderActions = (r) =>
    el(
      Stack,
      { direction: "row", spacing: 0.5, justifyContent: "flex-end" },
      el(
        Button,
        {
          size: "small",
          onClick: () => openEdit(r),
        },
        "Edit"
      ),
      !r.isSystemRole &&
        el(
          Button,
          {
            size: "small",
            color: "error",
            onClick: () => setDeleteTarget(r._id),
          },
          "Delete"
        )
    );

  const columns = [
    {
      key: "name",
      label: "Role Name",
      nowrap: true,
      render: (r) =>
        el(
          Stack,
          { direction: "row", alignItems: "center", spacing: 1 },
          el(Typography, { fontWeight: 700 }, r.name),
          r.isSystemRole ? el(Chip, { label: "System", size: "small", color: "primary", variant: "outlined" }) : null
        ),
    },
    { key: "description", label: "Description", render: (r) => r.description || "—" },
    { key: "permissions", label: "Permissions", render: renderPermissions },
    { key: "status", label: "Status", render: (r) => el(StatusChip, { status: r.status || (r.isActive === false ? "Inactive" : "Active") }) },
    { key: "actions", label: "Actions", align: "right", nowrap: true, render: renderActions },
  ];

  const exportColumns = [
    { key: "name", label: "Role Name" },
    { key: "description", label: "Description" },
    {
      key: "permissions",
      label: "Permissions",
      accessor: (r) => (r.permissions || []).join(", "),
    },
    { key: "status", label: "Status", accessor: (r) => r.status || "Active" },
  ];

  const toolbar = el(
    SearchToolbar,
    {
      search,
      onSearchChange: setSearch,
      placeholder: "Search roles by name or description...",
    },
    el(ExportButton, {
      rows,
      columns: exportColumns,
      filename: "roles",
      title: "Roles & Permissions Report",
      subtitle: `Generated ${dayjs().format("DD MMM YYYY HH:mm")}`,
    })
  );

  // Render grouped permission checkboxes for the Modal
  const renderGroupedPermissionBoxes = () => {
    if (loadingPerms) {
      return el(
        Box,
        { sx: { display: "flex", justifyContent: "center", py: 4 } },
        el(CircularProgress, { size: 32, sx: { color: "#10B981" } })
      );
    }

    const modules = Object.keys(groupedPermissions);
    if (modules.length === 0) {
      return el(Typography, { color: "text.secondary", py: 2 }, "No system permissions loaded.");
    }

    const filteredModules = modules.filter((mod) => {
      if (!permSearch) return true;
      const q = permSearch.toLowerCase();
      if (mod.toLowerCase().includes(q)) return true;
      return (groupedPermissions[mod] || []).some(
        (p) => p.code.toLowerCase().includes(q) || (p.action || "").toLowerCase().includes(q)
      );
    });

    return el(
      Stack,
      { spacing: 2.5, sx: { pt: 1 } },
      filteredModules.map((moduleName) => {
        const perms = groupedPermissions[moduleName] || [];
        const permCodes = perms.map((p) => p.code);
        const enabledCount = permCodes.filter((c) => form.permissions.includes(c)).length;
        const isAllSelected = permCodes.length > 0 && enabledCount === permCodes.length;

        return el(
          Paper,
          {
            key: moduleName,
            variant: "outlined",
            sx: { p: 2, borderRadius: 2, borderColor: enabledCount > 0 ? "#10B981" : "#E2E8F0" },
          },
          el(
            Stack,
            { direction: "row", justifyContent: "space-between", alignItems: "center", mb: 1.5 },
            el(
              Stack,
              { direction: "row", alignItems: "center", spacing: 1 },
              el(Typography, { variant: "subtitle1", fontWeight: 700 }, moduleName),
              el(
                Chip,
                {
                  label: `${enabledCount}/${permCodes.length} active`,
                  size: "small",
                  color: enabledCount > 0 ? "success" : "default",
                  variant: "outlined",
                }
              )
            ),
            el(
              Button,
              {
                size: "small",
                onClick: () => toggleModulePermissions(moduleName, permCodes, !isAllSelected),
                sx: { color: isAllSelected ? "#EF4444" : "#10B981", fontWeight: 600 },
              },
              isAllSelected ? "Deselect All" : "Select All"
            )
          ),
          el(Divider, { sx: { mb: 1.5 } }),
          el(
            Grid,
            { container: true, spacing: 1 },
            perms.map((p) => {
              const checked = form.permissions.includes(p.code);
              return el(
                Grid,
                { item: true, xs: 12, sm: 6, md: 4, key: p.code },
                el(
                  FormControlLabel,
                  {
                    control: el(Checkbox, {
                      checked,
                      onChange: () => togglePerm(p.code),
                      size: "small",
                      sx: { color: "#94A3B8", "&.Mui-checked": { color: "#10B981" } },
                    }),
                    label: el(
                      Box,
                      null,
                      el(Typography, { variant: "body2", fontWeight: checked ? 600 : 400 }, p.action || p.code),
                      el(Typography, { variant: "caption", color: "text.secondary", display: "block" }, p.code)
                    ),
                  }
                )
              );
            })
          )
        );
      })
    );
  };

  return el(
    Box,
    { sx: { pb: 4 } },
    el(PageHeader, {
      title: "Roles & Permissions",
      subtitle: "Define roles and configure granular permissions across all modules in your gym",
      actions: el(
        Button,
        {
          variant: "contained",
          startIcon: el(AddIcon, null),
          onClick: openCreate,
          sx: { bgcolor: "#10B981", "&:hover": { bgcolor: "#059669" } },
        },
        "Create Role"
      ),
    }),
    el(DataTable, {
      columns,
      rows,
      loading,
      toolbar,
      emptyTitle: "No roles found",
      emptyDescription: "Create custom roles to manage staff access.",
      emptyActionText: "Create Role",
      onEmptyAction: openCreate,
      emptyIcon: el(RoleIcon, null),
    }),
    el(
      Dialog,
      {
        open,
        onClose: () => !saving && setOpen(false),
        maxWidth: "md",
        fullWidth: true,
      },
      el(
        DialogTitle,
        { sx: { fontWeight: 700, borderBottom: "1px solid #E2E8F0" } },
        editMode ? `Edit Role (${form.name})` : "Create New Role"
      ),
      el(
        DialogContent,
        { dividers: true },
        el(
          Stack,
          { spacing: 2.5, sx: { pt: 1 } },
          el(TextField, {
            label: "Role Name *",
            fullWidth: true,
            size: "small",
            value: form.name,
            onChange: (e) => setForm({ ...form, name: e.target.value }),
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
          }),
          el(Divider, null),
          el(
            Stack,
            { direction: "row", justifyContent: "space-between", alignItems: "center" },
            el(
              Typography,
              { variant: "subtitle1", fontWeight: 700 },
              "Module Permissions"
            ),
            el(TextField, {
              placeholder: "Filter permissions...",
              size: "small",
              value: permSearch,
              onChange: (e) => setPermSearch(e.target.value),
              InputProps: {
                startAdornment: el(
                  InputAdornment,
                  { position: "start" },
                  el(SearchIcon, { fontSize: "small", color: "action" })
                ),
              },
              sx: { width: 220 },
            })
          ),
          renderGroupedPermissionBoxes()
        )
      ),
      el(
        DialogActions,
        { sx: { p: 2, borderTop: "1px solid #E2E8F0" } },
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
            sx: { bgcolor: "#10B981", "&:hover": { bgcolor: "#059669" } },
          },
          saving
            ? el(CircularProgress, { size: 18, color: "inherit" })
            : editMode
              ? "Update Role Permissions"
              : "Save Role"
        )
      )
    ),
    el(ConfirmDialog, {
      open: !!deleteTarget,
      title: "Delete role?",
      message: "Roles assigned to active staff members cannot be deleted until reassigned.",
      confirmText: "Delete Role",
      onConfirm: handleDelete,
      onCancel: () => setDeleteTarget(null),
    })
  );
};

export default RolesPage;