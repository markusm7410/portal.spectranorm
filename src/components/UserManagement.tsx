/**
 * User Management Component
 * For customer owners to manage organization users
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import { CustomerUser } from '../services/customerAuthService';

interface UserManagementProps {
  user: CustomerUser;
  onLogout: () => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ user, onLogout }) => {
  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        User Management
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Manage organization users (coming soon)
      </Typography>
    </Box>
  );
};

export default UserManagement;