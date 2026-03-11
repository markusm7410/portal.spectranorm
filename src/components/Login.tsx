/**
 * Login Component
 * Handles user authentication for both admin and customer portals
 * Supports 2FA TOTP authentication
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Divider,
  Paper,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import authService, { UserRole } from '../services/authService';

interface LoginProps {
  onLoginSuccess: (userRole: UserRole) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpToken, setTotpToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requires2FA, setRequires2FA] = useState(false);

  // Demo accounts for easy testing
  const demoAccounts = [
    {
      email: 'admin@spectranorm.nl',
      role: 'SpectraNorm Admin',
      description: 'Full access to admin portal',
    },
    { email: 'owner@asml.com', role: 'Customer Owner', description: 'ASML owner account' },
    { email: 'user@asml.com', role: 'Location User', description: 'ASML location user' },
  ];

  useEffect(() => {
    // Check if user is already logged in
    if (authService.isAuthenticated()) {
      const user = authService.getCurrentUser();
      if (user) {
        onLoginSuccess(user.role);
      }
    }
  }, [onLoginSuccess]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    if (requires2FA && !totpToken) {
      setError('2FA token is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const credentials = {
        email: email.trim().toLowerCase(),
        password,
        totp_token: requires2FA ? totpToken : undefined,
      };

      const authResponse = await authService.login(credentials);

      // Check if 2FA is required but not provided
      if (authResponse.user.twofa_enabled && !authResponse.user.twofa_verified) {
        setRequires2FA(true);
        setError('Please enter your 2FA token');
        setLoading(false);
        return;
      }

      onLoginSuccess(authResponse.user.role);
    } catch (error: any) {
      console.error('Login failed:', error);

      if (error.response?.status === 401) {
        setError('Invalid email or password');
      } else if (error.response?.status === 403) {
        setError('Account access denied');
      } else if (error.response?.status === 422) {
        setError('Invalid 2FA token');
        setRequires2FA(true);
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('demo123'); // Demo password
    setError(null);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 500, width: '100%', boxShadow: 3 }}>
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #FFB400, #FF8E53)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                mb: 1,
              }}
            >
              SpectraNorm
            </Typography>
            <Typography variant="h5" color="text.primary" gutterBottom>
              Portal Access
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to access your spectral measurement portal
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      onMouseDown={(e) => e.preventDefault()}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* 2FA Token Field */}
            {requires2FA && (
              <TextField
                fullWidth
                label="2FA Token"
                type="text"
                value={totpToken}
                onChange={(e) => setTotpToken(e.target.value)}
                margin="normal"
                required
                disabled={loading}
                placeholder="Enter 6-digit code"
                inputProps={{ maxLength: 6, pattern: '[0-9]{6}' }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SecurityIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                helperText="Enter the 6-digit code from your authenticator app"
              />
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={loading}
              startIcon={loading && <CircularProgress size={20} />}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </Box>

          {/* Demo Accounts */}
          <Divider sx={{ my: 3 }}>
            <Typography variant="caption" color="text.secondary">
              Demo Accounts
            </Typography>
          </Divider>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {demoAccounts.map((account, index) => (
              <Paper
                key={index}
                variant="outlined"
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'action.hover' },
                  transition: 'background-color 0.2s',
                }}
                onClick={() => handleDemoLogin(account.email)}
              >
                <Box
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Box>
                    <Typography variant="subtitle2" color="primary">
                      {account.role}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {account.email}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {account.description}
                    </Typography>
                  </Box>
                  <Button size="small" variant="outlined">
                    Login
                  </Button>
                </Box>
              </Paper>
            ))}
          </Box>

          {/* Footer */}
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Typography variant="caption" color="text.secondary">
              SpectraView v3.0 • Professional Spectral Measurement
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
