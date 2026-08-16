import { Box, Typography, Card, CardContent, Stack } from "@mui/material";
import { Notifications as NotifIcon } from "@mui/icons-material";

const NotificationsPage = () => {
  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>Announcements & Notifications</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Broadcast messages to gym members and staff</Typography>

      <Card sx={{ p: 4, borderRadius: 3, textAlign: "center" }}>
        <NotifIcon sx={{ fontSize: 50, color: "#10B981", mb: 1 }} />
        <Typography variant="h6" fontWeight={700}>System & Admin Notifications</Typography>
        <Typography variant="body2" color="text.secondary">No unread announcements at this time.</Typography>
      </Card>
    </Box>
  );
};

export default NotificationsPage;
