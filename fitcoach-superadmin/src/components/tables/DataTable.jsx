import {
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
} from "@mui/material";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";

import { DataGrid } from "@mui/x-data-grid";

const EmptyState = () => (
  <Stack
    alignItems="center"
    justifyContent="center"
    spacing={1}
    sx={{ height: "100%", color: "text.secondary" }}
  >
    <InboxRoundedIcon sx={{ fontSize: 32, opacity: 0.4 }} />
    <Typography variant="body2">No records to show yet</Typography>
  </Stack>
);

const DataTable = ({
  title,
  icon,
  gradient = ["#2563EB", "#3B82F6"],
  rows,
  columns,
  height = 420,
  loading = false,
  getRowId,
  pageSize = 5,
  headerAction = null,
  density = "standard",
}) => {
  return (
    <Card sx={{ borderRadius: 4 }}>
      <CardContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            {icon && (
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]})`,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
            )}
            <Typography variant="h6" fontWeight={700}>
              {title}
            </Typography>
          </Stack>

          {headerAction}
        </Stack>

        <div style={{ height, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            getRowId={getRowId || ((row) => row.id || row._id)}
            density={density}
            pageSizeOptions={[5, 10, 20]}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize,
                },
              },
            }}
            disableRowSelectionOnClick
            slots={{ noRowsOverlay: EmptyState }}
            sx={{
              border: "none",
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#F8FAFC",
                fontWeight: 700,
                borderRadius: "10px 10px 0 0",
              },
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                outline: "none",
              },
              "& .MuiDataGrid-row": {
                transition: "background-color 0.15s ease",
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "#F1F5F9",
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "1px solid #E2E8F0",
              },
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default DataTable;