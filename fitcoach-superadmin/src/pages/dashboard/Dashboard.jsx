import { Box, Grid, Typography, Stack } from "@mui/material";
import dayjs from "dayjs";

import SummaryCards from "../../components/dashboard/SummaryCards";
import RevenueChart from "../../components/dashboard/RevenueChart";
import MemberGrowthChart from "../../components/dashboard/MemberGrowthChart";
import AttendanceChart from "../../components/dashboard/AttendanceChart";
import MembershipPieChart from "../../components/dashboard/MembershipPieChart";
import RecentMembersTable from "../../components/dashboard/RecentMembersTable";
import RecentPaymentsTable from "../../components/dashboard/RecentPaymentsTable";
import RecentAttendanceTable from "../../components/dashboard/RecentAttendanceTable";

const getGreeting = () => {
  const hour = dayjs().hour();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const Dashboard = () => {
  return (
    <Box>
      <Stack sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
          {getGreeting()} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {dayjs().format("dddd, DD MMMM YYYY")} — here's what's happening across your gyms today.
        </Typography>
      </Stack>

      <SummaryCards />

      <Grid container spacing={3} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <RevenueChart />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <MembershipPieChart />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <MemberGrowthChart />
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <AttendanceChart />
        </Grid>
      </Grid>

      <Stack spacing={3} sx={{ mt: 3 }}>
        <RecentMembersTable />
        <RecentPaymentsTable />
        <RecentAttendanceTable />
      </Stack>
    </Box>
  );
};

export default Dashboard;