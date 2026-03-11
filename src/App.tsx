/**
 * SpectraView Application - Dual Portal Architecture
 * Role-based routing between Admin Portal and Customer Portal
 * Based on JWT authentication and user roles
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, CircularProgress, Box, Typography } from '@mui/material';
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
    </ThemeProvider>
  );
};

export default App;
  colorimetry: {
    x: number;
    y: number;
    z: number;
    cct: number;
    cri: number;
    lux: number;
  };
  timestamp: Date;
  quality: 'professional' | 'standard';
}

// Navigation items
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: SpeedIcon },
  { id: 'calibration', label: 'Kalibratie', icon: PaletteIcon },
  { id: 'reports', label: 'Rapporten', icon: AssessmentIcon },
  { id: 'system', label: 'Systeem', icon: SettingsIcon },
  { id: 'settings', label: 'Instellingen', icon: SettingsIcon },
];

function App() {
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [socket, setSocket] = useState<SpectraSocket | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    online: false,
    calibrating: false,
    lastMeasurement: null,
    temperature: 22.5,
    warnings: [],
    firmwareVersion: '3.2.1',
  });
  const [latestMeasurement, setLatestMeasurement] = useState<MeasurementData | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);

  // Initialize WebSocket connection
  useEffect(() => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProtocol}//${window.location.hostname}:8000/ws`;
    const newSocket = new SpectraSocket(wsUrl);

    newSocket.on('connect', () => {
      console.log('🔌 Connected to SpectraView API');
      setSystemStatus((prev) => ({ ...prev, online: true }));
      setIsConnecting(false);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Disconnected from SpectraView API');
      setSystemStatus((prev) => ({ ...prev, online: false }));
    });

    // Real-time measurement updates
    newSocket.on('measurement_update', (data: MeasurementData) => {
      console.log('📊 New measurement received:', data);
      setLatestMeasurement(data);
      setSystemStatus((prev) => ({
        ...prev,
        lastMeasurement: new Date(data.timestamp),
      }));
    });

    // Calibration status updates
    newSocket.on('calibration_status', (status: { calibrating: boolean; progress?: number }) => {
      console.log('🔧 Calibration status:', status);
      setSystemStatus((prev) => ({
        ...prev,
        calibrating: status.calibrating,
      }));
    });

    // System warnings
    newSocket.on('system_warning', (warning: string) => {
      console.log('⚠️ System warning:', warning);
      setSystemStatus((prev) => ({
        ...prev,
        warnings: [...prev.warnings, warning],
      }));
    });

    // Temperature updates
    newSocket.on('temperature_update', (temp: number) => {
      setSystemStatus((prev) => ({ ...prev, temperature: temp }));
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  // Render appropriate component based on active view
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <MeasurementDashboard
            socket={socket}
            latestMeasurement={latestMeasurement}
            systemStatus={systemStatus}
          />
        );
      case 'calibration':
        return <CalibrationPanel socket={socket} systemStatus={systemStatus} />;
      case 'reports':
        return <ReportGenerator socket={socket} latestMeasurement={latestMeasurement} />;
      case 'system':
        return <SystemMonitor socket={socket} systemStatus={systemStatus} />;
      case 'settings':
        return <SettingsPanel socket={socket} systemStatus={systemStatus} />;
      default:
        return (
          <MeasurementDashboard
            socket={socket}
            latestMeasurement={latestMeasurement}
            systemStatus={systemStatus}
          />
        );
    }
  };

  const getStatusColor = () => {
    if (!systemStatus.online) return 'error';
    if (systemStatus.calibrating) return 'warning';
    if (systemStatus.warnings.length > 0) return 'warning';
    return 'success';
  };

  const getStatusIcon = () => {
    if (!systemStatus.online) return <OfflineIcon />;
    if (systemStatus.warnings.length > 0) return <WarningIcon />;
    return <OnlineIcon />;
  };

  return (
    <div className="container">
      {/* Sidebar Navigation - Tablet Optimized */}
      <div className="sidebar">
        <div
          style={{
            padding: '20px',
            borderBottom: '1px solid var(--border-light)',
            background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: 'white',
              fontWeight: 700,
              textAlign: 'center',
              background: 'linear-gradient(45deg, #60a5fa, #3b82f6)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: { xs: '1rem', md: '1.25rem' },
            }}
          >
            SPECTRANORM
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'var(--text-tertiary)',
              display: 'block',
              textAlign: 'center',
              fontWeight: 500,
            }}
          >
            SpectraNorm v{systemStatus.firmwareVersion}
          </Typography>
        </div>

        {/* Status Panel */}
        <Paper
          className="glass-panel-light"
          sx={{ margin: '16px 12px', padding: '12px', textAlign: 'center' }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Chip
              icon={getStatusIcon()}
              label={systemStatus.online ? 'Online' : 'Offline'}
              color={getStatusColor()}
              variant="outlined"
              size="small"
              sx={{ fontSize: '0.75rem' }}
            />
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
              {systemStatus.temperature.toFixed(1)}°C
            </Typography>
          </Box>

          {isConnecting && (
            <Box sx={{ mt: 1 }}>
              <LinearProgress
                color="primary"
                sx={{
                  height: 3,
                  borderRadius: 2,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }}
              />
              <Typography
                variant="caption"
                sx={{ color: 'var(--text-tertiary)', mt: 0.5, display: 'block' }}
              >
                Verbinden...
              </Typography>
            </Box>
          )}

          {systemStatus.calibrating && (
            <Box sx={{ mt: 1 }}>
              <LinearProgress
                color="warning"
                sx={{
                  height: 3,
                  borderRadius: 2,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }}
              />
              <Typography
                variant="caption"
                sx={{ color: 'var(--text-tertiary)', mt: 0.5, display: 'block' }}
              >
                Kalibreren...
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Navigation Menu */}
        <nav style={{ flex: 1, paddingTop: '8px' }}>
          {navItems.map((item) => (
            <div
              key={item.id}
              className={`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => setActiveView(item.id)}
            >
              <item.icon sx={{ fontSize: 20 }} />
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* Warnings */}
        {systemStatus.warnings.length > 0 && (
          <div style={{ padding: '12px', borderTop: '1px solid var(--border-light)' }}>
            <Badge badgeContent={systemStatus.warnings.length} color="error">
              <IconButton size="small" sx={{ color: 'var(--error)' }}>
                <NotificationsIcon />
              </IconButton>
            </Badge>
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)', ml: 1 }}>
              Waarschuwingen
            </Typography>
          </div>
        )}

        {/* Power Button */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-light)' }}>
          <IconButton
            sx={{
              width: '100%',
              height: 44,
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--error)',
              borderRadius: '8px',
              color: 'var(--error)',
              '&:hover': {
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
              },
            }}
          >
            <PowerIcon />
          </IconButton>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Top Status Bar */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            backgroundColor: 'var(--primary-light)',
            borderBottom: '1px solid var(--border-light)',
          }}
        >
          <Toolbar sx={{ minHeight: '56px !important', paddingY: 1 }}>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontSize: '1rem' }}>
              {navItems.find((item) => item.id === activeView)?.label || 'Dashboard'}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {systemStatus.lastMeasurement && (
                <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                  Laatste meting: {systemStatus.lastMeasurement.toLocaleTimeString()}
                </Typography>
              )}

              <IconButton size="small" sx={{ color: 'var(--text-secondary)' }}>
                <CloudSyncIcon />
              </IconButton>

              {systemStatus.warnings.length > 0 && (
                <Badge badgeContent={systemStatus.warnings.length} color="error">
                  <IconButton size="small" sx={{ color: 'var(--text-secondary)' }}>
                    <NotificationsIcon />
                  </IconButton>
                </Badge>
              )}
            </Box>
          </Toolbar>
        </AppBar>

        {/* Dynamic Content */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            backgroundColor: 'var(--primary-dark)',
            padding: { xs: 1, md: 2 },
          }}
        >
          {renderActiveView()}
        </Box>
      </main>
    </div>
  );
}

export default App;
