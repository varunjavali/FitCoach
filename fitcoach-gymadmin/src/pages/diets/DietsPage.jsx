import { useEffect, useState } from "react";
import {
  Box, Typography, Card, Stack, Button, Table, TableHead, TableRow,
  TableCell, TableBody, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, CircularProgress,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { getDietPlans, createDietPlan } from "../../services/gymAdminService";
import toast from "react-hot-toast";

const GOALS = ["Weight Loss", "Muscle Gain", "Maintenance", "General Fitness"];
const DIET_TYPES = ["Vegetarian", "Non-Vegetarian", "Vegan", "Keto", "High Protein", "Balanced"];

const DietsPage = () => {
  const [diets, setDiets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", goal: "General Fitness", dietType: "Balanced", calories: 2000, protein: 100, carbs: 200, fats: 65, duration: 30 });

  const load = async () => {
    setLoading(true);
    try {
      const res = await getDietPlans();
      if (res.success) setDiets(res.diets || res.data || []);
    } catch { toast.error("Failed to load diet plans."); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required."); return; }
    try {
      const res = await createDietPlan(form);
      if (res.success) { toast.success("Diet plan created."); setOpen(false); load(); }
    } catch (err) { toast.error(err.response?.data?.message || "Failed."); }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Diet Plans</Typography>
          <Typography variant="body2" color="text.secondary">Create and assign nutrition plans to members</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ bgcolor: "#10B981" }}>Create Diet Plan</Button>
      </Stack>

      <Card>
        {loading ? (
          <Box sx={{ p: 5, textAlign: "center" }}><CircularProgress sx={{ color: "#10B981" }} /></Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Plan Name</strong></TableCell>
                <TableCell><strong>Goal</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Calories</strong></TableCell>
                <TableCell><strong>Macros (P/C/F)</strong></TableCell>
                <TableCell><strong>Duration</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {diets.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>No diet plans found.</TableCell></TableRow>
              ) : diets.map((d) => (
                <TableRow key={d._id} hover>
                  <TableCell>
                    <Typography fontWeight={700}>{d.dietName || d.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{d.description?.slice(0, 50)}</Typography>
                  </TableCell>
                  <TableCell><Chip label={d.goal} size="small" color="info" variant="outlined" /></TableCell>
                  <TableCell><Chip label={d.dietType} size="small" variant="outlined" /></TableCell>
                  <TableCell>{((d.totalCalories ?? d.calories) || 0)} kcal</TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      <strong>{(d.protein || 0)}g</strong> / {(d.carbs || 0)}g / {(d.fat ?? d.fats ?? 0)}g
                    </Typography>
                    <Typography variant="caption" color="text.secondary">Protein / Carbs / Fats</Typography>
                  </TableCell>
                  <TableCell>{(d.duration || 0)} days</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Create Diet Plan</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Plan Title *" fullWidth value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <TextField label="Description" fullWidth multiline rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField select label="Goal" fullWidth value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}>
                {GOALS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
              </TextField>
              <TextField select label="Diet Type" fullWidth value={form.dietType} onChange={(e) => setForm({ ...form, dietType: e.target.value })}>
                {DIET_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Stack>
            <TextField label="Daily Calories (kcal)" type="number" fullWidth value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField label="Protein (g)" type="number" fullWidth value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
              <TextField label="Carbs (g)" type="number" fullWidth value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
              <TextField label="Fats (g)" type="number" fullWidth value={form.fats} onChange={(e) => setForm({ ...form, fats: e.target.value })} />
            </Stack>
            <TextField label="Duration (days)" type="number" fullWidth value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: "#10B981" }}>Save Plan</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DietsPage;
