/**
 * SpectraNorm Customer Registration
 * Registration page for portal.spectranorm.com
 * 
 * Supports:
 * - Organization Owner registration (new organizations)
 * - Location User join (join existing organization)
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
  IconButton,
  Stepper,
  Step,
  StepLabel,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Key as KeyIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import customerAuthService, { RegistrationData } from '../services/customerAuthService';

interface RegistrationProps {
  type: 'owner' | 'location-user';
  onRegistrationSuccess: () => void;
}

const Registration: React.FC<RegistrationProps> = ({ type, onRegistrationSuccess }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const isOwnerRegistration = type === 'owner';

  const [formData, setFormData] = useState<RegistrationData>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    organizationName: isOwnerRegistration ? '' : undefined,
    invitationCode: !isOwnerRegistration ? '' : undefined
  });

  const steps = isOwnerRegistration 
    ? ['Organization Details', 'Personal Information', 'Account Setup']
    : ['Invitation Code', 'Personal Information', 'Account Setup'];

  const handleInputChange = (field: keyof RegistrationData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleNext = () => {
    // Validate current step
    if (activeStep === 0) {
      if (isOwnerRegistration) {
        if (!formData.organizationName?.trim()) {
          setError('Organization name is required');
          return;
        }
      } else {
        if (!formData.invitationCode?.trim()) {
          setError('Invitation code is required');
          return;
        }
      }
    } else if (activeStep === 1) {
      if (!formData.firstName?.trim() || !formData.lastName?.trim()) {
        setError('First name and last name are required');
        return;
      }
    } else if (activeStep === 2) {
      if (!formData.email || !formData.password) {
        setError('Email and password are required');
        return;
      }
      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long');
        return;
      }
      if (!acceptedTerms) {
        setError('Please accept the terms and conditions');
        return;
      }
    }

    setError(null);
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
    setError(null);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      if (isOwnerRegistration) {
        await customerAuthService.registerOwner(formData);
      } else {
        await customerAuthService.joinAsLocationUser(formData);
      }
      onRegistrationSuccess();
    } catch (error) {
      console.error('Registration failed:', error);
      setError(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              {isOwnerRegistration ? 'Enter Organization Details' : 'Enter Invitation Code'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {isOwnerRegistration 
                ? 'Create your organization to start managing normlight cabinets'
                : 'Enter the invitation code provided by your organization owner'
              }
            </Typography>

            {isOwnerRegistration ? (
              <TextField
                fullWidth
                label="Organization Name"
                value={formData.organizationName || ''}
                onChange={handleInputChange('organizationName')}
                disabled={loading}
                margin="normal"
                required
                autoFocus
                placeholder="e.g., Acme Design Studio"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BusinessIcon color="action" />
                    </InputAdornment>
                  )
                }}
                helperText="This will be the name of your organization in the system"
              />
            ) : (
              <TextField
                fullWidth
                label="Invitation Code"
                value={formData.invitationCode || ''}
                onChange={handleInputChange('invitationCode')}
                disabled={loading}
                margin="normal"
                required
                autoFocus
                placeholder="Enter invitation code"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <KeyIcon color="action" />
                    </InputAdornment>
                  )
                }}
                helperText="Ask your organization owner for an invitation code"
              />
            )}
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Please provide your personal details
            </Typography>

            <TextField
              fullWidth
              label="First Name"
              value={formData.firstName}
              onChange={handleInputChange('firstName')}
              disabled={loading}
              margin="normal"
              required
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              fullWidth
              label="Last Name"
              value={formData.lastName}
              onChange={handleInputChange('lastName')}
              disabled={loading}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" />
                  </InputAdornment>
                )
              }}
            />
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Account Setup
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Create your login credentials
            </Typography>

            <TextField
              fullWidth
              type="email"
              label="Email Address"
              value={formData.email}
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
              helperText="This will be your username for logging in"
            />

            <TextField
              fullWidth
              type={showPassword ? 'text' : 'password'}
              label="Password"
              value={formData.password}
              onChange={handleInputChange('password')}
              disabled={loading}
              margin="normal"
              required
              autoComplete="new-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
              helperText="Minimum 8 characters"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  disabled={loading}
                />
              }
              label={
                <Typography variant="body2">
                  I accept the{' '}
                  <Link href="/terms" target="_blank">
                    Terms and Conditions
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" target="_blank">
                    Privacy Policy
                  </Link>
                </Typography>
              }
              sx={{ mt: 2 }}
            />
          </Box>
        );

      default:
        return null;
    }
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
          maxWidth: 600,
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
              {isOwnerRegistration ? 'Start New Organization' : 'Join Organization'}
            </Typography>
          </Box>

          {/* Progress Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Step Content */}
          {renderStepContent()}

          {/* Navigation Buttons */}
          <Box display="flex" justifyContent="space-between" mt={4}>
            <Button
              onClick={() => window.location.href = '/login'}
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              disabled={loading}
            >
              Back to Login
            </Button>

            <Box display="flex" gap={2}>
              {activeStep > 0 && (
                <Button
                  onClick={handleBack}
                  disabled={loading}
                  variant="outlined"
                >
                  Back
                </Button>
              )}
              
              {activeStep < steps.length - 1 ? (
                <Button
                  onClick={handleNext}
                  variant="contained"
                  disabled={loading}
                >
                  Next
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  variant="contained"
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(45deg, #FFB400, #FF8E53)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #FF8E53, #FFB400)'
                    }
                  }}
                >
                  {loading ? (
                    <>
                      <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
                      Creating Account...
                    </>
                  ) : (
                    isOwnerRegistration ? 'Create Organization' : 'Join Organization'
                  )}
                </Button>
              )}
            </Box>
          </Box>

          {/* Help Text */}
          <Box mt={3} p={2} sx={{ backgroundColor: 'action.hover', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>What happens next?</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isOwnerRegistration 
                ? 'After registration, you can set up locations and invite team members to join your organization.'
                : 'After joining, you\'ll have access to cabinets in your assigned locations.'
              }
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Registration;