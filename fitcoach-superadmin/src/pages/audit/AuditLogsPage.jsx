import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Chip,
  CircularProgress,
} from "@mui/material";

import { History as AuditIcon } from "@mui/icons-material";
import { getAuditLogs } from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await getAuditLogs(search);
      if (res.success) setLogs(res.data);
    } catch (error) {
      toast.error("Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [search]);

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} letterSpacing={-0.5} sx={{ mb: 1 }}>
        System Audit Logs & Security Trace
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive security trace log of all administrative, financial, and operational events on FitCoach ERP
      </Typography>

      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <TextField
            label="Search Action, User, or Details..."
            fullWidth
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card sx={{ borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Timestamp</strong></TableCell>
                <TableCell><strong>Action Executed</strong></TableCell>
                <TableCell><strong>Actor / User</strong></TableCell>
                <TableCell><strong>Target Gym</strong></TableCell>
                <TableCell><strong>IP Address</strong></TableCell>
                <TableCell><strong>Details</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.map((l) => (
                <TableRow key={l._id} hover>
                  <TableCell>{dayjs(l.createdAt).format("DD MMM YYYY, HH:mm:ss")}</TableCell>
                  <TableCell>
                    <Chip label={l.action} size="small" color="primary" sx={{ fontWeight: 600 }} />
                  </TableCell>
                  <TableCell>{l.actorName || "Super Admin"}</TableCell>
                  <TableCell>{l.gym ? l.gym.gymName : "Platform Wide"}</TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ fontFamily: "monospace" }}>
                      {l.ipAddress || "127.0.0.1"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{l.details || "Action performed"}</Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </Box>
  );
};

export default AuditLogsPage;
