import { useEffect, useMemo, useState } from "react";

import { Chip, Alert, Stack, Avatar, Typography } from "@mui/material";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";

import dashboardService from "../../services/dashboardService";
import DataTable from "../tables/DataTable";
import { formatDate, getFullName, getInitials, getStatusColor } from "../../utils/helper";

const RecentMembersTable = ({ limit = 8 }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getRecentMembers(limit);
        if (isMounted) setRows(res?.data || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Failed to load recent members"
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
        field: "name",
        headerName: "Member",
        flex: 1,
        minWidth: 200,
        valueGetter: (value, row) => getFullName(row),
        renderCell: (params) => (
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ height: "100%" }}>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: 13,
                fontWeight: 700,
                bgcolor: "#EFF6FF",
                color: "#2563EB",
              }}
            >
              {getInitials(params.row)}
            </Avatar>
            <Stack sx={{ lineHeight: 1.1 }}>
              <Typography variant="body2" fontWeight={600}>
                {params.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {params.row.memberCode}
              </Typography>
            </Stack>
          </Stack>
        ),
      },
      {
        field: "phone",
        headerName: "Phone",
        width: 140,
      },
      {
        field: "branchName",
        headerName: "Branch",
        width: 150,
        valueGetter: (value, row) => row.branch?.branchName || "-",
      },
      {
        field: "status",
        headerName: "Status",
        width: 120,
        renderCell: (params) => (
          <Chip
            label={params.value}
            color={getStatusColor(params.value)}
            size="small"
            sx={{ fontWeight: 700, fontSize: "0.72rem" }}
          />
        ),
      },
      {
        field: "createdAt",
        headerName: "Joined On",
        width: 140,
        valueGetter: (value, row) => formatDate(row.createdAt),
      },
    ],
    []
  );

  if (!loading && error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <DataTable
      title="Recent Members"
      icon={<PeopleAltRoundedIcon sx={{ fontSize: 20 }} />}
      gradient={["#2563EB", "#3B82F6"]}
      rows={rows}
      columns={columns}
      loading={loading}
      getRowId={(row) => row._id}
    />
  );
};

export default RecentMembersTable;