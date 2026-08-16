import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  CircularProgress,
} from "@mui/material";

import { Campaign as BroadcastIcon } from "@mui/icons-material";
import { getNotifications, sendNotification, getGyms } from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Broadcast Form
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetType, setTargetType] = useState("All");
  const [selectedGymId, setSelectedGymId] = useState("");
  const [channels, setChannels] = useState({ Email: true, SMS: false, Push: true });

  const loadData = async () => {
    setLoading(true);
    try {
      const [notRes, gymRes] = await Promise.all([getNotifications(), getGyms()]);
      if (notRes.success) setNotifications(notRes.data);
      if (gymRes.success) setGyms(gymRes.data);
    } catch (error) {
      toast.error("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSendBroadcast = async () => {
    if (!title || !message) {
      toast.error("Title and message are required.");
      return;
    }

    const selectedChannels = Object.keys(channels).filter((k) => channels[k]);

    try {
      const res = await sendNotification({
        title,
        message,
        targetType,
        targetGymIds: targetType === "Single" ? [selectedGymId] : [],
        channels: selectedChannels,
      });

      if (res.success) {
        toast.success(res.message);
        setTitle("");
        setMessage("");
        loadData();
      }
    } catch (error) {
      toast.error("Broadcast failed.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} letterSpacing={-0.5} sx={{ mb: 1 }}>
        Platform Broadcast Notifications
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Broadcast system maintenance, feature updates, or billing notices to Gym Owners via Email, SMS, and Push Notifications
      </Typography>

      {/* Broadcast Form Card */}
      <Card sx={{ borderRadius: 3, mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Compose SaaS Broadcast Announcement
          </Typography>

          <Stack spacing={2}>
            <TextField
              label="Notification Title"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Target Gym Group"
                fullWidth
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
              >
                <MenuItem value="All">All Customer Gyms</MenuItem>
                <MenuItem value="Single">Single Gym</MenuItem>
              </TextField>

              {targetType === "Single" && (
                <TextField
                  select
                  label="Select Customer Gym"
                  fullWidth
                  value={selectedGymId}
                  onChange={(e) => setSelectedGymId(e.target.value)}
                >
                  {gyms.map((g) => (
                    <MenuItem key={g._id} value={g._id}>
                      {g.gymName} ({g.email})
                    </MenuItem>
                  ))}
                </TextField>
              )}
            </Stack>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                Delivery Channels:
              </Typography>
              <FormGroup row>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={channels.Email}
                      onChange={(e) => setChannels({ ...channels, Email: e.target.checked })}
                    />
                  }
                  label="Email"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={channels.SMS}
                      onChange={(e) => setChannels({ ...channels, SMS: e.target.checked })}
                    />
                  }
                  label="SMS"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={channels.Push}
                      onChange={(e) => setChannels({ ...channels, Push: e.target.checked })}
                    />
                  }
                  label="Mobile Push Notification"
                />
              </FormGroup>
            </Box>

            <TextField
              label="Message Body"
              fullWidth
              multiline
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <Box>
              <Button
                variant="contained"
                startIcon={<BroadcastIcon />}
                onClick={handleSendBroadcast}
                sx={{ borderRadius: 2, bgcolor: "#2563EB", textTransform: "none", px: 4, py: 1 }}
              >
                Broadcast Notification
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Broadcast History Table */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Sent Announcement History
      </Typography>
      <Card sx={{ borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Title & Message</strong></TableCell>
                <TableCell><strong>Target Group</strong></TableCell>
                <TableCell><strong>Channels</strong></TableCell>
                <TableCell><strong>Sent Date</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {notifications.map((n) => (
                <TableRow key={n._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {n.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {n.message}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={n.targetType} size="small" color="primary" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      {n.channels?.map((c) => (
                        <Chip key={c} label={c} size="small" />
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell>{dayjs(n.createdAt).format("DD MMM YYYY, HH:mm")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </Box>
  );
};

export default NotificationsPage;
