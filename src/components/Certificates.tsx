/**
 * Certificates Component
 * Download calibration certificates and reports
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { CustomerUser } from '../services/customerAuthService';

interface CertificatesProps {
  user: CustomerUser;
  onLogout: () => void;
}

const Certificates: React.FC<CertificatesProps> = ({ user, onLogout }) => {
  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Certificates & Reports
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Download certificates and reports (coming soon)
      </Typography>
    </Box>
  );
};

export default Certificates;