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
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";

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
import { computeTrend } from "../../utils/helper";

const MemberGrowthChart = ({ year }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getMemberGrowth(year);
        if (isMounted) setData(res?.data || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Failed to load member growth"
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

  const trend = useMemo(() => {
    const withData = data.filter((d) => d.members > 0);
    if (withData.length < 2) return null;

    const [prev, curr] = withData.slice(-2);
    return computeTrend(curr.members, prev.members);
  }, [data]);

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
                background: "linear-gradient(135deg, #16A34A, #22C55E)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GroupsRoundedIcon sx={{ fontSize: 20 }} />
            </Box>
            <Typography variant="h6" fontWeight={700}>
              Member Growth
            </Typography>
          </Stack>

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
              label={`${trend.percent}%`}
              sx={{
                height: 22,
                fontWeight: 700,
                fontSize: "0.72rem",
                color: trend.direction === "up" ? "#15803D" : "#B91C1C",
                bgcolor: trend.direction === "up" ? "#DCFCE7" : "#FEE2E2",
              }}
            />
          )}
        </Stack>

        {loading && <Skeleton variant="rounded" width="100%" height={300} />}

        {!loading && error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ left: -10 }}>
              <defs>
                <linearGradient id="members" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{ fill: "#64748B", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: "none",
                  boxShadow: "0 12px 28px rgba(15,23,42,0.15)",
                }}
              />

              <Area
                type="monotone"
                dataKey="members"
                stroke="#16A34A"
                strokeWidth={3}
                fill="url(#members)"
                dot={{ r: 3, fill: "#16A34A" }}
                activeDot={{ r: 6, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default MemberGrowthChart;