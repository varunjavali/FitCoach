import { useEffect, useState } from "react";
import { Box, Typography, Card, CardContent, Stack, CircularProgress, Grid } from "@mui/material";
import { getReports } from "../../services/gymAdminService";
import toast from "react-hot-toast";

const ReportsPage = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getReports();
      if (res.success) setReports(res.data);
    } catch { toast.error("Failed to load reports."); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>Gym Analytics & Reports</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Comprehensive reporting on revenue, member growth, attendance, and branch performance</Typography>

      {loading ? (
        <Box sx={{ p: 5, textAlign: "center" }}><CircularProgress sx={{ color: "#10B981" }} /></Box>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Revenue Analytics</Typography>
              <Typography variant="body2" color="text.secondary">Total Revenue Logged: ₹{reports?.totalRevenue || 0}</Typography>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Member Growth</Typography>
              <Typography variant="body2" color="text.secondary">Total Active Members: {reports?.activeMembers || 0}</Typography>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default ReportsPage;
