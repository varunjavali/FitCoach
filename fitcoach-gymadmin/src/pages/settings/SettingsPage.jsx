import { Box, Typography, Card, CardContent, Stack, TextField, Button } from "@mui/material";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const SettingsPage = () => {
  const { user } = useAuth();

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>Gym Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Manage your gym profile, branding, and operational rules</Typography>

      <Card sx={{ maxWidth: 600, p: 3, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h6" fontWeight={700}>General Information</Typography>
          <TextField label="Gym Name" fullWidth defaultValue={user?.gym?.gymName || "FitCoach Gym"} />
          <TextField label="Email" fullWidth defaultValue={user?.email || ""} disabled />
          <TextField label="Phone Number" fullWidth defaultValue={user?.phone || ""} />
          <Button variant="contained" sx={{ bgcolor: "#10B981" }} onClick={() => toast.success("Settings saved.")}>
            Save Changes
          </Button>
        </Stack>
      </Card>
    </Box>
  );
};

export default SettingsPage;
