import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  Typography,
  Stack,
  Skeleton,
  Alert,
} from "@mui/material";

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
import { formatCurrency, formatCompactNumber } from "../../utils/helper";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <Card sx={{ p: 1.5, boxShadow: "0 8px 24px rgba(15,23,42,0.15)" }}>
      <Typography variant="body2" fontWeight={700}>
        {label}
      </Typography>
      <Typography variant="body2" color="primary.main">
        {formatCurrency(payload[0].value)}
      </Typography>
    </Card>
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

  return (
    <Card sx={{ borderRadius: 4, height: 420 }}>
      <CardContent>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={2}
        >
          <Typography variant="h6" fontWeight={700}>
            Revenue Overview
          </Typography>

          {!loading && !error && (
            <Typography variant="h6" fontWeight={700} color="primary.main">
              {formatCurrency(total)}
            </Typography>
          )}
        </Stack>

        {loading && <Skeleton variant="rounded" width="100%" height={320} />}

        {!loading && error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => formatCompactNumber(val)}
              />
              <Tooltip content={<CustomTooltip />} />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#2563EB"
                strokeWidth={3}
                fill="url(#revenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default RevenueChart;
