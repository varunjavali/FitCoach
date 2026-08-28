import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Grid,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  Chip,
} from "@mui/material";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

import { getReports } from "../../services/saasService";
import toast from "react-hot-toast";

const ReportsPage = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await getReports();
      if (res.success) setReports(res.data);
    } catch (error) {
      toast.error("Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} letterSpacing={-0.5} sx={{ mb: 1 }}>
        SaaS Platform Reports & Analytics
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive analytical insights on FitCoach SaaS revenue, customer gym growth, top paying clients, and plan distribution
      </Typography>

      {/* Revenue & Growth Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, p: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Monthly SaaS Revenue (INR)
              </Typography>
              <Box sx={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reports?.monthlyRevenue || []}>
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, p: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Gym Customer Onboarding Growth
              </Typography>
              <Box sx={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={reports?.gymGrowth || []}>
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <RechartsTooltip />
                    <Line type="monotone" dataKey="gymsAdded" stroke="#10B981" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Paying Gym Customers */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Top Paying Customer Gyms
      </Typography>
      <Card sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: "#F8FAFC" }}>
            <TableRow>
              <TableCell><strong>Gym Name</strong></TableCell>
              <TableCell><strong>Owner Name</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell align="right"><strong>Total SaaS Paid (INR)</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {reports?.topPayingGyms?.map((g) => (
              <TableRow key={g._id} hover>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {g.gymName}
                  </Typography>
                </TableCell>
                <TableCell>{g.ownerName}</TableCell>
                <TableCell>{g.email}</TableCell>
                <TableCell align="right">
                  <Chip label={`₹${g.totalPaid?.toLocaleString()}`} color="success" sx={{ fontWeight: 700 }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};

export default ReportsPage;
