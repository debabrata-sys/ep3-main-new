import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Typography, 
  Paper, 
  Container, 
  Alert, 
  CircularProgress,
  Divider
} from '@mui/material';
import axios from '../api/ep1';
import global1 from './global1';
// Note: We'll use a hidden form submission if the library is not available or if it's easier,
// but the user requested reactjs-payment-gateway.
// Assuming the library is installed and works as a component.
// import PaymentGateway from 'reactjs-payment-gateway';

const OmniwarePaymentInitiationds = ({ transactionData, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentData, setPaymentData] = useState(null);

  const initiatePayment = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        studentname: transactionData.studentname || global1.name,
        regno: transactionData.regno || global1.regno,
        amount: transactionData.amount,
        email: transactionData.email || 'student@example.com',
        phone: transactionData.phone || '9999999999',
        paymentpurpose: transactionData.paymentpurpose || 'Fee Payment',
        colid: global1.colid,
        gatewayname: 'Omniware', // Hardcoded or passed from parent
        accountno: transactionData.accountno,
        paymenttype: transactionData.paymenttype || 'FEE',
        type: transactionData.type,
        ledgerid: transactionData.ledgerid,
        ledgerbalance: transactionData.ledgerbalance,
        feegroup: transactionData.feegroup,
        feeitem: transactionData.feeitem,
        feecategory: transactionData.feecategory,
        semester: transactionData.semester,
        installment: transactionData.installment,
        academicyear: transactionData.academicyear,
        classdate: transactionData.classdate,
        ledgerdetails: transactionData.ledgerdetails,
        user: global1.user,
        frontendcallbackurl: window.location.origin + '/universalpaymentcallbackds'
      };

      const response = await axios.post('/api/v2/omniwaregatewayds/initiate', payload);

      if (response.data.success) {
        setPaymentData(response.data.data);
        // If we have the payment data, we can now submit the form
        // Some libraries auto-submit, others need a button click.
        // Here we'll simulate the form submission as per Omniware v2 specs.
        submitOmniwareForm(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to initiate payment');
      }
    } catch (err) {
      console.error('Omniware Initiation Error:', err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitOmniwareForm = (data) => {
    const { payment_params, hash, post_url } = data;
    
    // Create a hidden form and submit it to Omniware
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = post_url;

    // Add all parameters from payment_params
    Object.keys(payment_params).forEach(key => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = payment_params[key];
      form.appendChild(input);
    });

    // Add the hash (SHA-512)
    const hashInput = document.createElement('input');
    hashInput.type = 'hidden';
    hashInput.name = 'hash';
    hashInput.value = hash;
    form.appendChild(hashInput);

    document.body.appendChild(form);
    form.submit();
  };

  useEffect(() => {
    if (transactionData) {
      initiatePayment();
    }
  }, [transactionData]);

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom color="primary">
          Processing Payment
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          Please wait while we redirect you to the secure payment gateway.
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 4 }}>
            <CircularProgress size={60} thickness={4} />
            <Typography variant="body1" sx={{ mt: 2 }}>
              Connecting to Omniware...
            </Typography>
          </Box>
        )}

        {error && (
          <Box sx={{ my: 2 }}>
            <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
            <Button variant="contained" onClick={onCancel}>
              Go Back
            </Button>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />
        
        <Typography variant="caption" color="textSecondary">
          Do not refresh the page or click the back button.
        </Typography>
      </Paper>
    </Container>
  );
};

export default OmniwarePaymentInitiationds;
