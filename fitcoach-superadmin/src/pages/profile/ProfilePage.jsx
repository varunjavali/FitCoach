import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  TextField,
  Divider,
  Chip,
  CircularProgress,
} from "@mui/material";

import { Person as PersonIcon, Security as SecurityIcon } from "@mui/icons-material";
import { getProfile, changePassword } from "../../services/saasService";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await getProfile();
      if (res.success) setProfile(res.admin);
    } catch (error) {
      toast.error("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      toast.error("Please enter current and new passwords.");
      return;
    }
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.success) {
        toast.success("Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} letterSpacing={-0.5} sx={{ mb: 1 }}>
        Super Admin Account & Security
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Manage platform owner account profile credentials, password authentication, and session security
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: 650 }}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
              <PersonIcon color="primary" sx={{ fontSize: 32 }} />
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  {profile?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {profile?.email}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Stack spacing={1.5}>
              <Box>
                <Typography variant="caption" color="text.secondary">Account Role</Typography>
                <Box><Chip label="Super Admin (ERP Owner)" color="primary" size="small" /></Box>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Account Status</Typography>
                <Box><Chip label="Active" color="success" size="small" /></Box>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Change Password Card */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <SecurityIcon color="secondary" />
              <Typography variant="h6" fontWeight={700}>
                Change Password
              </Typography>
            </Stack>

            <Stack spacing={2}>
              <TextField
                label="Current Password"
                type="password"
                fullWidth
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <TextField
                label="New Password"
                type="password"
                fullWidth
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Box>
                <Button
                  variant="contained"
                  onClick={handleChangePassword}
                  sx={{ borderRadius: 2, bgcolor: "#2563EB", textTransform: "none", px: 4 }}
                >
                  Update Password
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
};

export default ProfilePage;
