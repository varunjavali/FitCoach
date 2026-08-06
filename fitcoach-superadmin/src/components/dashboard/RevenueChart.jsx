import { useEffect, useMemo, useState } from "react";

import {
  Card,
  CardContent,
  Typography,
  Stack,
  Skeleton,
  Alert,
  Chip,
  Box,
} from "@mui/material";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import dashboardService from "../../services/dashboardService";
import { formatCurrency, formatCompactNumber, computeTrend } from "../../utils/helper";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <Box
      sx={{
        px: 1.75,
        py: 1.25,
        borderRadius: 2,
        bgcolor: "#0F172A",
        color: "#fff",
        boxShadow: "0 12px 28px rgba(15,23,42,0.35)",
      }}
    >
      <Typography variant="caption" sx={{ opacity: 0.7 }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={700}>
        {formatCurrency(payload[0].value)}
      </Typography>
    </Box>
  );
};

const RevenueChart = ({ year }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getRevenueChart(year);
        if (isMounted) setData(res?.data || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Failed to load revenue data"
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
  }, [year]);

  const total = data.reduce((sum, item) => sum + (item.revenue || 0), 0);

  // Trend from the two most recent non-zero months in the real series
  const trend = useMemo(() => {
    const withData = data.filter((d) => d.revenue > 0);
    if (withData.length < 2) return null;

    const [prev, curr] = withData.slice(-2);
    return computeTrend(curr.revenue, prev.revenue);
  }, [data]);

  return (
    <Card sx={{ borderRadius: 4, height: 420 }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUpRoundedIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
                Revenue Overview
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Paid collections by month
              </Typography>
            </Box>
          </Stack>

          {!loading && !error && (
            <Stack alignItems="flex-end">
              <Typography variant="h6" fontWeight={800} color="primary.main">
                {formatCurrency(total)}
              </Typography>
              {trend && (
                <Chip
                  size="small"
                  icon={
                    trend.direction === "up" ? (
                      <ArrowUpwardRoundedIcon sx={{ fontSize: "14px !important" }} />
                    ) : (
                      <ArrowDownwardRoundedIcon sx={{ fontSize: "14px !important" }} />
                    )
                  }
                  label={`${trend.percent}% vs last month`}
                  sx={{
                    mt: 0.5,
                    height: 22,
                    fontWeight: 700,
                    fontSize: "0.7rem",
                    color: trend.direction === "up" ? "#15803D" : "#B91C1C",
                    bgcolor: trend.direction === "up" ? "#DCFCE7" : "#FEE2E2",
                  }}
                />
              )}
            </Stack>
          )}
        </Stack>

        {loading && <Skeleton variant="rounded" width="100%" height={300} />}

        {!loading && error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ left: -10 }}>
              <defs>
                <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                tickFormatter={(val) => formatCompactNumber(val)}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#2563EB", strokeDasharray: "4 4" }} />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#2563EB"
                strokeWidth={3}
                fill="url(#revenue)"
                activeDot={{ r: 6, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default RevenueChart;