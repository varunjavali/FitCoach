import { useEffect, useState } from "react";
import {
  Box, Typography, Card, Stack, Button, Table, TableHead, TableRow,
  TableCell, TableBody, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, CircularProgress, LinearProgress,
} from "@mui/material";
import { Add as AddIcon, Warning as WarnIcon } from "@mui/icons-material";
import { getInventory, createInventoryItem, updateInventoryItem } from "../../services/gymAdminService";
import toast from "react-hot-toast";

const InventoryPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ itemName: "", category: "Supplement", quantity: 0, minQuantity: 5, unit: "units", costPrice: 0, sellingPrice: 0, supplier: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await getInventory();
      if (res.success) setItems(res.data);
    } catch { toast.error("Failed to load inventory."); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.itemName) { toast.error("Item name required."); return; }
    try {
      const res = await createInventoryItem(form);
      if (res.success) { toast.success("Inventory item added."); setOpen(false); load(); }
    } catch (err) { toast.error(err.response?.data?.message || "Failed."); }
  };

  const getLevelColor = (qty, min) => {
    if (qty <= 0) return "error";
    if (qty <= min) return "warning";
    return "success";
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Inventory</Typography>
          <Typography variant="body2" color="text.secondary">Manage supplements, equipment, and stock levels</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ bgcolor: "#10B981" }}>Add Item</Button>
      </Stack>

      <Card>
        {loading ? (
          <Box sx={{ p: 5, textAlign: "center" }}><CircularProgress sx={{ color: "#10B981" }} /></Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Item Name</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell><strong>Stock Level</strong></TableCell>
                <TableCell><strong>Selling Price</strong></TableCell>
                <TableCell><strong>Supplier</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>No inventory items found.</TableCell></TableRow>
              ) : items.map((item) => {
                const pct = Math.min(100, Math.round((item.quantity / Math.max(item.minQuantity * 3, 1)) * 100));
                const isLow = item.quantity <= item.minQuantity;
                return (
                  <TableRow key={item._id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        {isLow && <WarnIcon fontSize="small" sx={{ color: "#F59E0B" }} />}
                        <Typography fontWeight={700}>{item.itemName}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell><Chip label={item.category} size="small" variant="outlined" /></TableCell>
                    <TableCell sx={{ minWidth: 160 }}>
                      <Typography variant="caption" fontWeight={600}>{item.quantity} {item.unit}</Typography>
                      <LinearProgress variant="determinate" value={pct} color={getLevelColor(item.quantity, item.minQuantity)} sx={{ mt: 0.5, height: 6, borderRadius: 3 }} />
                    </TableCell>
                    <TableCell>₹{item.sellingPrice || "—"}</TableCell>
                    <TableCell>{item.supplier || "—"}</TableCell>
                    <TableCell>
                      <Chip
                        label={item.quantity <= 0 ? "Out of Stock" : item.quantity <= item.minQuantity ? "Low Stock" : "In Stock"}
                        size="small"
                        color={item.quantity <= 0 ? "error" : item.quantity <= item.minQuantity ? "warning" : "success"}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add Inventory Item</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField label="Item Name *" fullWidth value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} />
              <TextField select label="Category" fullWidth value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {["Supplement", "Equipment", "Apparel", "Accessories", "Food & Beverage", "Other"].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Quantity" type="number" fullWidth value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              <TextField label="Min Qty (Alert)" type="number" fullWidth value={form.minQuantity} onChange={(e) => setForm({ ...form, minQuantity: e.target.value })} />
              <TextField label="Unit" fullWidth value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Cost Price (INR)" type="number" fullWidth value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} />
              <TextField label="Selling Price (INR)" type="number" fullWidth value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
            </Stack>
            <TextField label="Supplier" fullWidth value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: "#10B981" }}>Add Item</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InventoryPage;
