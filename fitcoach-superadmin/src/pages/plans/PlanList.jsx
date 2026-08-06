import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Chip,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import DataTable from "../../components/tables/DataTable";

const PlanList = () => {
  const navigate = useNavigate();

  const columns = [
    {
      field: "planName",
      headerName: "Plan Name",
      flex: 1,
    },
    {
      field: "price",
      headerName: "Price",
      flex: 1,
      renderCell: (params) => `₹ ${params.value}`,
    },
    {
      field: "duration",
      headerName: "Duration",
      flex: 1,
      renderCell: (params) => `${params.value} Days`,
    },
    {
      field: "gyms",
      headerName: "Subscribed Gyms",
      flex: 1,
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === "Active"
              ? "success"
              : "error"
          }
        />
      ),
    },
  ];

  const rows = [];

  return (
    <Box>

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >

        <Typography
          variant="h4"
          fontWeight={700}
        >
          Plans
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() =>
            navigate("/plans/add")
          }
        >
          Add Plan
        </Button>

      </Box>

      <DataTable
        title="Plans"
        rows={rows}
        columns={columns}
      />

    </Box>
  );
};

export default PlanList;