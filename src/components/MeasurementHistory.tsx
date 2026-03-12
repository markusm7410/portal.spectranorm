/**
 * Measurement History Component
 * View measurement history for customer cabinets
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { CustomerUser } from '../services/customerAuthService';

interface MeasurementHistoryProps {
  user: CustomerUser;
  onLogout: () => void;
}

const MeasurementHistory: React.FC<MeasurementHistoryProps> = ({ user, onLogout }) => {
  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Measurement History
      </Typography>
      <Typography variant="body1" color="text.secondary">
        View measurement history (coming soon)
      </Typography>
    </Box>
  );
};

export default MeasurementHistory;