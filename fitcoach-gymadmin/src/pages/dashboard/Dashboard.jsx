import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
} from "@mui/material";
import {
  People as MemberIcon,
  CardMembership as MembershipIcon,
  AttachMoney as RevenueIcon,
  QrCodeScanner as AttendanceIcon,
  TrendingUp as TrendIcon,
  Payments as PaymentsIcon,
  FitnessCenter as WorkoutIcon,
  RestaurantMenu as DietIcon,
  PersonAdd as NewMemberIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import {
  getDashboardStats,
  getRevenueChart,
  getMemberGrowthChart,
  getAttendanceChart,
  getMembershipDistribution,
  getRecentMembers,
  getRecentPayments,
  getRecentAttendance,
} from "../../services/gymAdminService";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency, formatDateTime, initials } from "../../utils/formatters";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"];

const chartTooltipStyle = {
  borderRadius: 8,
  border: "1px solid #e2e8f0",
  fontSize: 13,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
};

const EmptyMini = ({ text }) => (
  <Box sx={{ py: 4, textAlign: "center" }}>
    <Typography variant="body2" color="text.secondary">
      {text}
    </Typography>
  </Box>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [growthData, setGrowthData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [membershipPie, setMembershipPie] = useState([]);
  const [recentMembers, setRecentMembers] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [recentAttendance, setRecentAttendance] = useState([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        getDashboardStats(),
        getRevenueChart(dayjs().year()),
        getMemberGrowthChart(dayjs().year()),
        getAttendanceChart(),
        getMembershipDistribution(),
        getRecentMembers(6),
        getRecentPayments(6),
        getRecentAttendance(6),
      ]);

      const [summaryRes, revenueRes, growthRes, attRes, pieRes, rmRes, rpRes, raRes] =
        results.map((r) => (r.status === "fulfilled" ? r.value : null));

      if (summaryRes?.success) setSummary(summaryRes.data);
      if (revenueRes?.success) setRevenueData(revenueRes.data || []);
      if (growthRes?.success) setGrowthData(growthRes.data || []);
      if (attRes?.success) setAttendanceData(attRes.data || []);
      if (pieRes?.success) {
        setMembershipPie((pieRes.data || []).map((d) => ({
          name: d._id || "Plan",
          value: d.totalMembers || 0,
        })));
      }
      if (rmRes?.success) setRecentMembers(rmRes.data || []);
      if (rpRes?.success) setRecentPayments(rpRes.data || []);
      if (raRes?.success) setRecentAttendance(raRes.data || []);

      const failedCount = results.filter((r) => r.status === "rejected").length;
      if (failedCount === results.length) {
        toast.error("Failed to load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const getGreeting = () => {
    const hour = dayjs().hour();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <CircularProgress sx={{ color: "#10B981" }} />
      </Box>
    );
  }

  const members = summary?.members || {};
  const payments = summary?.payments || {};
  const attendance = summary?.attendance || {};

  return (
    <Box sx={{ pb: 4 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            {getGreeting()}, {user?.fullName?.split(" ")[0] || "Admin"} 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {dayjs().format("dddd, DD MMMM YYYY")} — {user?.gym?.gymName || "Gym Overview"}
          </Typography>
        </Box>
        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Chip
            icon={<ScheduleIcon fontSize="small" />}
            label={dayjs().format("hh:mm A")}
            variant="outlined"
          />
        </Box>
      </Stack>

      {/* KPI Row 1: Core Metrics */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Members"
            value={members.total ?? 0}
            icon={<MemberIcon sx={{ color: "#10B981" }} />}
            color="#10B981"
            subtitle={`${members.active ?? 0} active memberships`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Check-ins"
            value={attendance.today ?? 0}
            icon={<AttendanceIcon sx={{ color: "#3B82F6" }} />}
            color="#3B82F6"
            subtitle={`As of ${dayjs().format("hh:mm A")}`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Revenue"
            value={formatCurrency(payments.todayCollection ?? 0)}
            icon={<RevenueIcon sx={{ color: "#F59E0B" }} />}
            color="#F59E0B"
            subtitle="Collections today"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(payments.monthlyRevenue ?? 0)}
            icon={<TrendIcon sx={{ color: "#8B5CF6" }} />}
            color="#8B5CF6"
            subtitle={dayjs().format("MMMM YYYY")}
          />
        </Grid>
      </Grid>

      {/* KPI Row 2: Operational */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Expired Memberships"
            value={members.expired ?? 0}
            icon={<MembershipIcon sx={{ color: "#EF4444" }} />}
            color="#EF4444"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Payments"
            value={formatCurrency(payments.pendingAmount ?? 0)}
            icon={<PaymentsIcon sx={{ color: "#F59E0B" }} />}
            color="#F59E0B"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Workouts Today"
            value={summary?.workouts?.today ?? 0}
            icon={<WorkoutIcon sx={{ color: "#0EA5E9" }} />}
            color="#0EA5E9"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Diet Plans Today"
            value={summary?.diets?.today ?? 0}
            icon={<DietIcon sx={{ color: "#8B5CF6" }} />}
            color="#8B5CF6"
          />
        </Grid>
      </Grid>

      {/* Charts Row 1: Revenue + Growth + Distribution */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Monthly Revenue {dayjs().year()}
              </Typography>
              <Box sx={{ height: 280, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <RechartsTooltip contentStyle={chartTooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10B981"
                      strokeWidth={3}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Membership Distribution
              </Typography>
              <Box sx={{ height: 280 }}>
                {membershipPie.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={membershipPie}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={95}
                        dataKey="value"
                        nameKey="name"
                      >
                        {membershipPie.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <RechartsTooltip contentStyle={chartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyMini text="No membership distribution available" />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Row 2: Growth + Attendance */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Member Growth ({dayjs().year()})
              </Typography>
              <Box sx={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={growthData}>
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <RechartsTooltip contentStyle={chartTooltipStyle} />
                    <Bar dataKey="members" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Last 7 Days Check-ins
              </Typography>
              <Box sx={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceData}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <RechartsTooltip contentStyle={chartTooltipStyle} />
                    <Line
                      type="monotone"
                      dataKey="attendance"
                      stroke="#06EA5D"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#06EA5D" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity Row */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                <NewMemberIcon sx={{ color: "#10B981" }} fontSize="small" />
                <Typography variant="h6" fontWeight={700}>
                  Recent Members
                </Typography>
              </Stack>
              <Divider sx={{ mb: 1.5 }} />
              {recentMembers.length > 0 ? (
                <List dense sx={{ p: 0 }}>
                  {recentMembers.map((m) => (
                    <ListItem key={m._id} sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: "#10B981", width: 36, height: 36, fontSize: 13 }}>
                          {initials(m.fullName)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={<Typography variant="body2" fontWeight={600}>{m.fullName}</Typography>}
                        secondary={<Typography variant="caption" color="text.secondary">{m.branch?.branchName || "—"} • {formatDateTime(m.createdAt)}</Typography>}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <EmptyMini text="No recent members" />
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                <RevenueIcon sx={{ color: "#F59E0B" }} fontSize="small" />
                <Typography variant="h6" fontWeight={700}>
                  Recent Payments
                </Typography>
              </Stack>
              <Divider sx={{ mb: 1.5 }} />
              {recentPayments.length > 0 ? (
                <List sx={{ p: 0 }}>
                  {recentPayments.map((p) => (
                    <ListItem key={p._id} sx={{ px: 0 }}>
                      <ListItemText
                        primary={<Typography variant="body2" fontWeight={600}>{p.member?.fullName || "Member"}</Typography>}
                        secondary={<Typography variant="caption" color="text.secondary">{p.paymentMethod || "—"} • {formatDateTime(p.paymentDate)}</Typography>}
                      />
                      <Typography variant="body2" fontWeight={700} color="#059669">
                        {formatCurrency(p.amount)}
                      </Typography>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <EmptyMini text="No recent payments" />
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                <AttendanceIcon sx={{ color: "#3B82F6" }} fontSize="small" />
                <Typography variant="h6" fontWeight={700}>
                  Recent Check-ins
                </Typography>
              </Stack>
              <Divider sx={{ mb: 1.5 }} />
              {recentAttendance.length > 0 ? (
                <List sx={{ p: 0 }}>
                  {recentAttendance.map((a) => (
                    <ListItem key={a._id} sx={{ px: 0 }}>
                      <ListItemText>
                        <Typography variant="body2" fontWeight={600}>
                          {a.member?.fullName || "Member"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {a.entryMethod || "Manual"} • {formatDateTime(a.checkInTime)}
                        </Typography>
                      </ListItemText>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <EmptyMini text="No recent check-ins" />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;