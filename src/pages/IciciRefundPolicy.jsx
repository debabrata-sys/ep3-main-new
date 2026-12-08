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
    title: 'Refund Eligibility',
    body: 'Refunds are applicable only for duplicate payments, excess payments, failed transactions where the amount was debited, or payments made against an incorrect student/account reference and verified by the institution.'
  },
  {
    title: 'Refund Request Process',
    body: 'To request a refund, the payer must contact the institution accounts or support team with the payment receipt, transaction reference number, payer name, student or application details, payment date, and reason for the refund request.'
  },
  {
    title: 'Verification',
    body: 'All refund requests are subject to verification against institutional records, bank settlement reports, and ICICI payment gateway transaction status. Requests with incomplete or mismatched details may take longer to process.'
  },
  {
    title: 'Refund Timeline',
    body: 'Approved refunds are normally initiated within 7 to 10 working days after successful verification. The final credit timeline depends on the payer bank, card network, UPI provider, or payment instrument used.'
  },
  {
    title: 'Non-Refundable Payments',
    body: 'Convenience charges, payment gateway charges, late fees, processing charges, and statutory charges may be non-refundable unless the institution specifically approves otherwise.'
  },
  {
    title: 'Cancellation',
    body: 'Once a fee, application, or service payment is successfully submitted, cancellation is governed by the applicable institutional rules for that service or academic process.'
  }
];

function IciciRefundPolicy() {
  return (
    <Box sx={{ bgcolor: '#f6f8fb', minHeight: '100vh', py: { xs: 3, md: 6 } }}>
      <Container maxWidth="md">
        <Paper elevation={0} sx={{ border: '1px solid #dfe5ee', borderRadius: 2, p: { xs: 3, md: 5 } }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: '#12324a' }}>
                Refund Policy
              </Typography>
              <Typography sx={{ mt: 1, color: '#5c6f82' }}>
                ICICI payment gateway transactions
              </Typography>
            </Box>

            <Divider />

            <Typography sx={{ color: '#34495e', lineHeight: 1.8 }}>
              This refund policy explains how payment refunds are reviewed and processed for online payments
              collected through the ICICI payment gateway on this platform.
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
              For refund assistance, please contact the institution office or support team using the official
              contact details provided on the payment receipt or institution website.
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export default IciciRefundPolicy;
