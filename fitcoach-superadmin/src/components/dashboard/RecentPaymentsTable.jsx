import { useEffect, useMemo, useState } from "react";

import { Chip, Alert, Stack, Avatar, Typography } from "@mui/material";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";

import dashboardService from "../../services/dashboardService";
import DataTable from "../tables/DataTable";
import {
  formatCurrency,
  formatDate,
  getFullName,
  getInitials,
  getStatusColor,
} from "../../utils/helper";

const RecentPaymentsTable = ({ limit = 8 }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getRecentPayments(limit);
        if (isMounted) setRows(res?.data || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Failed to load recent payments"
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
                bgcolor: "#ECFDF5",
                color: "#16A34A",
              }}
            >
              {getInitials(params.row.member)}
            </Avatar>
            <Stack sx={{ lineHeight: 1.1 }}>
              <Typography variant="body2" fontWeight={600}>
                {params.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {params.row.receiptNumber || params.row.paymentNumber}
              </Typography>
            </Stack>
          </Stack>
        ),
      },
      {
        field: "membershipNumber",
        headerName: "Membership",
        width: 140,
        valueGetter: (value, row) => row.membership?.membershipNumber || "-",
      },
      {
        field: "amount",
        headerName: "Amount",
        width: 130,
        renderCell: (params) => (
          <Typography variant="body2" fontWeight={700} color="text.primary">
            {formatCurrency(params.row.amount)}
          </Typography>
        ),
      },
      {
        field: "paymentMethod",
        headerName: "Method",
        width: 130,
      },
      {
        field: "paymentStatus",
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
        field: "paymentDate",
        headerName: "Date",
        width: 140,
        valueGetter: (value, row) => formatDate(row.paymentDate),
      },
    ],
    []
  );

  if (!loading && error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <DataTable
      title="Recent Payments"
      icon={<PaymentsRoundedIcon sx={{ fontSize: 20 }} />}
      gradient={["#0EA5E9", "#38BDF8"]}
      rows={rows}
      columns={columns}
      loading={loading}
      getRowId={(row) => row._id}
    />
  );
};

export default RecentPaymentsTable;