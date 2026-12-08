import React from 'react';
import {
  Box,
  Container,
  Divider,
  Paper,
  Stack,
  Typography
} from '@mui/material';

const sections = [
  {
    title: 'Information We Collect',
    body: 'We may collect payer name, contact details, student or application identifiers, fee details, transaction reference numbers, payment status, timestamps, and other information required to complete or reconcile a payment.'
  },
  {
    title: 'Payment Information',
    body: 'Sensitive payment credentials such as card numbers, CVV, PIN, UPI credentials, or net-banking passwords are processed by the payment gateway or banking partners. This platform does not intentionally store such sensitive payment credentials.'
  },
  {
    title: 'Use of Information',
    body: 'Collected information is used to initiate payments, confirm transaction status, issue receipts, reconcile accounts, process refunds, resolve disputes, prevent fraud, and comply with legal or regulatory requirements.'
  },
  {
    title: 'Sharing of Information',
    body: 'Payment-related information may be shared with ICICI payment gateway services, banks, payment processors, auditors, regulators, and authorized institutional staff only where required for payment processing, reconciliation, support, or compliance.'
  },
  {
    title: 'Data Security',
    body: 'Reasonable administrative, technical, and operational safeguards are used to protect payment records from unauthorized access, alteration, disclosure, or loss.'
  },
  {
    title: 'Data Retention',
    body: 'Payment and receipt records are retained for as long as required for institutional accounting, audit, legal, regulatory, dispute resolution, and operational purposes.'
  },
  {
    title: 'User Rights',
    body: 'Users may request correction of inaccurate personal details or seek clarification about payment records by contacting the institution through official support channels.'
  }
];

function IciciPrivacyPolicy() {
  return (
    <Box sx={{ bgcolor: '#f6f8fb', minHeight: '100vh', py: { xs: 3, md: 6 } }}>
      <Container maxWidth="md">
        <Paper elevation={0} sx={{ border: '1px solid #dfe5ee', borderRadius: 2, p: { xs: 3, md: 5 } }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: '#12324a' }}>
                Privacy Policy
              </Typography>
              <Typography sx={{ mt: 1, color: '#5c6f82' }}>
                ICICI payment gateway transactions
              </Typography>
            </Box>

            <Divider />

            <Typography sx={{ color: '#34495e', lineHeight: 1.8 }}>
              This privacy policy explains how information related to online payments made through the
              ICICI payment gateway is collected, used, protected, and retained.
            </Typography>

            <Stack spacing={2.5}>
              {sections.map((section) => (
                <Box key={section.title}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#183b56', mb: 0.75 }}>
                    {section.title}
                  </Typography>
                  <Typography sx={{ color: '#34495e', lineHeight: 1.8 }}>
                    {section.body}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Divider />

            <Typography sx={{ color: '#5c6f82', lineHeight: 1.7 }}>
              For privacy or payment data queries, please contact the institution office or support team using
              the official contact details published by the institution.
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export default IciciPrivacyPolicy;
