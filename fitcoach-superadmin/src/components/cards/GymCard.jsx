import {
    Card,
    CardContent,
    Typography,
  } from "@mui/material";
  
  import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
  } from "recharts";
  
  const data = [
    {
      name: "Active",
      value: 85,
    },
    {
      name: "Trial",
      value: 20,
    },
    {
      name: "Expired",
      value: 10,
    },
    {
      name: "Suspended",
      value: 5,
    },
  ];
  
  const COLORS = [
    "#22C55E",
    "#F59E0B",
    "#EF4444",
    "#64748B",
  ];
  
  const GymChart = () => {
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
            Gym Status
          </Typography>
  
          <ResponsiveContainer
            width="100%"
            height={320}
          >
            <PieChart>
  
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={110}
                dataKey="value"
                label
              >
                {data.map(
                  (entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        COLORS[index]
                      }
                    />
                  )
                )}
              </Pie>
  
              <Tooltip />
  
              <Legend />
  
            </PieChart>
          </ResponsiveContainer>
  
        </CardContent>
      </Card>
    );
  };
  
  export default GymChart;