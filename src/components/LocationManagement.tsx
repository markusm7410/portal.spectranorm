/**
 * Location Management Component
 * For customer owners to manage their organization locations
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { CustomerUser } from '../services/customerAuthService';

interface LocationManagementProps {
  user: CustomerUser;
  onLogout: () => void;
}

const LocationManagement: React.FC<LocationManagementProps> = ({ user, onLogout }) => {
  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Location Management
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Manage organization locations (coming soon)
      </Typography>
    </Box>
  );
};

export default LocationManagement;