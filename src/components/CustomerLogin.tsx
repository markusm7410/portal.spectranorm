/**
 * SpectraNorm Customer Portal Login
 * Login page for portal.spectranorm.com
 * 
 * Supports:
 * - Customer Owner login
 * - Location User login  
 * - Registration redirect
 * - Password reset
 */

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  Divider,
  CircularProgress,
  InputAdornment,
  IconButton
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Business as BusinessIcon,
  PersonAdd as PersonAddIcon
} from '@mui/icons-material';
import customerAuthService, { LoginCredentials } from '../services/customerAuthService';

interface CustomerLoginProps {
  onLoginSuccess: () => void;
}

const CustomerLogin: React.FC<CustomerLoginProps> = ({ onLoginSuccess }) => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const handleInputChange = (field: keyof LoginCredentials) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCredentials(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!credentials.email || !credentials.password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await customerAuthService.login(credentials);
      onLoginSuccess();
    } catch (error) {
      console.error('Login failed:', error);
      setError(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!credentials.email) {
      setError('Please enter your email address first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await customerAuthService.requestPasswordReset(credentials.email);
      setResetEmailSent(true);
    } catch (error) {
      console.error('Password reset failed:', error);
      setError(error instanceof Error ? error.message : 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        padding: 2
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 480,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box textAlign="center" mb={4}>
            <Typography
              variant="h4"
              gutterBottom
              sx={{
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #FFB400, #FF8E53)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent'
              }}
            >
              SpectraNorm
            </Typography>
            
            <Typography
              variant="h6"
              sx={{
                color: 'text.secondary',
                fontWeight: 500
              }}
            >
              Customer Portal
            </Typography>
            
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mt: 1
              }}
            >
              Sign in to access your normlight cabinets
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Password Reset Success */}
          {resetEmailSent && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Password reset instructions have been sent to your email.
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin}>
            <TextField
              fullWidth
              type="email"
              label="Email Address"
              value={credentials.email}
              onChange={handleInputChange('email')}
              disabled={loading}
              margin="normal"
              required
              autoComplete="email"
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon color="action" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              fullWidth
              type={showPassword ? 'text' : 'password'}
              label="Password"
              value={credentials.password}
              onChange={handleInputChange('password')}
              disabled={loading}
              margin="normal"
              required
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleTogglePasswordVisibility}
                      edge="end"
                      disabled={loading}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Box mt={3}>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(45deg, #FFB400, #FF8E53)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #FF8E53, #FFB400)'
                  }
                }}
              >
                {loading ? (
                  <>
                    <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </Box>
          </form>

          {/* Password Reset Link */}
          <Box textAlign="center" mt={2}>
            <Link
              component="button"
              type="button"
              variant="body2"
              onClick={handlePasswordReset}
              disabled={loading}
              sx={{ textDecoration: 'none' }}
            >
              Forgot your password?
            </Link>
          </Box>

          <Divider sx={{ my: 3 }}>
            <Typography variant="body2" color="text.secondary">
              New to SpectraNorm?
            </Typography>
          </Divider>

          {/* Registration Options */}
          <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<BusinessIcon />}
              onClick={() => {
                // Navigate to owner registration
                window.location.href = '/register';
              }}
              disabled={loading}
            >
              Start Organization
            </Button>
            
            <Button
              fullWidth
              variant="outlined"
              startIcon={<PersonAddIcon />}
              onClick={() => {
                // Navigate to location user join
                window.location.href = '/join';
              }}
              disabled={loading}
            >
              Join Organization
            </Button>
          </Box>

          {/* Help Text */}
          <Box mt={3} p={2} sx={{ backgroundColor: 'action.hover', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              <strong>Need Help?</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • <strong>Start Organization:</strong> Create a new account as organization owner
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • <strong>Join Organization:</strong> Join an existing organization with an invitation code
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Contact support: <Link href="mailto:support@spectranorm.com">support@spectranorm.com</Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CustomerLogin;