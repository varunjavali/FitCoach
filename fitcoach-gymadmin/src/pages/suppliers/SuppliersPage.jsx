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
    IconButton,
    Tooltip,
    CircularProgress,
} from "@mui/material";
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    LocalShipping as SupplierIcon,
} from "@mui/icons-material";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier, getBranches } from "../../services/gymAdminService";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import SearchToolbar from "../../components/common/SearchToolbar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import StatusChip from "../../components/common/StatusChip";
import ExportButton from "../../components/common/ExportButton";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const el = React.createElement;

const SUPPLIER_TYPES = ["Equipment", "Supplements", "Nutrition", "Maintenance", "Services", "Other"];

const emptyForm = {
    supplierName: "",
    companyName: "",
    gstNumber: "",
    contactPerson: "",
    phone: "",
    alternatePhone: "",
    email: "",
    website: "",
    address: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    branch: "",
    supplierType: "Equipment",
    paymentTerms: "",
    creditLimit: "",
    notes: "",
};

const SuppliersPage = () => {
    const { user } = useAuth();
    const [rows, setRows] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [search, setSearch] = React.useState("");
    const [typeFilter, setTypeFilter] = React.useState("");
    const [branches, setBranches] = React.useState([]);
    const [openForm, setOpenForm] = React.useState(false);
    const [editMode, setEditMode] = React.useState(false);
    const [form, setForm] = React.useState(emptyForm);
    const [selectedId, setSelectedId] = React.useState(null);
    const [deleteTarget, setDeleteTarget] = React.useState(null);
    const [submitting, setSubmitting] = React.useState(false);

    const gymId = user?.gym?._id || user?.gym;

    const loadSuppliers = React.useCallback(async () => {
        setLoading(true);
        try {
            const res = await getSuppliers();
            if (res.success) {
                let data = res.data || [];
                if (search) {
                    const q = search.toLowerCase();
                    data = data.filter(
                        (s) =>
                            s.supplierName?.toLowerCase().includes(q) ||
                            s.companyName?.toLowerCase().includes(q) ||
                            s.contactPerson?.toLowerCase().includes(q) ||
                            s.phone?.toLowerCase().includes(q) ||
                            s.email?.toLowerCase().includes(q)
                    );
                }
                if (typeFilter) data = data.filter((s) => s.supplierType === typeFilter);
                setRows(data);
            }
        } catch {
            toast.error("Failed to load suppliers.");
        } finally {
            setLoading(false);
        }
    }, [search, typeFilter]);

    const loadBranches = React.useCallback(async () => {
        try {
            const res = await getBranches();
            if (res.success) setBranches(res.data || []);
        } catch {
            // branches optional
        }
    }, []);

    React.useEffect(() => {
        loadBranches();
    }, [loadBranches]);

    React.useEffect(() => {
        loadSuppliers();
    }, [loadSuppliers]);

    const handleOpenForm = (supplier = null) => {
        if (supplier) {
            setEditMode(true);
            setSelectedId(supplier._id);
            setForm({
                supplierName: supplier.supplierName || "",
                companyName: supplier.companyName || "",
                gstNumber: supplier.gstNumber || "",
                contactPerson: supplier.contactPerson || "",
                phone: supplier.phone || "",
                alternatePhone: supplier.alternatePhone || "",
                email: supplier.email || "",
                website: supplier.website || "",
                address: supplier.address || "",
                city: supplier.city || "",
                state: supplier.state || "",
                country: supplier.country || "India",
                pincode: supplier.pincode || "",
                branch: supplier.branch?._id || supplier.branch || "",
                supplierType: supplier.supplierType || "Equipment",
                paymentTerms: supplier.paymentTerms || "",
                creditLimit: supplier.creditLimit || "",
                notes: supplier.notes || "",
            });
        } else {
            setEditMode(false);
            setSelectedId(null);
            setForm({ ...emptyForm, branch: branches[0]?._id || "" });
        }
        setOpenForm(true);
    };

    const handleFormChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        if (!form.supplierName || !form.phone) {
            toast.error("Supplier name and phone are required.");
            return;
        }
        setSubmitting(true);
        try {
            const payload = {
                ...form,
                gym: gymId,
                branch: form.branch || branches[0]?._id,
                creditLimit: Number(form.creditLimit) || 0,
            };

            let res;
            if (editMode) {
                res = await updateSupplier(selectedId, payload);
            } else {
                res = await createSupplier(payload);
            }

            if (res.success) {
                toast.success(editMode ? "Supplier updated." : "Supplier created.");
                setOpenForm(false);
                loadSuppliers();
            } else {
                toast.error(res.message || "Operation failed.");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Operation failed.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setSubmitting(true);
        try {
            const res = await deleteSupplier(deleteTarget._id);
            if (res.success) {
                toast.success("Supplier deleted.");
                setDeleteTarget(null);
                loadSuppliers();
            } else {
                toast.error(res.message || "Delete failed.");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Delete failed.");
        } finally {
            setSubmitting(false);
        }
    };

    const renderName = (r) =>
        el(
            Stack,
            { direction: "row", spacing: 1, alignItems: "center" },
            el(
                Box,
                {
                    sx: {
                        width: 34,
                        height: 34,
                        borderRadius: 2,
                        bgcolor: "#F0FDF4",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    },
                },
                el(SupplierIcon, { sx: { color: "#10B981", fontSize: 18 } })
            ),
            el(
                Box,
                null,
                el(Typography, { variant: "body2", fontWeight: 600 }, r.supplierName),
                r.companyName
                    ? el(Typography, { variant: "caption", color: "text.secondary" }, r.companyName)
                    : null
            )
        );

    const renderContact = (r) =>
        el(
            Box,
            null,
            el(Typography, { variant: "body2" }, r.contactPerson || "—"),
            el(Typography, { variant: "caption", color: "text.secondary" }, r.phone)
        );

    const renderActions = (r) =>
        el(
            Stack,
            { direction: "row", spacing: 0.5 },
            el(
                Tooltip,
                { title: "Edit" },
                el(
                    IconButton,
                    { size: "small", onClick: () => handleOpenForm(r) },
                    el(EditIcon, { fontSize: "small", color: "primary" })
                )
            ),
            el(
                Tooltip,
                { title: "Delete" },
                el(
                    IconButton,
                    { size: "small", onClick: () => setDeleteTarget(r) },
                    el(DeleteIcon, { fontSize: "small", color: "error" })
                )
            )
        );

    const columns = [
        { key: "supplierCode", label: "Code", nowrap: true },
        { key: "supplierName", label: "Supplier", nowrap: true, render: renderName },
        { key: "contactPerson", label: "Contact", render: renderContact },
        { key: "email", label: "Email", render: (r) => r.email || "—" },
        {
            key: "branch",
            label: "Branch",
            render: (r) => r.branch?.branchName || "—",
        },
        {
            key: "supplierType",
            label: "Type",
            render: (r) => el(StatusChip, { label: r.supplierType || "Other" }),
        },
        {
            key: "creditLimit",
            label: "Credit (₹)",
            nowrap: true,
            render: (r) =>
                el(
                    Typography,
                    { variant: "body2", fontWeight: 600 },
                    (r.creditLimit || 0).toLocaleString()
                ),
        },
        {
            key: "actions",
            label: "Actions",
            render: renderActions,
        },
    ];

    const exportColumns = [
        { key: "supplierCode", label: "Code" },
        { key: "supplierName", label: "Supplier" },
        { key: "companyName", label: "Company" },
        { key: "contactPerson", label: "Contact Person" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "supplierType", label: "Type" },
        { key: "branch", label: "Branch", accessor: (r) => r.branch?.branchName || "" },
        { key: "creditLimit", label: "Credit Limit" },
        { key: "gstNumber", label: "GST" },
    ];

    const toolbar = el(
        SearchToolbar,
        {
            search,
            onSearchChange: setSearch,
            placeholder: "Search suppliers...",
        },
        el(
            TextField,
            {
                select: true,
                size: "small",
                label: "Type",
                value: typeFilter,
                onChange: (e) => setTypeFilter(e.target.value),
                sx: { minWidth: 150 },
            },
            el(MenuItem, { value: "" }, "All"),
            SUPPLIER_TYPES.map((t) => el(MenuItem, { key: t, value: t }, t))
        ),
        el(ExportButton, {
            rows,
            columns: exportColumns,
            filename: "suppliers",
            title: "Suppliers Report",
        })
    );

    const formField = (label, name, extra = {}) =>
        el(
            Grid,
            { item: true, xs: 12, sm: 6 },
            el(TextField, {
                label,
                name,
                value: form[name],
                onChange: handleFormChange,
                fullWidth: true,
                size: "small",
                ...extra,
            })
        );

    return el(
        Box,
        null,
        el(PageHeader, {
            title: "Suppliers",
            subtitle: "Manage vendors, equipment and supplement suppliers",
            actions: el(
                Button,
                {
                    variant: "contained",
                    startIcon: el(AddIcon, null),
                    onClick: () => handleOpenForm(),
                    sx: { bgcolor: "#10B981", "&:hover": { bgcolor: "#059669" } },
                },
                "Add Supplier"
            ),
        }),
        el(DataTable, {
            columns,
            rows,
            loading,
            toolbar,
            emptyTitle: "No suppliers found",
            emptyDescription: "Add your first supplier to start managing vendors.",
            emptyActionText: "Add Supplier",
            onEmptyAction: () => handleOpenForm(),
            emptyIcon: el(SupplierIcon, null),
        }),
        el(
            Dialog,
            {
                open: openForm,
                onClose: () => !submitting && setOpenForm(false),
                maxWidth: "md",
                fullWidth: true,
            },
            el(DialogTitle, null, editMode ? "Edit Supplier" : "Add Supplier"),
            el(
                DialogContent,
                { dividers: true },
                el(
                    Grid,
                    { container: true, spacing: 2, sx: { mt: 0 } },
                    formField("Supplier Name *", "supplierName"),
                    formField("Company Name", "companyName"),
                    formField("GST Number", "gstNumber"),
                    formField("Contact Person", "contactPerson"),
                    formField("Phone *", "phone"),
                    formField("Alternate Phone", "alternatePhone"),
                    formField("Email", "email"),
                    formField("Website", "website"),
                    el(
                        Grid,
                        { item: true, xs: 12, sm: 6 },
                        el(
                            TextField,
                            {
                                label: "Branch",
                                name: "branch",
                                select: true,
                                value: form.branch,
                                onChange: handleFormChange,
                                fullWidth: true,
                                size: "small",
                            },
                            branches.map((b) => el(MenuItem, { key: b._id, value: b._id }, b.branchName))
                        )
                    ),
                    el(
                        Grid,
                        { item: true, xs: 12, sm: 6 },
                        el(
                            TextField,
                            {
                                label: "Supplier Type",
                                name: "supplierType",
                                select: true,
                                value: form.supplierType,
                                onChange: handleFormChange,
                                fullWidth: true,
                                size: "small",
                            },
                            SUPPLIER_TYPES.map((t) => el(MenuItem, { key: t, value: t }, t))
                        )
                    ),
                    formField("Payment Terms", "paymentTerms", { placeholder: "e.g. Net 30" }),
                    formField("Credit Limit (₹)", "creditLimit", { type: "number" }),
                    formField("Address", "address"),
                    formField("City", "city"),
                    formField("State", "state"),
                    formField("Country", "country"),
                    formField("Pincode", "pincode"),
                    el(
                        Grid,
                        { item: true, xs: 12 },
                        el(TextField, {
                            label: "Notes",
                            name: "notes",
                            value: form.notes,
                            onChange: handleFormChange,
                            fullWidth: true,
                            multiline: true,
                            rows: 2,
                            size: "small",
                        })
                    )
                )
            ),
            el(
                DialogActions,
                { sx: { p: 2 } },
                el(Button, { onClick: () => setOpenForm(false) }, "Cancel"),
                el(
                    Button,
                    {
                        variant: "contained",
                        onClick: handleSubmit,
                        disabled: submitting,
                        sx: { bgcolor: "#10B981", "&:hover": { bgcolor: "#059669" } },
                    },
                    submitting
                        ? el(CircularProgress, { size: 20, color: "inherit" })
                        : editMode
                            ? "Update Supplier"
                            : "Add Supplier"
                )
            )
        ),
        el(ConfirmDialog, {
            open: !!deleteTarget,
            title: "Delete Supplier",
            message: `Are you sure you want to delete ${deleteTarget?.supplierName || "this supplier"}? This action cannot be undone.`,
            onClose: () => setDeleteTarget(null),
            onConfirm: handleDelete,
            loading: submitting,
            confirmColor: "error",
        })
    );
};

export default SuppliersPage;