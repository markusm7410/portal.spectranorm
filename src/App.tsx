/**
 * SpectraView Application - Dual Portal Architecture
 * Role-based routing between Admin Portal and Customer Portal
 * Based on JWT authentication and user roles
 */

import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, CircularProgress, Box, Typography, Button } from '@mui/material';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import portal components
import AdminPortal from './portals/AdminPortal';
import CustomerPortal from './portals/CustomerPortal';
import Login from './components/Login';

// Import services
import authService, { UserRole, User } from './services/authService';

// Material-UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2E3B55',
      light: '#4A5D7A',
      dark: '#1E2937'
    },
    secondary: {
      main: '#FFB400',
      light: '#FFC842',
      dark: '#CC9000'
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff'
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600
    },
    h5: {
      fontWeight: 600
    },
    h6: {
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 8
  }
});

// Authentication states
enum AuthState {
  CHECKING = 'checking',
  AUTHENTICATED = 'authenticated',
  UNAUTHENTICATED = 'unauthenticated'
}

// Error Boundary to catch rendering crashes
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SpectraView ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 2, p: 3 }}>
          <Typography variant="h5" color="error">Er is een fout opgetreden</Typography>
          <Typography variant="body2" color="text.secondary">{this.state.error?.message}</Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>Pagina herladen</Button>
        </Box>
      );
    }
    return this.props.children;
  }
}

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>(AuthState.CHECKING);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    initializeAuth();
  }, []);

  /**
   * Initialize authentication on app startup
   */
  const initializeAuth = async () => {
    try {
      if (authService.isAuthenticated()) {
        // Validate existing session
        const isValid = await authService.validateSession();
        if (isValid) {
          const currentUser = authService.getCurrentUser();
          setUser(currentUser);
          setAuthState(AuthState.AUTHENTICATED);
        } else {
          setAuthState(AuthState.UNAUTHENTICATED);
        }
      } else {
        setAuthState(AuthState.UNAUTHENTICATED);
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      setAuthState(AuthState.UNAUTHENTICATED);
    }
  };

  /**
   * Handle successful login
   */
  const handleLoginSuccess = (userRole: UserRole) => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setAuthState(AuthState.AUTHENTICATED);
  };

  /**
   * Handle logout
   */
  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      setAuthState(AuthState.UNAUTHENTICATED);
    }
  };

  /**
   * Get appropriate portal component based on user role
   */
  const getPortalComponent = (): React.ReactNode => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }

    switch (user.role) {
      case UserRole.SPECTRANORM_ADMIN:
        return <AdminPortal />;

      case UserRole.CUSTOMER_OWNER:
      case UserRole.LOCATION_USER:
        return <CustomerPortal />;

      default:
        console.error('Unknown user role:', user.role);
        return <Navigate to="/login" replace />;
    }
  };

  /**
   * Protected route wrapper
   */
  const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    if (authState === AuthState.CHECKING) {
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <CircularProgress size={40} />
          <Typography variant="body2" color="text.secondary">
            Loading SpectraView...
          </Typography>
        </Box>
      );
    }

    if (authState === AuthState.UNAUTHENTICATED) {
      return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
  };

  /**
   * Loading component for initial auth check
   */
  if (authState === AuthState.CHECKING) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            flexDirection: 'column',
            gap: 2,
            bgcolor: 'background.default'
          }}
        >
          <Typography
            variant="h4"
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
          <CircularProgress size={40} />
          <Typography variant="body2" color="text.secondary">
            Initializing portal...
          </Typography>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
      <Router>
        <Routes>
          {/* Login Route */}
          <Route
            path="/login"
            element={
              authState === AuthState.AUTHENTICATED ? (
                <Navigate to={authService.getPortalRoute()} replace />
              ) : (
                <Login onLoginSuccess={handleLoginSuccess} />
              )
            }
          />

          {/* Admin Portal Route */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                {user?.role === UserRole.SPECTRANORM_ADMIN ? (
                  <AdminPortal />
                ) : (
                  <Navigate to={authService.getPortalRoute()} replace />
                )}
              </ProtectedRoute>
            }
          />

          {/* Customer Portal Route */}
          <Route
            path="/portal/*"
            element={
              <ProtectedRoute>
                {user?.role === UserRole.CUSTOMER_OWNER || user?.role === UserRole.LOCATION_USER ? (
                  <CustomerPortal />
                ) : (
                  <Navigate to={authService.getPortalRoute()} replace />
                )}
              </ProtectedRoute>
            }
          />

          {/* Root Route - Redirect based on auth state */}
          <Route
            path="/"
            element={
              authState === AuthState.AUTHENTICATED ? (
                <Navigate to={authService.getPortalRoute()} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Catch-all Route */}
          <Route
            path="*"
            element={
              <Navigate to="/" replace />
            }
          />
        </Routes>
      </Router>
      </ErrorBoundary>
    </ThemeProvider>
  );
};

export default App;

