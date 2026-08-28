import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  LinearProgress,
  Divider,
  Paper,
  CircularProgress,
  Grid,
} from "@mui/material";

import {
  FitnessCenter as GymIcon,
  Business as BranchIcon,
  People as EmployeeIcon,
  Group as MemberIcon,
  AttachMoney as RevenueIcon,
  CardMembership as SubIcon,
  ConfirmationNumber as TicketIcon,
  CloudQueue as StorageIcon,
  Dns as ServerIcon,
  Storage as DbIcon,
  History as AuditIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";

import { getDashboardStats } from "../../services/saasService";
import dayjs from "dayjs";
import toast from "react-hot-toast";

const getGreeting = () => {
  const hour = dayjs().hour();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (error) {
      toast.error("Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            {getGreeting()} 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {dayjs().format("dddd, DD MMMM YYYY")} — FitCoach SaaS Platform Status & Metrics Overview
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadData}
          sx={{ borderRadius: 2, textTransform: "none" }}
        >
          Refresh Data
        </Button>
      </Stack>

      {/* KPI Cards Row 1: Key Multi-Tenant Numbers */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Total Gyms
                </Typography>
                <GymIcon sx={{ color: "#2563EB" }} />
              </Stack>
              <Typography variant="h4" fontWeight={800}>
                {stats?.totalGyms || 0}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip label={`${stats?.activeGyms || 0} Active`} size="small" color="success" />
                <Chip label={`${stats?.inactiveGyms || 0} Inactive`} size="small" color="default" />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Total Branches
                </Typography>
                <BranchIcon sx={{ color: "#7C3AED" }} />
              </Stack>
              <Typography variant="h4" fontWeight={800}>
                {stats?.totalBranches || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Across all active customer gyms
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Employees & Staff
                </Typography>
                <EmployeeIcon sx={{ color: "#059669" }} />
              </Stack>
              <Typography variant="h4" fontWeight={800}>
                {stats?.totalEmployees || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Gym Admins & Trainers
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Total Members (Count)
                </Typography>
                <MemberIcon sx={{ color: "#D97706" }} />
              </Stack>
              <Typography variant="h4" fontWeight={800}>
                {stats?.totalMembers || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Global platform aggregate
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* KPI Cards Row 2: SaaS Financials & Subscriptions */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: 3, bgcolor: "#0F172A", color: "#fff" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ color: "#94A3B8" }}>
                  Monthly SaaS Revenue
                </Typography>
                <RevenueIcon sx={{ color: "#10B981" }} />
              </Stack>
              <Typography variant="h3" fontWeight={800} sx={{ color: "#10B981" }}>
                ₹{(stats?.monthlySaasRevenue || 0).toLocaleString()}
              </Typography>
              <Typography variant="caption" sx={{ color: "#64748B", mt: 1, display: "block" }}>
                FitCoach ERP Subscriptions & Upgrades
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Active Subscriptions
                </Typography>
                <SubIcon sx={{ color: "#2563EB" }} />
              </Stack>
              <Typography variant="h4" fontWeight={800}>
                {stats?.activeSubscriptions || 0}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip label={`${stats?.pendingRenewals || 0} Pending Renewal`} size="small" color="warning" />
                <Chip label={`${stats?.expiredSubscriptions || 0} Expired`} size="small" color="error" />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Support Tickets Queue
                </Typography>
                <TicketIcon sx={{ color: "#DC2626" }} />
              </Stack>
              <Typography variant="h4" fontWeight={800}>
                {stats?.openSupportTickets || 0} <Typography component="span" variant="body1" color="text.secondary">/ {stats?.totalSupportTickets || 0} Total</Typography>
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                Unresolved customer issues
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Cloud Storage & Server Infrastructure Health */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, p: 1 }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <StorageIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Cloud Storage Usage
                </Typography>
              </Stack>

              <Box sx={{ mb: 1 }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Used: <strong>{stats?.cloudStorage?.usedGB} GB</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Limit: <strong>{stats?.cloudStorage?.limitGB} GB</strong>
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(
                    100,
                    ((stats?.cloudStorage?.usedBytes || 0) / (stats?.cloudStorage?.limitBytes || 1)) * 100
                  )}
                  sx={{ height: 10, borderRadius: 5 }}
                />
              </Box>

              <Typography variant="caption" color="text.secondary">
                Aggregated storage allocated across active customer gym cloud accounts
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, p: 1 }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <ServerIcon color="secondary" />
                <Typography variant="h6" fontWeight={700}>
                  System Health & Services
                </Typography>
              </Stack>

              <Stack direction="row" spacing={3}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Server Uptime
                  </Typography>
                  <Typography variant="body1" fontWeight={700}>
                    {Math.floor((stats?.serverHealth?.uptimeSeconds || 0) / 3600)} hrs
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Free Memory
                  </Typography>
                  <Typography variant="body1" fontWeight={700}>
                    {stats?.serverHealth?.systemMemoryFreeGB} GB
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Database State
                  </Typography>
                  <Chip
                    label={stats?.databaseHealth?.status || "Connected"}
                    color="success"
                    size="small"
                    icon={<DbIcon />}
                  />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Avg Latency
                  </Typography>
                  <Typography variant="body1" fontWeight={700}>
                    {stats?.apiUsage?.avgLatencyMs} ms
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Audit Logs Stream */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <AuditIcon color="action" />
            <Typography variant="h6" fontWeight={700}>
              Recent System Audit Activity
            </Typography>
          </Stack>
          <Divider sx={{ mb: 2 }} />

          {stats?.recentActivities && stats.recentActivities.length > 0 ? (
            <Stack spacing={2}>
              {stats.recentActivities.map((act) => (
                <Paper key={act._id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {act.action}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {act.details || "System operation executed"}
                      </Typography>
                    </Box>
                    <Box textAling="right">
                      <Chip label={act.actorName || "Super Admin"} size="small" variant="outlined" />
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                        {dayjs(act.createdAt).format("DD MMM, HH:mm")}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No recent audit activity logged.
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;