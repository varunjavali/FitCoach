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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Divider,
  Paper,
} from "@mui/material";

import {
  ConfirmationNumber as TicketIcon,
  Reply as ReplyIcon,
} from "@mui/icons-material";

import { getTickets, replyTicket, updateTicketStatus } from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const SupportPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ticket Dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMsg, setReplyMsg] = useState("");
  const [newStatus, setNewStatus] = useState("In_Progress");

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await getTickets();
      if (res.success) setTickets(res.data);
    } catch (error) {
      toast.error("Failed to load support tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSendReply = async () => {
    if (!replyMsg) return;
    try {
      const res = await replyTicket(selectedTicket._id, replyMsg, newStatus);
      if (res.success) {
        toast.success("Reply sent to customer.");
        setReplyMsg("");
        setSelectedTicket(res.data);
        loadTickets();
      }
    } catch (error) {
      toast.error("Failed to send reply.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            Customer Support Center
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage bug reports, feature requests, billing issues, and technical support tickets from Gym Owners
          </Typography>
        </Box>
      </Stack>

      <Card sx={{ borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Ticket #</strong></TableCell>
                <TableCell><strong>Customer Gym</strong></TableCell>
                <TableCell><strong>Subject & Category</strong></TableCell>
                <TableCell><strong>Priority</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Last Updated</strong></TableCell>
                <TableCell align="right"><strong>Action</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tickets.map((t) => (
                <TableRow key={t._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {t.ticketCode}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{t.gym?.gymName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t.gym?.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2">{t.subject}</Typography>
                    <Chip label={t.category} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={t.priority}
                      size="small"
                      color={t.priority === "Critical" ? "error" : t.priority === "High" ? "warning" : "default"}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={t.status}
                      size="small"
                      color={t.status === "Open" ? "error" : t.status === "Resolved" ? "success" : "info"}
                    />
                  </TableCell>
                  <TableCell>{dayjs(t.updatedAt).format("DD MMM YYYY, HH:mm")}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ReplyIcon />}
                      onClick={() => {
                        setSelectedTicket(t);
                        setNewStatus(t.status);
                        setOpenDialog(true);
                      }}
                    >
                      View & Reply
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Ticket Details & Reply Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Ticket Details: {selectedTicket?.ticketCode} - {selectedTicket?.subject}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 2 }}>
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
              <Chip label={`Gym: ${selectedTicket?.gym?.gymName}`} color="primary" variant="outlined" />
              <Chip label={`Category: ${selectedTicket?.category}`} />
              <Chip label={`Priority: ${selectedTicket?.priority}`} color="warning" />
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* Conversation Thread */}
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
              Ticket Thread:
            </Typography>
            <Stack spacing={1.5} sx={{ maxHeight: 300, overflowY: "auto", pr: 1 }}>
              {selectedTicket?.messages?.map((msg, idx) => (
                <Paper
                  key={idx}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: msg.senderType === "SuperAdmin" ? "#F0F9FF" : "#F8FAFC",
                    borderLeft: `4px solid ${msg.senderType === "SuperAdmin" ? "#0284C7" : "#64748B"}`,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle2" fontWeight={700}>
                      {msg.senderName} ({msg.senderType})
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {dayjs(msg.createdAt).format("DD MMM, HH:mm")}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {msg.message}
                  </Typography>
                </Paper>
              ))}
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* Reply Box */}
            <TextField
              label="Update Status"
              select
              fullWidth
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              sx={{ mb: 2 }}
            >
              <MenuItem value="Open">Open</MenuItem>
              <MenuItem value="In_Progress">In Progress</MenuItem>
              <MenuItem value="Pending_Customer">Pending Customer</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
              <MenuItem value="Closed">Closed</MenuItem>
            </TextField>

            <TextField
              label="Your Reply"
              fullWidth
              multiline
              rows={3}
              value={replyMsg}
              onChange={(e) => setReplyMsg(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Close</Button>
          <Button variant="contained" onClick={handleSendReply} sx={{ bgcolor: "#2563EB" }}>
            Submit Reply & Update Status
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SupportPage;
