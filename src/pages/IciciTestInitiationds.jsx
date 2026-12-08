import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import axios from "../api/ep1";
import global1 from "./global1";

const IciciTestInitiationds = () => {
  const [formData, setFormData] = useState({
    studentname: "Test Student",
    regno: "TEST001",
    amount: "1.00",
    email: "test@example.com",
    phone: "9999999999",
    paymentpurpose: "Testing ICICI Integration",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleInitiate = async () => {
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        colid: global1.colid,
        gatewayname: "ICICI",
        paymenttype: "TEST",
        user: global1.user || "ADMIN_TEST",
        frontendcallbackurl: `${window.location.origin}/universalpaymentcallbackds`,
      };

      const response = await axios.post("/api/v2/icicigatewayds/initiate", payload);
      const paymenturl = response.data?.data?.paymenturl;

      if (response.data.success && paymenturl) {
        window.location.href = paymenturl;
      } else {
        throw new Error(response.data.message || "Failed to initiate ICICI payment");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom align="center" color="primary">
          ICICI Payment Test Initiation
        </Typography>
        <Typography variant="body2" color="textSecondary" align="center" sx={{ mb: 3 }}>
          Enter details to verify the ICICI transaction flow.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box component="form" noValidate sx={{ mt: 1 }}>
          <TextField margin="normal" required fullWidth name="studentname" label="Student Name" value={formData.studentname} onChange={handleChange} />
          <TextField margin="normal" required fullWidth name="regno" label="Registration No" value={formData.regno} onChange={handleChange} />
          <TextField margin="normal" required fullWidth name="amount" label="Amount (INR)" type="number" value={formData.amount} onChange={handleChange} />
          <TextField margin="normal" required fullWidth name="email" label="Email Address" value={formData.email} onChange={handleChange} />
          <TextField margin="normal" required fullWidth name="phone" label="Phone Number" value={formData.phone} onChange={handleChange} />
          <TextField margin="normal" required fullWidth name="paymentpurpose" label="Payment Purpose" value={formData.paymentpurpose} onChange={handleChange} />

          <Button fullWidth variant="contained" color="primary" size="large" onClick={handleInitiate} disabled={loading} sx={{ mt: 3, mb: 2, height: 50 }}>
            {loading ? <CircularProgress size={24} color="inherit" /> : "Initiate ICICI Payment"}
          </Button>
        </Box>

        <Divider sx={{ my: 3 }} />
        <Typography variant="caption" color="textSecondary" display="block">
          This will call the ICICI initiateSale flow and redirect to the ICICI auth page.
        </Typography>
      </Paper>
    </Container>
  );
};

export default IciciTestInitiationds;
