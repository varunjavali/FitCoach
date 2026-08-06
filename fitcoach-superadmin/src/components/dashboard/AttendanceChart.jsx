import { useEffect, useMemo, useState } from "react";

import {
  Card,
  CardContent,
  Typography,
  Stack,
  Skeleton,
  Alert,
  Box,
} from "@mui/material";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import dayjs from "dayjs";

import dashboardService from "../../services/dashboardService";

const AttendanceChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getAttendanceChart();

        const formatted = (res?.data || []).map((item) => ({
          ...item,
          label: dayjs(item.date).format("ddd"),
          isToday: dayjs(item.date).isSame(dayjs(), "day"),
        }));

        if (isMounted) setData(formatted);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Failed to load attendance data"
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

  const weeklyTotal = useMemo(
    () => data.reduce((sum, d) => sum + (d.attendance || 0), 0),
    [data]
  );

  return (
    <Card sx={{ borderRadius: 4, height: 420 }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                background: "linear-gradient(135deg, #0EA5E9, #38BDF8)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <EventAvailableRoundedIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
                Attendance
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Last 7 days
              </Typography>
            </Box>
          </Stack>

          {!loading && !error && (
            <Typography variant="body2" fontWeight={700} color="text.secondary">
              {weeklyTotal} check-ins
            </Typography>
          )}
        </Stack>

        {loading && <Skeleton variant="rounded" width="100%" height={300} />}

        {!loading && error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{ fill: "#64748B", fontSize: 12 }} />
              <Tooltip
                cursor={{ fill: "rgba(14,165,233,0.08)" }}
                contentStyle={{
                  borderRadius: 10,
                  border: "none",
                  boxShadow: "0 12px 28px rgba(15,23,42,0.15)",
                }}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.date
                    ? dayjs(payload[0].payload.date).format("DD MMM YYYY")
                    : label
                }
              />

              <Bar dataKey="attendance" radius={[8, 8, 0, 0]} maxBarSize={36}>
                {data.map((entry) => (
                  <Cell key={entry.date} fill={entry.isToday ? "#0EA5E9" : "#BAE6FD"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default AttendanceChart;