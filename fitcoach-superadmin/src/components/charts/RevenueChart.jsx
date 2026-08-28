import {
    Card,
    CardContent,
    Typography,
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
  
  const data = [
    { month: "Jan", revenue: 120000 },
    { month: "Feb", revenue: 180000 },
    { month: "Mar", revenue: 250000 },
    { month: "Apr", revenue: 300000 },
    { month: "May", revenue: 420000 },
    { month: "Jun", revenue: 500000 },
  ];
  
  const RevenueChart = () => {
    return (
      <Card sx={{ borderRadius: 4, height: 420 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} mb={3}>
            Revenue Overview
          </Typography>
  
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
  
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
  
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#2563EB"
                strokeWidth={3}
                fill="url(#revenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  };
  
  export default RevenueChart;