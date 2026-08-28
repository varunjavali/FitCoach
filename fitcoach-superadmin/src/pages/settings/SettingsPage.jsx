import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  TextField,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  CircularProgress,
} from "@mui/material";

import {
  Email as SmtpIcon,
  Payment as GatewayIcon,
  AttachMoney as CurrencyIcon,
  Palette as BrandingIcon,
  Security as SecurityIcon,
  Build as MaintenanceIcon,
} from "@mui/icons-material";

import { getSettings, updateSettings } from "../../services/saasService";
import toast from "react-hot-toast";

const SettingsPage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);

  // Settings State
  const [smtp, setSmtp] = useState({ host: "smtp.fitcoacherp.com", port: "587", user: "noreply@fitcoacherp.com", password: "••••••••" });
  const [gateway, setGateway] = useState({ razorpayKeyId: "rzp_live_12345678", razorpaySecret: "••••••••", currency: "INR" });
  const [branding, setBranding] = useState({ appTitle: "FitCoach ERP", supportEmail: "support@fitcoacherp.com", primaryColor: "#2563EB" });
  const [security, setSecurity] = useState({ require2FA: true, sessionTimeoutMinutes: 60, maintenanceMode: false });

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await getSettings();
      if (res.success && res.data) {
        if (res.data.SMTP) setSmtp((prev) => ({ ...prev, ...res.data.SMTP }));
        if (res.data.PaymentGateway) setGateway((prev) => ({ ...prev, ...res.data.PaymentGateway }));
        if (res.data.Branding) setBranding((prev) => ({ ...prev, ...res.data.Branding }));
        if (res.data.Security) setSecurity((prev) => ({ ...prev, ...res.data.Security }));
      }
    } catch (error) {
      toast.error("Failed to load settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (category, settingsObj) => {
    try {
      const res = await updateSettings(category, settingsObj);
      if (res.success) {
        toast.success(`Settings for ${category} updated.`);
      }
    } catch (error) {
      toast.error("Save failed.");
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Typography variant="h4" fontWeight={800} letterSpacing={-0.5} sx={{ mb: 1 }}>
        Global System Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure SMTP email servers, SaaS payment gateways, taxes, application branding, and security parameters
      </Typography>

      <Card sx={{ borderRadius: 3, mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ px: 2 }}>
          <Tab label="SMTP Email" icon={<SmtpIcon />} iconPosition="start" />
          <Tab label="Payment Gateways" icon={<GatewayIcon />} iconPosition="start" />
          <Tab label="Application Branding" icon={<BrandingIcon />} iconPosition="start" />
          <Tab label="Security & Maintenance" icon={<SecurityIcon />} iconPosition="start" />
        </Tabs>
      </Card>

      {loading ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <CircularProgress />
        </Box>
      ) : (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            {tabValue === 0 && (
              <Stack spacing={2} sx={{ maxWidth: 600 }}>
                <Typography variant="h6" fontWeight={700}>SMTP Mail Configuration</Typography>
                <TextField label="SMTP Host" fullWidth value={smtp.host} onChange={(e) => setSmtp({ ...smtp, host: e.target.value })} />
                <TextField label="SMTP Port" fullWidth value={smtp.port} onChange={(e) => setSmtp({ ...smtp, port: e.target.value })} />
                <TextField label="SMTP User Email" fullWidth value={smtp.user} onChange={(e) => setSmtp({ ...smtp, user: e.target.value })} />
                <TextField label="SMTP Password" type="password" fullWidth value={smtp.password} onChange={(e) => setSmtp({ ...smtp, password: e.target.value })} />
                <Button variant="contained" onClick={() => handleSave("SMTP", smtp)} sx={{ bgcolor: "#2563EB", textTransform: "none", width: 200 }}>
                  Save SMTP Settings
                </Button>
              </Stack>
            )}

            {tabValue === 1 && (
              <Stack spacing={2} sx={{ maxWidth: 600 }}>
                <Typography variant="h6" fontWeight={700}>SaaS Payment Gateway Configuration</Typography>
                <TextField label="Razorpay Key ID" fullWidth value={gateway.razorpayKeyId} onChange={(e) => setGateway({ ...gateway, razorpayKeyId: e.target.value })} />
                <TextField label="Razorpay Key Secret" type="password" fullWidth value={gateway.razorpaySecret} onChange={(e) => setGateway({ ...gateway, razorpaySecret: e.target.value })} />
                <TextField label="Platform Default Currency" fullWidth value={gateway.currency} onChange={(e) => setGateway({ ...gateway, currency: e.target.value })} />
                <Button variant="contained" onClick={() => handleSave("PaymentGateway", gateway)} sx={{ bgcolor: "#2563EB", textTransform: "none", width: 200 }}>
                  Save Payment Settings
                </Button>
              </Stack>
            )}

            {tabValue === 2 && (
              <Stack spacing={2} sx={{ maxWidth: 600 }}>
                <Typography variant="h6" fontWeight={700}>FitCoach ERP Branding & Identity</Typography>
                <TextField label="Application Name" fullWidth value={branding.appTitle} onChange={(e) => setBranding({ ...branding, appTitle: e.target.value })} />
                <TextField label="Platform Support Email" fullWidth value={branding.supportEmail} onChange={(e) => setBranding({ ...branding, supportEmail: e.target.value })} />
                <TextField label="Primary Color Hex" fullWidth value={branding.primaryColor} onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })} />
                <Button variant="contained" onClick={() => handleSave("Branding", branding)} sx={{ bgcolor: "#2563EB", textTransform: "none", width: 200 }}>
                  Save Branding
                </Button>
              </Stack>
            )}

            {tabValue === 3 && (
              <Stack spacing={2} sx={{ maxWidth: 600 }}>
                <Typography variant="h6" fontWeight={700}>Platform Security & Maintenance</Typography>
                <FormControlLabel
                  control={<Switch checked={security.require2FA} onChange={(e) => setSecurity({ ...security, require2FA: e.target.checked })} />}
                  label="Enforce 2FA for Super Admin Login"
                />
                <FormControlLabel
                  control={<Switch checked={security.maintenanceMode} onChange={(e) => setSecurity({ ...security, maintenanceMode: e.target.checked })} />}
                  label="Enable Platform Maintenance Mode"
                />
                <TextField
                  label="Session Timeout (Minutes)"
                  type="number"
                  fullWidth
                  value={security.sessionTimeoutMinutes}
                  onChange={(e) => setSecurity({ ...security, sessionTimeoutMinutes: Number(e.target.value) })}
                />
                <Button variant="contained" onClick={() => handleSave("Security", security)} sx={{ bgcolor: "#2563EB", textTransform: "none", width: 200 }}>
                  Save Security Settings
                </Button>
              </Stack>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default SettingsPage;
