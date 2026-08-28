import {
    Card,
    CardContent,
    Typography,
  } from "@mui/material";
  
  import {
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
  } from "recharts";
  
  const data = [
    {
      month: "Jan",
      members: 1200,
    },
    {
      month: "Feb",
      members: 1600,
    },
    {
      month: "Mar",
      members: 2100,
    },
    {
      month: "Apr",
      members: 2700,
    },
    {
      month: "May",
      members: 3400,
    },
    {
      month: "Jun",
      members: 4300,
    },
    {
      month: "Jul",
      members: 5200,
    },
    {
      month: "Aug",
      members: 6100,
    },
  ];
  
  const MemberChart = () => {
    return (
      <Card
        sx={{
          borderRadius: 4,
          height: 420,
        }}
      >
        <CardContent>
          <Typography
            variant="h6"
            fontWeight={700}
            mb={3}
          >
            Member Growth
          </Typography>
  
          <ResponsiveContainer
            width="100%"
            height={320}
          >
            <LineChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
              />
  
              <XAxis dataKey="month" />
  
              <YAxis />
  
              <Tooltip />
  
              <Line
                type="monotone"
                dataKey="members"
                stroke="#22C55E"
                strokeWidth={3}
                dot={{
                  r: 5,
                }}
                activeDot={{
                  r: 8,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  };
  
  export default MemberChart;