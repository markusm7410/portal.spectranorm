/**
 * SpectraNorm Customer Portal Application
 * portal.spectranorm.com
 * 
 * Voor klanten (Owner + Location Users):
 * - Dashboard (status eigen kasten)
 * - Locatiebeheer (owner only)
 * - Kast status en meetgeschiedenis
 * - Certificaten downloaden
 * - Alarm-voorkeuren instellen
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, CircularProgress, Box, Typography } from '@mui/material';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import customer components
import CustomerDashboard from './components/CustomerDashboard';
import CustomerLogin from './components/CustomerLogin';
import LocationManagement from './components/LocationManagement';
import CabinetStatus from './components/CabinetStatus';
import MeasurementHistory from './components/MeasurementHistory';
import Certificates from './components/Certificates';
import UserManagement from './components/UserManagement';
import Settings from './components/Settings';
import Registration from './components/Registration';

// Import services
import customerAuthService from './services/customerAuthService';

// Customer theme with SpectraNorm branding
const customerTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#FFB400',
      light: '#FFC842',
      dark: '#CC9000'
    },
    secondary: {
      main: '#2E3B55',
      light: '#4A5D7A',
      dark: '#1E2937'
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff'
    },
    error: {
      main: '#EF4444'
    },
    warning: {
      main: '#F59E0B'
    },
    info: {
      main: '#3B82F6'
    },
    success: {
      main: '#10B981'
    }
  },
  typography: {
    fontFamily: '\"Inter\", \"Roboto\", \"Helvetica\", \"Arial\", sans-serif',
    h4: {
      fontWeight: 600,
      fontSize: '2rem'
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.5rem'
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.25rem'
    }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 500
        }
      }
    }
  }
});

// Authentication states
enum AuthState {
  CHECKING = 'checking',
  AUTHENTICATED = 'authenticated',
  UNAUTHENTICATED = 'unauthenticated'
}

// User roles
enum UserRole {
  CUSTOMER_OWNER = 'customer_owner',
  LOCATION_USER = 'location_user'
}

const CustomerApp: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>(AuthState.CHECKING);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    initializeAuth();
  }, []);

  /**
   * Initialize authentication for customer portal
   */
  const initializeAuth = async () => {
    try {
      if (customerAuthService.isAuthenticated()) {
        const isValid = await customerAuthService.validateSession();
        if (isValid) {
          const currentUser = customerAuthService.getCurrentUser();
          
          // Customer portal alleen voor klanten (owner + location users)
          if (currentUser?.role === UserRole.CUSTOMER_OWNER || 
              currentUser?.role === UserRole.LOCATION_USER) {
            setUser(currentUser);
            setAuthState(AuthState.AUTHENTICATED);
          } else {
            setAuthState(AuthState.UNAUTHENTICATED);
          }
        } else {
          setAuthState(AuthState.UNAUTHENTICATED);
        }
      } else {
        setAuthState(AuthState.UNAUTHENTICATED);
      }
    } catch (error) {
      console.error('Failed to initialize customer auth:', error);
      setAuthState(AuthState.UNAUTHENTICATED);
    }
  };

  /**
   * Handle successful customer login
   */
  const handleLoginSuccess = () => {
    const currentUser = customerAuthService.getCurrentUser();
    setUser(currentUser);
    setAuthState(AuthState.AUTHENTICATED);
  };

  /**
   * Handle logout
   */
  const handleLogout = async () => {
    try {
      await customerAuthService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      setAuthState(AuthState.UNAUTHENTICATED);
    }
  };

  /**
   * Protected route wrapper
   */
  const ProtectedRoute: React.FC<{ children: React.ReactNode; ownerOnly?: boolean }> = ({ 
    children, 
    ownerOnly = false 
  }) => {
    if (authState === AuthState.CHECKING) {
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            flexDirection: 'column',
            gap: 2,
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
          }}
        >
          <Typography
            variant=\"h4\"
            sx={{
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #FFB400, #FF8E53)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              mb: 2
            }}
          >
            SpectraNorm Portal
          </Typography>
          <CircularProgress size={40} />
          <Typography variant=\"body2\" color=\"text.secondary\">
            Loading your dashboard...
          </Typography>
        </Box>
      );
    }

    if (authState === AuthState.UNAUTHENTICATED) {
      return <Navigate to=\"/login\" replace />;
    }

    // Check owner-only routes
    if (ownerOnly && user?.role !== UserRole.CUSTOMER_OWNER) {
      return <Navigate to=\"/dashboard\" replace />;
    }

    return <>{children}</>;
  };

  /**
   * Loading component for initial auth check
   */
  if (authState === AuthState.CHECKING) {
    return (
      <ThemeProvider theme={customerTheme}>
        <CssBaseline />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            flexDirection: 'column',
            gap: 2,
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
          }}
        >
          <Typography
            variant=\"h4\"
            sx={{
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #FFB400, #FF8E53)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              mb: 2
            }}
          >
            SpectraNorm
          </Typography>
          <Typography
            variant=\"h6\"
            sx={{
              color: 'text.secondary',
              mb: 3
            }}
          >
            Customer Portal
          </Typography>
          <CircularProgress size={50} />
          <Typography variant=\"body2\" color=\"text.secondary\">
            Initializing portal...
          </Typography>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={customerTheme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Login & Registration Routes */}
          <Route
            path=\"/login\"
            element={
              authState === AuthState.AUTHENTICATED ? (
                <Navigate to=\"/dashboard\" replace />
              ) : (
                <CustomerLogin onLoginSuccess={handleLoginSuccess} />
              )
            }
          />

          <Route
            path=\"/register\"
            element={
              authState === AuthState.AUTHENTICATED ? (
                <Navigate to=\"/dashboard\" replace />
              ) : (
                <Registration type=\"owner\" onRegistrationSuccess={handleLoginSuccess} />
              )
            }
          />

          <Route
            path=\"/join\"
            element={
              authState === AuthState.AUTHENTICATED ? (
                <Navigate to=\"/dashboard\" replace />
              ) : (
                <Registration type=\"location-user\" onRegistrationSuccess={handleLoginSuccess} />
              )
            }
          />

          {/* Protected Customer Routes */}
          <Route
            path=\"/dashboard\"
            element={
              <ProtectedRoute>
                <CustomerDashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route
            path=\"/locations\"
            element={
              <ProtectedRoute ownerOnly={true}>
                <LocationManagement user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route
            path=\"/cabinets/:cabinetId\"
            element={
              <ProtectedRoute>
                <CabinetStatus user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route
            path=\"/measurements\"
            element={
              <ProtectedRoute>
                <MeasurementHistory user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route
            path=\"/certificates\"
            element={
              <ProtectedRoute>
                <Certificates user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route
            path=\"/users\"
            element={
              <ProtectedRoute ownerOnly={true}>
                <UserManagement user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route
            path=\"/settings\"
            element={
              <ProtectedRoute>
                <Settings user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* Root Route */}
          <Route
            path=\"/\"
            element={
              authState === AuthState.AUTHENTICATED ? (
                <Navigate to=\"/dashboard\" replace />
              ) : (
                <Navigate to=\"/login\" replace />
              )
            }
          />

          {/* Catch-all Route */}
          <Route
            path=\"*\"
            element={<Navigate to=\"/\" replace />}
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default CustomerApp;