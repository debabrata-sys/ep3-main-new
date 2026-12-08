import React, { useEffect, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  FormControlLabel,
  Grid,
  Paper,
  Switch,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import ep1 from "../api/ep1";
import global1 from "./global1";

const Icicigatewayconfigds = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [configId, setConfigId] = useState(null);

  const [formData, setFormData] = useState({
    name: "ICICI Gateway",
    user: global1.user || "",
    colid: global1.colid || "",
    merchantid: "",
    aggregatorid: "",
    secretkey: "",
    environment: "test",
    saleurl: "",
    commandurl: "",
    settlementurl: "",
    isactive: true,
    notes: "",
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const response = await ep1.post("/api/v2/icicigatewayds/get", {
        colid: global1.colid,
      });

      if (response.data.success) {
        const data = response.data.data;
        setFormData(data);
        setConfigId(data._id);
      }
    } catch (err) {
      // First-time setup has no record yet.
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async () => {
    try {
      setError("");
      setSuccess("");

      if (!formData.merchantid || !formData.aggregatorid || !formData.secretkey) {
        setError("Merchant ID, Aggregator ID, and Secret Key are required");
        return;
      }

      const payload = {
        ...formData,
        user: formData.user || global1.user || "ADMIN",
        colid: formData.colid || global1.colid,
      };

      const response = configId
        ? await ep1.post(`/api/v2/icicigatewayds/update?id=${configId}`, payload)
        : await ep1.post("/api/v2/icicigatewayds/create", payload);

      if (response.data.success) {
        setSuccess("ICICI gateway settings saved successfully");
        if (!configId) setConfigId(response.data.data._id);
      } else {
        setError(response.data.message || "Failed to save configuration");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save ICICI gateway settings");
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <AppBar position="static" sx={{ background: "#1a237e" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ICICI Payment Gateway Configuration
          </Typography>
          <Button color="inherit" onClick={() => navigate("/dashdashfacnew")}>
            Back
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper sx={{ p: 4, borderRadius: 2 }} elevation={3}>
          <Typography variant="h5" gutterBottom color="primary">
            ICICI Merchant Settings
          </Typography>
          <Divider sx={{ mb: 3 }} />

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Merchant ID *" name="merchantid" value={formData.merchantid} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Aggregator ID *" name="aggregatorid" value={formData.aggregatorid} onChange={handleChange} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Secret Key *" name="secretkey" value={formData.secretkey} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Environment" name="environment" value={formData.environment} onChange={handleChange} SelectProps={{ native: true }}>
                <option value="test">Test (UAT)</option>
                <option value="prod">Production (Live)</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box display="flex" alignItems="center" height="100%">
                <FormControlLabel control={<Switch checked={formData.isactive} name="isactive" onChange={handleChange} color="primary" />} label="Active Status" />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Initiate Sale URL Override" name="saleurl" value={formData.saleurl || ""} onChange={handleChange} placeholder="Leave blank for default ICICI UAT/Production URL" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Command URL Override" name="commandurl" value={formData.commandurl || ""} onChange={handleChange} placeholder="Leave blank for default ICICI UAT/Production URL" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Settlement URL Override" name="settlementurl" value={formData.settlementurl || ""} onChange={handleChange} placeholder="Leave blank for default ICICI UAT/Production URL" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={2} label="Notes" name="notes" value={formData.notes || ""} onChange={handleChange} />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" size="large" onClick={handleSubmit} fullWidth sx={{ py: 1.5, fontWeight: "bold" }}>
                Save ICICI Settings
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </>
  );
};

export default Icicigatewayconfigds;
