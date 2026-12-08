import React, { useState, useEffect } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Radio,
  Chip,
  CircularProgress,
  Card,
  CardContent,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Link from "@mui/material/Link";
import ep1 from "../api/ep1";
import global1 from "./global1";
import axios from "axios";

const Paymentcollectds = () => {
  const navigate = useNavigate();

  const colid = global1.colid;
  const regno = global1.regno;
  const user = global1.user || "";
  const name = global1.name || "";

  const [studentEmail, setStudentEmail] = useState(global1.email || global1.user || "");
  const [studentPhone, setStudentPhone] = useState(global1.phone || global1.mobile || "");

  const [paymentType, setPaymentType] = useState("Student");
  const [academicYear, setAcademicYear] = useState("");
  const [academicYears, setAcademicYears] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetched, setFetched] = useState(false);
  const [institutionData, setInstitutionData] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Fetch available academic years on mount
  useEffect(() => {
    fetchAcademicYears();
    fetchInstitution();
  }, []);

  const fetchInstitution = async () => {
    try {
      const res = await axios.get(`https://epmain.azurewebsites.net/api/institution?colid=${colid}`);
      if (res.data && res.data.length > 0) {
        setInstitutionData(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch institution data', err);
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const res = await ep1.get("/api/v2/getfilteroptionsds", {
        params: { colid },
      });
      if (res.data && res.data.academicYears) {
        setAcademicYears(res.data.academicYears);
        if (res.data.academicYears.length > 0) {
          setAcademicYear(res.data.academicYears[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch academic years", err);
    }
  };

  const fetchLedgerEntries = async () => {
    if (!regno) {
      setError("Registration number not found. Please login again.");
      return;
    }
    if (!academicYear) {
      setError("Please select an academic year.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSelectedEntry(null);
      setFetched(false);

      const res = await ep1.get("/api/v2/getledgerbystudentds", {
        params: {
          colid,
          regno,
        },
      });

      if (res.data && res.data.data) {
        // Filter entries with balance > 0 and matching academic year
        const pending = res.data.data.filter(
          (entry) =>
            Number(entry.balance) > 0 &&
            entry.academicyear === academicYear
        );
        setLedgerEntries(pending);
      } else {
        setLedgerEntries([]);
      }
      setFetched(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch ledger entries."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToPayment = () => {
    if (!selectedEntry) {
      setError("Please select a fee item to pay.");
      return;
    }

    const paymentData = {
      type: "Student",
      ledgerid: selectedEntry._id,
      studentname: selectedEntry.student || name,
      regno: selectedEntry.regno || regno,
      amount: selectedEntry.balance,
      ledgerbalance: selectedEntry.balance,
      feegroup: selectedEntry.feegroup || "",
      feeitem: selectedEntry.feeitem || "",
      feecategory: selectedEntry.feecategory || "",
      semester: selectedEntry.semester || "",
      installment: selectedEntry.installment || "",
      academicyear: selectedEntry.academicyear || academicYear,
      ledgerdetails: selectedEntry,
      // Student details from global1
      email: studentEmail,
      phone: studentPhone,
      user: user,
      name: name,
      colid: colid,
    };

    navigate("/paymentcheckoutds", { state: paymentData });
  };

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
            {institutionData ? institutionData.institutionname : 'Fee Payment'}
          </Typography>
          <Button color="inherit" onClick={() => navigate("/dashdashfacnew")}>
            Back to Dashboard
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            Select Fee to Pay
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {/* Student Info Display */}
          <Card variant="outlined" sx={{ mb: 3, bgcolor: "#f5f5f5" }}>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                Student Details
              </Typography>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2">
                    <strong>Name:</strong> {name}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2">
                    <strong>Reg No:</strong> {regno}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Email"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    error={!studentEmail}
                    helperText={!studentEmail ? "Email is required for payment" : ""}
                  />
                </Grid>
                <Grid item xs={12} md={4} sx={{ mt: 1 }}>
                  <TextField
                    label="Phone"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    error={!studentPhone}
                    helperText={!studentPhone ? "Phone is required for payment" : ""}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Payment Type</InputLabel>
                <Select
                  value={paymentType}
                  label="Payment Type"
                  onChange={(e) => setPaymentType(e.target.value)}
                >
                  <MenuItem value="Student">Student</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Academic Year</InputLabel>
                <Select
                  value={academicYear}
                  label="Academic Year"
                  onChange={(e) => setAcademicYear(e.target.value)}
                >
                  {academicYears.map((yr) => (
                    <MenuItem key={yr} value={yr}>
                      {yr}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                onClick={fetchLedgerEntries}
                disabled={loading}
                sx={{ height: "56px" }}
              >
                {loading ? <CircularProgress size={24} /> : "Fetch Pending Fees"}
              </Button>
            </Grid>
          </Grid>

          <Divider sx={{ mb: 3 }} />

          {/* Ledger Entries Table */}
          {fetched && ledgerEntries.length === 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              No pending fees found for {regno} in academic year {academicYear}.
            </Alert>
          )}

          {ledgerEntries.length > 0 && (
            <>
              <Typography variant="h6" gutterBottom>
                Pending Fee Items ({ledgerEntries.length})
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                      <TableCell padding="checkbox"></TableCell>
                      <TableCell><strong>Fee Item</strong></TableCell>
                      <TableCell><strong>Fee Group</strong></TableCell>
                      <TableCell><strong>Semester</strong></TableCell>
                      <TableCell><strong>Category</strong></TableCell>
                      <TableCell align="right"><strong>Amount</strong></TableCell>
                      <TableCell align="right"><strong>Paid</strong></TableCell>
                      <TableCell align="right"><strong>Balance</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ledgerEntries.map((entry) => (
                      <TableRow
                        key={entry._id}
                        hover
                        selected={selectedEntry?._id === entry._id}
                        onClick={() => setSelectedEntry(entry)}
                        sx={{ cursor: "pointer" }}
                      >
                        <TableCell padding="checkbox">
                          <Radio
                            checked={selectedEntry?._id === entry._id}
                            onChange={() => setSelectedEntry(entry)}
                          />
                        </TableCell>
                        <TableCell>{entry.feeitem}</TableCell>
                        <TableCell>{entry.feegroup}</TableCell>
                        <TableCell>{entry.semester}</TableCell>
                        <TableCell>{entry.feecategory}</TableCell>
                        <TableCell align="right">₹{Number(entry.amount).toLocaleString()}</TableCell>
                        <TableCell align="right">₹{Number(entry.paid || 0).toLocaleString()}</TableCell>
                        <TableCell align="right">
                          <strong>₹{Number(entry.balance).toLocaleString()}</strong>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={entry.status || "due"}
                            color={entry.status === "paid" ? "success" : "warning"}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Selected Entry Summary */}
              {selectedEntry && (
                <Card variant="outlined" sx={{ mb: 3, bgcolor: "#e8f5e9" }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom color="primary">
                      Payment Summary
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2">
                          <strong>Fee Item:</strong> {selectedEntry.feeitem}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2">
                          <strong>Semester:</strong> {selectedEntry.semester}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="h5" color="primary">
                          Pay Amount: ₹{Number(selectedEntry.balance).toLocaleString()}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              )}

              {/* Terms and Conditions - conditional by colid */}
              {(() => {
                const termsMap = {
                  '100520': 'https://campustechnology2.netlify.app/terms-hlcc.html',
                  '100560': 'https://campustechnology2.netlify.app/terms-ldarts.html',
                  '100540': 'https://campustechnology2.netlify.app/terms-lmcp.html',
                  '100500': 'https://campustechnology2.netlify.app/terms-mgsc.html',
                  '100580': 'https://campustechnology2.netlify.app/terms-ldarts.html',
                };
                const termsUrl = termsMap[String(colid)];
                return termsUrl ? (
                  <Box sx={{ mb: 2, mt: 1 }}>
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
                          <Link
                            href={termsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Terms and Conditions
                          </Link>
                        </Typography>
                      }
                    />
                  </Box>
                ) : null;
              })()}

              <Button
                fullWidth
                variant="contained"
                color="primary"
                size="large"
                onClick={handleProceedToPayment}
                disabled={!selectedEntry || (['100520','100560','100540','100500','100580'].includes(String(colid)) && !agreedToTerms)}
              >
                Proceed to Payment Gateway →
              </Button>
            </>
          )}
        </Paper>
      </Container>
    </>
  );
};

export default Paymentcollectds;
