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
} from "@mui/material";

import { VpnKey as KeyIcon, Add as AddIcon } from "@mui/icons-material";
import { getLicenses, generateLicense, getGyms } from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const LicensesPage = () => {
  const [licenses, setLicenses] = useState([]);
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [openModal, setOpenModal] = useState(false);
  const [selectedGymId, setSelectedGymId] = useState("");
  const [validityDays, setValidityDays] = useState(365);

  const loadData = async () => {
    setLoading(true);
    try {
      const [licRes, gymRes] = await Promise.all([getLicenses(), getGyms()]);
      if (licRes.success) setLicenses(licRes.data);
      if (gymRes.success) setGyms(gymRes.data);
    } catch (error) {
      toast.error("Failed to load licenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerateLicense = async () => {
    if (!selectedGymId) return;
    try {
      const res = await generateLicense(selectedGymId, Number(validityDays));
      if (res.success) {
        toast.success("License key generated.");
        setOpenModal(false);
        loadData();
      }
    } catch (error) {
      toast.error("License generation failed.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            License Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Issue, validate, and track FitCoach ERP customer software licenses, grace periods, and expiration dates
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenModal(true)}
          sx={{ borderRadius: 2, bgcolor: "#2563EB", textTransform: "none" }}
        >
          Issue New License Key
        </Button>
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
                <TableCell><strong>License Key</strong></TableCell>
                <TableCell><strong>Customer Gym</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Issued Date</strong></TableCell>
                <TableCell><strong>Expiry Date</strong></TableCell>
                <TableCell><strong>Grace Period</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {licenses.map((lic) => (
                <TableRow key={lic._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ fontFamily: "monospace" }}>
                      {lic.licenseKey}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{lic.gym?.gymName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {lic.gym?.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={lic.status}
                      size="small"
                      color={lic.status === "Active" ? "success" : "error"}
                    />
                  </TableCell>
                  <TableCell>{dayjs(lic.issuedAt).format("DD MMM YYYY")}</TableCell>
                  <TableCell>{dayjs(lic.expiresAt).format("DD MMM YYYY")}</TableCell>
                  <TableCell>{lic.gracePeriodDays} Days</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* License Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Issue Software License Key</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              select
              label="Select Customer Gym"
              fullWidth
              value={selectedGymId}
              onChange={(e) => setSelectedGymId(e.target.value)}
            >
              {gyms.map((g) => (
                <MenuItem key={g._id} value={g._id}>
                  {g.gymName} ({g.gymCode})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Validity Duration (Days)"
              type="number"
              fullWidth
              value={validityDays}
              onChange={(e) => setValidityDays(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleGenerateLicense} sx={{ bgcolor: "#2563EB" }}>
            Generate License Key
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LicensesPage;
