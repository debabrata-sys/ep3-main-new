import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Paper, 
  Container, 
  Alert, 
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import axios from '../api/ep1';
import global1 from './global1';

const OmniwareTestInitiationds = () => {
  const [formData, setFormData] = useState({
    studentname: 'Test Student',
    regno: 'TEST001',
    amount: '1.00',
    email: 'test@example.com',
    phone: '9999999999',
    paymentpurpose: 'Testing Omniware Integration'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleInitiate = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        colid: global1.colid,
        gatewayname: 'Omniware',
        paymenttype: 'TEST',
        user: 'ADMIN_TEST',
        frontendcallbackurl: window.location.origin + '/universalpaymentcallbackds'
      };

      const response = await axios.post('/api/v2/omniwaregatewayds/initiate', payload);

      if (response.data.success && response.data.data.payment_params) {
        submitOmniwareForm(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to initiate payment');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitOmniwareForm = (data) => {
    const { payment_params, payment_url } = data;
    
    // Create a hidden form and submit it to Omniware
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = payment_url;

    // Add all parameters including hash (it's inside payment_params)
    Object.keys(payment_params).forEach(key => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = payment_params[key];
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom align="center" color="primary">
          Omniware Payment Test Initiation
        </Typography>
        <Typography variant="body2" color="textSecondary" align="center" sx={{ mb: 3 }}>
          Enter details to verify the Omniware transaction flow.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box component="form" noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            name="studentname"
            label="Student Name"
            value={formData.studentname}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="regno"
            label="Registration No"
            value={formData.regno}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="amount"
            label="Amount (INR)"
            type="number"
            value={formData.amount}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="email"
            label="Email Address"
            value={formData.email}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="phone"
            label="Phone Number"
            value={formData.phone}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="paymentpurpose"
            label="Payment Purpose"
            value={formData.paymentpurpose}
            onChange={handleChange}
          />

          <Button
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            onClick={handleInitiate}
            disabled={loading}
            sx={{ mt: 3, mb: 2, height: 50 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Initiate Omniware Payment'}
          </Button>
        </Box>

        <Divider sx={{ my: 3 }} />
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="textSecondary" display="block">
            Note: This will call the Omniware initiation API and redirect to the gateway.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default OmniwareTestInitiationds;
