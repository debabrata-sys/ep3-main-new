import React, { useState, useEffect } from "react";
import {
  Container,
  Box,
  Typography,
  Button,
  Alert,
  Paper,
  Grid,
  AppBar,
  Toolbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import MuiLink from "@mui/material/Link";
import { useNavigate, useLocation } from "react-router-dom";
import ep1 from "../api/ep1";
import global1 from "./global1";
import axios from "axios";

const Paymentcheckoutds = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const paymentData = location.state;

  const [gateways, setGateways] = useState([]);
  const [selectedGateway, setSelectedGateway] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [institutionData, setInstitutionData] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Redirect back if no payment data
  useEffect(() => {
    if (!paymentData) {
      navigate("/paymentcollectds");
      return;
    }
    fetchGateways();
    fetchInstitution();
  }, []);

  const fetchInstitution = async () => {
    try {
      const res = await axios.get(`https://epmain.azurewebsites.net/api/institution?colid=${paymentData?.colid || global1.colid}`);
      if (res.data && res.data.length > 0) {
        setInstitutionData(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch institution data', err);
    }
  };

  const fetchGateways = async () => {
    try {
      const response = await ep1.post("/api/v2/pgmasterds/getall", {
        colid: paymentData?.colid || global1.colid,
      });
      if (response.data.success) {
        const activeGateways = response.data.data.filter((g) => g.isactive);
        setGateways(activeGateways);
        if (activeGateways.length > 0) {
          setSelectedGateway(activeGateways[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch gateways", err);
      setError("Failed to load payment gateways.");
    }
  };

  const handleGatewayChange = (e) => {
    const gw = gateways.find((g) => g._id === e.target.value);
    setSelectedGateway(gw);
  };

  const handleInitiatePayment = async () => {
    if (!selectedGateway) {
      setError("Please select a payment gateway.");
      return;
    }
    if (!paymentData) {
      setError("Payment data is missing. Please go back and select a fee item.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const initiationPayload = {
        colid: paymentData.colid,
        name: paymentData.name,
        user: paymentData.user,
        // Lowercase fields (for Easebuzz)
        studentname: paymentData.studentname,
        regno: paymentData.regno,
        amount: paymentData.amount,
        email: paymentData.email,
        phone: paymentData.phone,
        // CamelCase fields (for HDFC/ICICI controller)
        studentName: paymentData.studentname,
        originalAmount: paymentData.amount,
        studentEmail: paymentData.email,
        studentPhone: paymentData.phone,
        // Gateway details
        gatewayname: selectedGateway.gatwayname,
        accountno: selectedGateway.accountno,
        paymenttype: "FEE",
        paymentType: "FEE",
        paymentpurpose: paymentData.feeitem || "Fee Payment",
        paymentPurpose: paymentData.feeitem || "Fee Payment",
        type: paymentData.type,
        ledgerid: paymentData.ledgerid,
        ledgerbalance: paymentData.ledgerbalance,
        feegroup: paymentData.feegroup,
        feeitem: paymentData.feeitem,
        feecategory: paymentData.feecategory,
        semester: paymentData.semester,
        installment: paymentData.installment,
        academicyear: paymentData.academicyear,
        academicYear: paymentData.academicyear,
        ledgerdetails: paymentData.ledgerdetails,
        frontendcallbackurl: `${window.location.origin}/universalpaymentcallbackds`,
        frontendCallbackUrl: `${window.location.origin}/universalpaymentcallbackds`,
        backendReturnUrl: `${ep1.defaults.baseURL}/api/v2/hdfcpaymentorderds/callback`,
      };

      // Ensure we use a relative path to hit the local server if running locally
      let apiPath = selectedGateway.api;
      if (apiPath.startsWith('http')) {
        try {
          const url = new URL(apiPath);
          apiPath = url.pathname;
        } catch (e) {
          console.error("Invalid API URL in gateway config", e);
        }
      }

      console.log(`[Checkout] Initiating payment via ${apiPath}`, initiationPayload);

      // Pre-submission check for required fields
      const missing = [];
      if (!initiationPayload.studentname) missing.push("Student Name");
      if (!initiationPayload.regno) missing.push("Registration No");
      if (!initiationPayload.email) missing.push("Email");
      if (!initiationPayload.phone) missing.push("Phone");
      if (!initiationPayload.amount) missing.push("Amount");

      if (missing.length > 0) {
        setError(`Required information is missing from your profile: ${missing.join(", ")}. Please contact admin or ensure your profile is complete.`);
        setLoading(false);
        return;
      }

      // Call the gateway-specific API
      const orderResponse = await ep1.post(
        apiPath,
        initiationPayload
      );

      if (!orderResponse.data.success) {
        setError(orderResponse.data.message || "Failed to create order.");
        setLoading(false);
        return;
      }

      const responseData = orderResponse.data.data;

      // Handle different gateway response patterns
      const directPaymentUrl = responseData.paymenturl || responseData.paymentUrl || responseData.payment_url;

      if (directPaymentUrl && !responseData.payment_params) {
        // Easebuzz / HDFC / ICICI / PhonePe style: direct URL redirect
        window.location.href = directPaymentUrl;
      } else if (responseData.payment_url && responseData.payment_params) {
        // Omniware style: form POST to payment_url with payment_params
        const form = document.createElement("form");
        form.method = "POST";
        form.action = responseData.payment_url;
        form.style.display = "none";

        Object.entries(responseData.payment_params).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = value;
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        console.error("[Checkout] Unexpected response data:", responseData);
        setError("Unexpected gateway response. No payment URL received.");
        setLoading(false);
      }
    } catch (err) {
      console.error("[Checkout] Payment initiation error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to initiate payment."
      );
      setLoading(false);
    }
  };

  if (!paymentData) {
    return null; // Will redirect in useEffect
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          {institutionData && institutionData.logolink && (
            <Box
              component="img"
              src={institutionData.logolink}
              alt="Logo"
              sx={{ width: 40, height: 40, objectFit: 'contain', mr: 1.5, borderRadius: 1, bgcolor: '#fff', p: 0.25 }}
            />
          )}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {institutionData ? institutionData.institutionname : 'Payment Checkout'}
          </Typography>
          <Button color="inherit" onClick={() => navigate("/paymentcollectds")}>
            ← Back to Fee Selection
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Payment Summary */}
        <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
          <Typography variant="h5" gutterBottom>
            Payment Summary
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Student:</strong> {paymentData.studentname}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Reg No:</strong> {paymentData.regno}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Fee Item:</strong> {paymentData.feeitem}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Fee Group:</strong> {paymentData.feegroup}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Semester:</strong> {paymentData.semester}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Academic Year:</strong> {paymentData.academicyear}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Email:</strong> {paymentData.email || <span style={{color: 'red'}}>Missing</span>}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Phone:</strong> {paymentData.phone || <span style={{color: 'red'}}>Missing</span>}
              </Typography>
            </Grid>
          </Grid>

          <Box
            sx={{
              mt: 3,
              p: 2,
              bgcolor: "#e8f5e9",
              borderRadius: 1,
              textAlign: "center",
            }}
          >
            <Typography variant="h4" color="primary">
              ₹{Number(paymentData.amount).toLocaleString()}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Total Amount to Pay
            </Typography>
          </Box>
        </Paper>

        {/* Gateway Selection */}
        <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Select Payment Gateway
          </Typography>
          <Divider sx={{ mb: 2 }} />

          {gateways.length === 0 ? (
            <Alert severity="warning">
              No active payment gateways available. Please contact admin.
            </Alert>
          ) : (
            <FormControl fullWidth required error={!selectedGateway}>
              <InputLabel>Payment Gateway</InputLabel>
              <Select
                value={selectedGateway ? selectedGateway._id : ""}
                onChange={handleGatewayChange}
                label="Payment Gateway"
                disabled={loading}
              >
                {gateways.map((gw) => (
                  <MenuItem key={gw._id} value={gw._id}>
                    {gw.gatwayname}{" "}
                    {gw.accountno ? `(${gw.accountno})` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Paper>

        {/* Terms and Conditions - conditional by colid */}
        {(() => {
          const currentColid = paymentData?.colid || global1.colid;
          const termsMap = {
            '100520': 'https://campustechnology2.netlify.app/terms-hlcc.html',
            '100560': 'https://campustechnology2.netlify.app/terms-ldarts.html',
            '100540': 'https://campustechnology2.netlify.app/terms-lmcp.html',
            '100500': 'https://campustechnology2.netlify.app/terms-mgsc.html',
            '100580': 'https://campustechnology2.netlify.app/terms-ldarts.html',
          };
          const termsUrl = termsMap[String(currentColid)];
          return termsUrl ? (
            <Box sx={{ mb: 2, textAlign: 'center' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    I agree to the{' '}
                    <MuiLink
                      href={termsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Terms and Conditions
                    </MuiLink>
                  </Typography>
                }
              />
            </Box>
          ) : null;
        })()}

        {/* Pay Button */}
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="large"
          onClick={handleInitiatePayment}
          disabled={loading || gateways.length === 0 || !selectedGateway || (['100520','100560','100540','100500','100580'].includes(String(paymentData?.colid || global1.colid)) && !agreedToTerms)}
          sx={{ py: 2, fontSize: "1.1rem" }}
        >
          {loading ? (
            <CircularProgress size={28} color="inherit" />
          ) : (
            `Pay ₹${Number(paymentData.amount).toLocaleString()}`
          )}
        </Button>
      </Container>
    </>
  );
};

export default Paymentcheckoutds;
