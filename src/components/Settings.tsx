/**
 * Settings Component
 * Customer portal settings and preferences
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { CustomerUser } from '../services/customerAuthService';

interface SettingsProps {
  user: CustomerUser;
  onLogout: () => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onLogout }) => {
  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Account settings and preferences (coming soon)
      </Typography>
    </Box>
  );
};

export default Settings;