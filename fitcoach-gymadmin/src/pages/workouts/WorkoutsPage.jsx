import { useEffect, useState } from "react";
import {
  Box, Typography, Card, Stack, Button, Table, TableHead, TableRow,
  TableCell, TableBody, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, CircularProgress,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { getWorkouts, createWorkout } from "../../services/gymAdminService";
import toast from "react-hot-toast";

const MUSCLE_GROUPS = ["Chest", "Back", "Shoulders", "Arms", "Legs", "Core", "Full Body", "Cardio"];
const DIFFICULTY = ["Beginner", "Intermediate", "Advanced"];

const WorkoutsPage = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Chest", difficulty: "Beginner", duration: 30, sets: 3, reps: 10, restTime: 60, equipment: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await getWorkouts();
      if (res.success) setWorkouts(res.workouts || res.data || []);
    } catch { toast.error("Failed to load workouts."); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required."); return; }
    try {
      const res = await createWorkout(form);
      if (res.success) { toast.success("Workout created."); setOpen(false); load(); }
    } catch (err) { toast.error(err.response?.data?.message || "Failed."); }
  };

  const difficultyColor = { Beginner: "success", Intermediate: "warning", Advanced: "error" };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Workouts</Typography>
          <Typography variant="body2" color="text.secondary">Create and manage workout plans for your gym members</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ bgcolor: "#10B981" }}>Create Workout</Button>
      </Stack>

      <Card>
        {loading ? (
          <Box sx={{ p: 5, textAlign: "center" }}><CircularProgress sx={{ color: "#10B981" }} /></Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Workout</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell><strong>Difficulty</strong></TableCell>
                <TableCell><strong>Duration</strong></TableCell>
                <TableCell><strong>Sets × Reps</strong></TableCell>
                <TableCell><strong>Equipment</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {workouts.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>No workouts found.</TableCell></TableRow>
              ) : workouts.map((w) => (
                <TableRow key={w._id} hover>
                  <TableCell>
                    <Typography fontWeight={700}>{w.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{w.description?.slice(0, 50)}...</Typography>
                  </TableCell>
                  <TableCell><Chip label={w.category} size="small" variant="outlined" /></TableCell>
                  <TableCell><Chip label={w.difficulty} size="small" color={difficultyColor[w.difficulty] || "default"} /></TableCell>
                  <TableCell>{w.duration} min</TableCell>
                  <TableCell>{w.sets} × {w.reps}</TableCell>
                  <TableCell>{w.equipment || "Bodyweight"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Create Workout</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Title *" fullWidth value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <TextField label="Description" fullWidth multiline rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField select label="Muscle Group" fullWidth value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {MUSCLE_GROUPS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </TextField>
              <TextField select label="Difficulty" fullWidth value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                {DIFFICULTY.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Duration (min)" type="number" fullWidth value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              <TextField label="Sets" type="number" fullWidth value={form.sets} onChange={(e) => setForm({ ...form, sets: e.target.value })} />
              <TextField label="Reps" type="number" fullWidth value={form.reps} onChange={(e) => setForm({ ...form, reps: e.target.value })} />
            </Stack>
            <TextField label="Equipment Required" fullWidth value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: "#10B981" }}>Save Workout</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkoutsPage;
