import { useEffect, useMemo, useState } from "react";

import { Chip, Alert, Stack, Avatar, Typography } from "@mui/material";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";

import dashboardService from "../../services/dashboardService";
import DataTable from "../tables/DataTable";
import { formatDate, formatTime, getFullName, getInitials } from "../../utils/helper";

const RecentAttendanceTable = ({ limit = 8 }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getRecentAttendance(limit);
        if (isMounted) setRows(res?.data || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              "Failed to load recent attendance"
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
  }, [limit]);

  const columns = useMemo(
    () => [
      {
        field: "member",
        headerName: "Member",
        flex: 1,
        minWidth: 200,
        valueGetter: (value, row) => getFullName(row.member),
        renderCell: (params) => (
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ height: "100%" }}>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: 13,
                fontWeight: 700,
                bgcolor: "#F0F9FF",
                color: "#0EA5E9",
              }}
            >
              {getInitials(params.row.member)}
            </Avatar>
            <Stack sx={{ lineHeight: 1.1 }}>
              <Typography variant="body2" fontWeight={600}>
                {params.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {params.row.member?.memberCode || "-"}
              </Typography>
            </Stack>
          </Stack>
        ),
      },
      {
        field: "attendanceDate",
        headerName: "Date",
        width: 130,
        valueGetter: (value, row) => formatDate(row.attendanceDate),
      },
      {
        field: "checkInTime",
        headerName: "Check In",
        width: 110,
        valueGetter: (value, row) => formatTime(row.checkInTime),
      },
      {
        field: "checkOutTime",
        headerName: "Check Out",
        width: 110,
        valueGetter: (value, row) =>
          row.checkOutTime ? formatTime(row.checkOutTime) : "-",
      },
      {
        field: "entryMethod",
        headerName: "Entry Method",
        width: 150,
        renderCell: (params) => (
          <Chip
            label={params.value || "-"}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 600, borderColor: "#CBD5E1" }}
          />
        ),
      },
    ],
    []
  );

  if (!loading && error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <DataTable
      title="Recent Attendance"
      icon={<EventAvailableRoundedIcon sx={{ fontSize: 20 }} />}
      gradient={["#7C3AED", "#A78BFA"]}
      rows={rows}
      columns={columns}
      loading={loading}
      getRowId={(row) => row._id}
    />
  );
};

export default RecentAttendanceTable;