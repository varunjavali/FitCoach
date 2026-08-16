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
  Grid,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";

import {
  CloudQueue as StorageIcon,
  Backup as BackupIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";

import { getCloudAnalytics, triggerBackup, getBackups, deleteBackup } from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const CloudPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [anRes, bckRes] = await Promise.all([getCloudAnalytics(), getBackups()]);
      if (anRes.success) setAnalytics(anRes.data);
      if (bckRes.success) setBackups(bckRes.data);
    } catch (error) {
      toast.error("Failed to load cloud storage analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleManualBackup = async (gymId) => {
    try {
      const res = await triggerBackup(gymId);
      if (res.success) {
        toast.success("Manual cloud backup created.");
        loadData();
      }
    } catch (error) {
      toast.error("Backup failed.");
    }
  };

  const handleDeleteBackup = async (id) => {
    if (!window.confirm("Delete this cloud backup archive?")) return;
    try {
      const res = await deleteBackup(id);
      if (res.success) {
        toast.success("Backup archive deleted.");
        loadData();
      }
    } catch (error) {
      toast.error("Deletion failed.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            Cloud Storage & Resources
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor per-gym cloud storage quotas, automated database backups, and restoration logs
          </Typography>
        </Box>
      </Stack>

      {/* Customer Gym Storage Usage List */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Customer Gym Cloud Storage Quotas & Backup Actions
      </Typography>
      <Card sx={{ borderRadius: 3, mb: 4 }}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Customer Gym</strong></TableCell>
                <TableCell><strong>Code</strong></TableCell>
                <TableCell><strong>Storage Used</strong></TableCell>
                <TableCell><strong>Storage Quota</strong></TableCell>
                <TableCell><strong>Quota Status</strong></TableCell>
                <TableCell align="right"><strong>Backup Action</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {analytics?.gyms?.map((g) => {
                const usedGB = (g.storageUsageBytes / (1024 * 1024 * 1024)).toFixed(2);
                const limitGB = (g.storageLimitBytes / (1024 * 1024 * 1024)).toFixed(1);
                const pct = Math.min(100, Math.round((g.storageUsageBytes / (g.storageLimitBytes || 1)) * 100));

                return (
                  <TableRow key={g._id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {g.gymName}
                      </Typography>
                    </TableCell>
                    <TableCell>{g.gymCode}</TableCell>
                    <TableCell>{usedGB} GB</TableCell>
                    <TableCell>{limitGB} GB</TableCell>
                    <TableCell>
                      <Chip
                        label={`${pct}% Used`}
                        size="small"
                        color={pct > 90 ? "error" : pct > 75 ? "warning" : "success"}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<BackupIcon />}
                        onClick={() => handleManualBackup(g._id)}
                      >
                        Trigger Cloud Backup
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Cloud Backup History */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Automated & Manual Backup History
      </Typography>
      <Card sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: "#F8FAFC" }}>
            <TableRow>
              <TableCell><strong>Backup ID</strong></TableCell>
              <TableCell><strong>Gym</strong></TableCell>
              <TableCell><strong>File Name</strong></TableCell>
              <TableCell><strong>Size</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Created At</strong></TableCell>
              <TableCell align="right"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {backups.map((b) => (
              <TableRow key={b._id} hover>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {b.backupId}
                  </Typography>
                </TableCell>
                <TableCell>{b.gym?.gymName}</TableCell>
                <TableCell>{b.fileName}</TableCell>
                <TableCell>{(b.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB</TableCell>
                <TableCell>
                  <Chip label={b.backupType} size="small" variant="outlined" />
                </TableCell>
                <TableCell>{dayjs(b.createdAt).format("DD MMM YYYY, HH:mm")}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Delete Backup">
                    <IconButton size="small" color="error" onClick={() => handleDeleteBackup(b._id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};

export default CloudPage;
