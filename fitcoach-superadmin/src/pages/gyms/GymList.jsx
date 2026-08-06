import { useNavigate } from "react-router-dom";

import {
  Box,
  Button,
  Chip,
  Avatar,
  Stack,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import DataTable from "../../components/tables/DataTable";

const GymList = () => {
  const navigate = useNavigate();

  const columns = [
    {
      field: "logo",
      headerName: "",
      width: 80,
      sortable: false,
      renderCell: () => (
        <Avatar
          sx={{
            bgcolor: "#2563EB",
          }}
        >
          G
        </Avatar>
      ),
    },

    {
      field: "gymName",
      headerName: "Gym Name",
      flex: 1.4,
    },

    {
      field: "owner",
      headerName: "Owner",
      flex: 1,
    },

    {
      field: "city",
      headerName: "City",
      flex: 1,
    },

    {
      field: "plan",
      headerName: "Plan",
      flex: 1,
    },

    {
      field: "branches",
      headerName: "Branches",
      flex: 1,
    },

    {
      field: "members",
      headerName: "Members",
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

    {
      field: "actions",
      headerName: "Actions",
      width: 170,
      sortable: false,

      renderCell: (params) => (
        <Stack
          direction="row"
          spacing={1}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={() =>
              navigate(
                `/gyms/${params.row.id}`
              )
            }
          >
            View
          </Button>

          <Button
            size="small"
            variant="contained"
            onClick={() =>
              navigate(
                `/gyms/edit/${params.row.id}`
              )
            }
          >
            Edit
          </Button>
        </Stack>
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
          Gyms
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() =>
            navigate("/gyms/add")
          }
        >
          Add Gym
        </Button>

      </Box>

      <DataTable
        title="Registered Gyms"
        rows={rows}
        columns={columns}
      />

    </Box>
  );
};

export default GymList;