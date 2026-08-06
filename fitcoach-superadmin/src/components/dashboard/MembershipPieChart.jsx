import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  Typography,
  Skeleton,
  Alert,
  Box,
  Stack,
} from "@mui/material";
import PieChartRoundedIcon from "@mui/icons-material/PieChartRounded";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import dashboardService from "../../services/dashboardService";

const COLORS = ["#2563EB", "#0EA5E9", "#22C55E", "#F59E0B", "#7C3AED", "#E11D48"];

const MembershipPieChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getMembershipDistribution();

        const formatted = (res?.data || []).map((item) => ({
          name: item._id || "Unknown",
          value: item.totalMembers || 0,
        }));

        if (isMounted) setData(formatted);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              "Failed to load membership distribution"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  const hasData = data.some((item) => item.value > 0);
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card sx={{ borderRadius: 4, height: 420 }}>
      <CardContent>
        <Stack direction="row" spacing={1.25} alignItems="center" mb={2}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              background: "linear-gradient(135deg, #7C3AED, #A78BFA)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <PieChartRoundedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Typography variant="h6" fontWeight={700}>
            Membership Distribution
          </Typography>
        </Stack>

        {loading && (
          <Skeleton variant="circular" width={200} height={200} sx={{ mx: "auto", mt: 3 }} />
        )}

        {!loading && error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && !hasData && (
          <Box sx={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Typography color="text.secondary">
              No membership plans purchased yet
            </Typography>
          </Box>
        )}

        {!loading && !error && hasData && (
          <Box sx={{ position: "relative" }}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={64}
                  outerRadius={100}
                  paddingAngle={3}
                  cornerRadius={6}
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: "none",
                    boxShadow: "0 12px 28px rgba(15,23,42,0.15)",
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <Box
              sx={{
                position: "absolute",
                top: "39%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <Typography variant="h5" fontWeight={800}>
                {total}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Members
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default MembershipPieChart;