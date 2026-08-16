import { useEffect, useState } from "react";
import {
  Box, Typography, Card, Stack, Button, Table, TableHead, TableRow,
  TableCell, TableBody, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, CircularProgress,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { getFoodItems, createFoodItem } from "../../services/gymAdminService";
import toast from "react-hot-toast";

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack", "Pre-Workout", "Post-Workout"];

const FoodPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", mealType: "Breakfast", calories: 0, protein: 0, carbs: 0, fats: 0, category: "Whole Foods", quantity: 100, unit: "grams" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await getFoodItems();
      if (res.success) setItems(res.data);
    } catch { toast.error("Failed to load food items."); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.name) { toast.error("Name required."); return; }
    try {
      const res = await createFoodItem(form);
      if (res.success) { toast.success("Food item added."); setOpen(false); load(); }
    } catch (err) { toast.error(err.response?.data?.message || "Failed."); }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Food Database</Typography>
          <Typography variant="body2" color="text.secondary">Manage food items and nutritional information used in diet plans</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ bgcolor: "#10B981" }}>Add Food Item</Button>
      </Stack>

      <Card>
        {loading ? (
          <Box sx={{ p: 5, textAlign: "center" }}><CircularProgress sx={{ color: "#10B981" }} /></Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Food Item</strong></TableCell>
                <TableCell><strong>Meal Type</strong></TableCell>
                <TableCell><strong>Per 100g</strong></TableCell>
                <TableCell><strong>Protein</strong></TableCell>
                <TableCell><strong>Carbs</strong></TableCell>
                <TableCell><strong>Fats</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>No food items found.</TableCell></TableRow>
              ) : items.map((f) => (
                <TableRow key={f._id} hover>
                  <TableCell><Typography fontWeight={700}>{f.name}</Typography></TableCell>
                  <TableCell><Chip label={f.mealType} size="small" variant="outlined" /></TableCell>
                  <TableCell><Typography fontWeight={700} color="#F59E0B">{f.calories} kcal</Typography></TableCell>
                  <TableCell>{f.protein}g</TableCell>
                  <TableCell>{f.carbs}g</TableCell>
                  <TableCell>{f.fats}g</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add Food Item</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField label="Food Name *" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <TextField select label="Meal Type" fullWidth value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}>
                {MEAL_TYPES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </TextField>
            </Stack>
            <TextField label="Calories (kcal)" type="number" fullWidth value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField label="Protein (g)" type="number" fullWidth value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
              <TextField label="Carbs (g)" type="number" fullWidth value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
              <TextField label="Fats (g)" type="number" fullWidth value={form.fats} onChange={(e) => setForm({ ...form, fats: e.target.value })} />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: "#10B981" }}>Add Food</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FoodPage;
