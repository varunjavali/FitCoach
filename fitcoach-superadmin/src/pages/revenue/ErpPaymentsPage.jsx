import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
} from "@mui/material";

import {
  ReceiptLong as InvoiceIcon,
  Payments as PaymentIcon,
  Add as AddIcon,
} from "@mui/icons-material";

import { getInvoices, getPayments, refundPayment, createInvoice, getGyms } from "../../services/saasService";
import toast from "react-hot-toast";
import dayjs from "dayjs";

const ErpPaymentsPage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Invoice Modal
  const [openInvModal, setOpenInvModal] = useState(false);
  const [gyms, setGyms] = useState([]);
  const [invData, setInvData] = useState({
    gymId: "",
    amount: 2999,
    taxAmount: 540,
    discountAmount: 0,
    notes: "FitCoach ERP Monthly Subscription Fee",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, payRes, gymRes] = await Promise.all([getInvoices(), getPayments(), getGyms()]);
      if (invRes.success) setInvoices(invRes.data);
      if (payRes.success) setPayments(payRes.data);
      if (gymRes.success) setGyms(gymRes.data);
    } catch (error) {
      toast.error("Failed to load ERP billing data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerateInvoice = async () => {
    try {
      const res = await createInvoice(invData);
      if (res.success) {
        toast.success("ERP Invoice generated successfully.");
        setOpenInvModal(false);
        loadData();
      }
    } catch (error) {
      toast.error("Failed to generate invoice.");
    }
  };

  const handleRefund = async (paymentId) => {
    const reason = prompt("Enter refund reason:");
    if (!reason) return;

    try {
      const res = await refundPayment(paymentId, null, reason);
      if (res.success) {
        toast.success("Payment refunded.");
        loadData();
      }
    } catch (error) {
      toast.error("Refund failed.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing={-0.5}>
            ERP Payments & Invoices
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage SaaS transactions, billing invoices, refunds, and coupons for Gym Owner customer accounts
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenInvModal(true)}
          sx={{ borderRadius: 2, bgcolor: "#2563EB", textTransform: "none" }}
        >
          Generate ERP Invoice
        </Button>
      </Stack>

      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} sx={{ px: 2 }}>
          <Tab label="Invoices" icon={<InvoiceIcon />} iconPosition="start" />
          <Tab label="Payment Transactions" icon={<PaymentIcon />} iconPosition="start" />
        </Tabs>
      </Card>

      <Card sx={{ borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : tabValue === 0 ? (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Invoice #</strong></TableCell>
                <TableCell><strong>Customer Gym</strong></TableCell>
                <TableCell><strong>Subtotal</strong></TableCell>
                <TableCell><strong>Tax</strong></TableCell>
                <TableCell><strong>Total Amount</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Due Date</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {inv.invoiceNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{inv.gym?.gymName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {inv.gym?.email}
                    </Typography>
                  </TableCell>
                  <TableCell>₹{inv.amount}</TableCell>
                  <TableCell>₹{inv.taxAmount}</TableCell>
                  <TableCell>
                    <strong>₹{inv.totalAmount}</strong>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={inv.status}
                      size="small"
                      color={inv.status === "Paid" ? "success" : inv.status === "Overdue" ? "error" : "warning"}
                    />
                  </TableCell>
                  <TableCell>{dayjs(inv.dueDate).format("DD MMM YYYY")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell><strong>Transaction ID</strong></TableCell>
                <TableCell><strong>Customer Gym</strong></TableCell>
                <TableCell><strong>Payment Method</strong></TableCell>
                <TableCell><strong>Amount</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {p.transactionId}
                    </Typography>
                  </TableCell>
                  <TableCell>{p.gym?.gymName}</TableCell>
                  <TableCell>{p.paymentMethod}</TableCell>
                  <TableCell>₹{p.amount}</TableCell>
                  <TableCell>
                    <Chip
                      label={p.status}
                      size="small"
                      color={p.status === "Success" ? "success" : p.status === "Refunded" ? "default" : "error"}
                    />
                  </TableCell>
                  <TableCell>{dayjs(p.createdAt).format("DD MMM YYYY, HH:mm")}</TableCell>
                  <TableCell align="right">
                    {p.status === "Success" && (
                      <Button size="small" color="error" onClick={() => handleRefund(p._id)}>
                        Refund
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Invoice Modal */}
      <Dialog open={openInvModal} onClose={() => setOpenInvModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Generate Customer ERP Invoice</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              select
              label="Select Customer Gym"
              fullWidth
              value={invData.gymId}
              onChange={(e) => setInvData({ ...invData, gymId: e.target.value })}
            >
              {gyms.map((g) => (
                <MenuItem key={g._id} value={g._id}>
                  {g.gymName} ({g.email})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Base Amount (INR)"
              type="number"
              fullWidth
              value={invData.amount}
              onChange={(e) => setInvData({ ...invData, amount: Number(e.target.value) })}
            />
            <TextField
              label="Tax Amount (INR)"
              type="number"
              fullWidth
              value={invData.taxAmount}
              onChange={(e) => setInvData({ ...invData, taxAmount: Number(e.target.value) })}
            />
            <TextField
              label="Discount Amount (INR)"
              type="number"
              fullWidth
              value={invData.discountAmount}
              onChange={(e) => setInvData({ ...invData, discountAmount: Number(e.target.value) })}
            />
            <TextField
              label="Notes"
              fullWidth
              value={invData.notes}
              onChange={(e) => setInvData({ ...invData, notes: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInvModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleGenerateInvoice} sx={{ bgcolor: "#2563EB" }}>
            Create Invoice
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ErpPaymentsPage;
