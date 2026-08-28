import { Box, Typography, Card, CardContent, Stack, Chip, Avatar, Divider } from "@mui/material";
import { useAuth } from "../../context/AuthContext";

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>My Profile</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Account details and active gym credentials</Typography>

      <Card sx={{ maxWidth: 550, p: 3, borderRadius: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Avatar sx={{ width: 60, height: 60, bgcolor: "#10B981" }}>{user?.fullName?.[0] || "A"}</Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700}>{user?.fullName || "Gym Admin"}</Typography>
            <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
          </Box>
        </Stack>
        <Divider sx={{ mb: 2 }} />
        <Stack spacing={1.5}>
          <Box>
            <Typography variant="caption" color="text.secondary">Gym</Typography>
            <Typography variant="body2" fontWeight={500}>{user?.gym?.gymName || "—"}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Branch</Typography>
            <Typography variant="body2">{user?.branch?.name || "—"}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Role</Typography>
            <Box><Chip label={user?.role?.name || "GymAdmin"} size="small" color="primary" /></Box>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Phone</Typography>
            <Typography variant="body2">{user?.phone || "—"}</Typography>
          </Box>
        </Stack>
      </Card>
    </Box>
  );
};

export default ProfilePage;
