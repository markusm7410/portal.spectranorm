/**
 * SpectraNorm Customer Dashboard
 * Main dashboard for customer portal (portal.spectranorm.com)
 * 
 * Shows:
 * - Cabinet status overview
 * - Alarm notifications
 * - Quick access to measurements
 * - Recent activity
 * - Organization overview (for owners)
 */

import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Avatar,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  DeviceHub as DeviceHubIcon,
  History as HistoryIcon,
  FileDownload as FileDownloadIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Menu as MenuIcon,
  Business as BusinessIcon,
  People as PeopleIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';
import { CustomerUser } from '../services/customerAuthService';

interface CustomerDashboardProps {
  user: CustomerUser;
  onLogout: () => void;
}

interface CabinetStatus {
  id: string;
  name: string;
  location: string;
  status: 'optimal' | 'warning' | 'critical' | 'offline';
  lastMeasurement: string;
  temperature: number;
  lightLevel: number;
  alarmCount: number;
}

interface DashboardStats {
  totalCabinets: number;
  activeCabinets: number;
  warningCabinets: number;
  criticalCabinets: number;
  totalMeasurements: number;
  recentAlarms: number;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ user, onLogout }) => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<null | HTMLElement>(null);
  const [cabinets, setCabinets] = useState<CabinetStatus[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API calls
      const mockCabinets: CabinetStatus[] = [
        {
          id: 'cab001',
          name: 'Viewing Booth A1',
          location: 'Amsterdam HQ',
          status: 'optimal',
          lastMeasurement: new Date().toISOString(),
          temperature: 23.2,
          lightLevel: 98.5,
          alarmCount: 0
        },
        {
          id: 'cab002',
          name: 'Color Assessment B2',
          location: 'Rotterdam Lab',
          status: 'warning',
          lastMeasurement: new Date(Date.now() - 3600000).toISOString(),
          temperature: 25.8,
          lightLevel: 94.2,
          alarmCount: 1
        }
      ];

      const mockStats: DashboardStats = {
        totalCabinets: mockCabinets.length,
        activeCabinets: mockCabinets.filter(c => c.status !== 'offline').length,
        warningCabinets: mockCabinets.filter(c => c.status === 'warning').length,
        criticalCabinets: mockCabinets.filter(c => c.status === 'critical').length,
        totalMeasurements: 1247,
        recentAlarms: 2
      };

      setCabinets(mockCabinets);
      setStats(mockStats);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'success';
      case 'warning': return 'warning';
      case 'critical': return 'error';
      case 'offline': return 'default';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'optimal': return <CheckCircleIcon />;
      case 'warning': return <WarningIcon />;
      case 'critical': return <ErrorIcon />;
      case 'offline': return <SpeedIcon />;
      default: return <SpeedIcon />;
    }
  };

  const handleAccountMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAccountMenuAnchor(event.currentTarget);
  };

  const handleAccountMenuClose = () => {
    setAccountMenuAnchor(null);
  };

  const menuItems = [
    { 
      label: 'Dashboard', 
      icon: <DashboardIcon />, 
      path: '/dashboard',
      active: true
    },
    {
      label: 'Cabinet Status',
      icon: <DeviceHubIcon />,
      path: '/cabinets'
    },
    {
      label: 'Measurements',
      icon: <HistoryIcon />,
      path: '/measurements'
    },
    {
      label: 'Certificates',
      icon: <FileDownloadIcon />,
      path: '/certificates'
    }
  ];

  // Add owner-only menu items
  if (user.role === 'customer_owner') {
    menuItems.splice(1, 0, {
      label: 'Locations',
      icon: <BusinessIcon />,
      path: '/locations'
    });
    menuItems.push({
      label: 'Users',
      icon: <PeopleIcon />,
      path: '/users'
    });
  }

  menuItems.push({
    label: 'Settings',
    icon: <SettingsIcon />,
    path: '/settings'
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="fixed" sx={{ zIndex: 1201 }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => setDrawerOpen(!drawerOpen)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 'bold'
            }}
          >
            SpectraNorm Portal
          </Typography>

          <IconButton color="inherit" sx={{ mr: 1 }}>
            <Badge badgeContent={notifications.length} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <IconButton color="inherit" onClick={handleAccountMenuOpen}>
            <AccountCircle />
          </IconButton>

          <Menu
            anchorEl={accountMenuAnchor}
            open={Boolean(accountMenuAnchor)}
            onClose={handleAccountMenuClose}
          >
            <MenuItem disabled>
              <Typography variant="body2" color="text.secondary">
                {user.firstName} {user.lastName}
              </Typography>
            </MenuItem>
            <MenuItem disabled>
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
            </MenuItem>
            <MenuItem onClick={() => { handleAccountMenuClose(); /* navigate to settings */ }}>
              Settings
            </MenuItem>
            <MenuItem onClick={() => { handleAccountMenuClose(); onLogout(); }}>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Navigation Drawer */}
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: 280,
            mt: 8
          }
        }}
      >
        <List>
          {menuItems.map((item) => (
            <ListItem
              key={item.path}
              button
              selected={item.active}
              onClick={() => {
                setDrawerOpen(false);
                // Navigate to path
              }}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
        </List>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
            <CircularProgress size={60} />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Header */}
            <Grid item xs={12}>
              <Typography variant="h4" gutterBottom>
                Welcome, {user.firstName}!
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {user.role === 'customer_owner' ? 'Organization Owner' : 'Location User'} • {user.organizationName}
              </Typography>
            </Grid>

            {/* Stats Cards */}
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" color="primary">
                        {stats?.totalCabinets}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Cabinets
                      </Typography>
                    </Box>
                    <DeviceHubIcon color="primary" sx={{ fontSize: 40 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" color="success.main">
                        {stats?.activeCabinets}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Active Cabinets
                      </Typography>
                    </Box>
                    <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" color="warning.main">
                        {stats?.warningCabinets}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Warnings
                      </Typography>
                    </Box>
                    <WarningIcon color="warning" sx={{ fontSize: 40 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" color="info.main">
                        {stats?.totalMeasurements}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Measurements
                      </Typography>
                    </Box>
                    <HistoryIcon color="info" sx={{ fontSize: 40 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Cabinet Status Grid */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Cabinet Status Overview
                  </Typography>
                  
                  <Grid container spacing={2}>
                    {cabinets.map((cabinet) => (
                      <Grid item xs={12} md={6} lg={4} key={cabinet.id}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                              <Typography variant="h6">{cabinet.name}</Typography>
                              <Chip
                                icon={getStatusIcon(cabinet.status)}
                                label={cabinet.status.toUpperCase()}
                                color={getStatusColor(cabinet.status)}
                                size="small"
                              />
                            </Box>
                            
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {cabinet.location}
                            </Typography>
                            
                            <Box mb={2}>
                              <Typography variant="body2">
                                Temperature: <strong>{cabinet.temperature}°C</strong>
                              </Typography>
                              <Typography variant="body2">
                                Light Level: <strong>{cabinet.lightLevel}%</strong>
                              </Typography>
                              <Typography variant="body2">
                                Last Measurement: <strong>
                                  {new Date(cabinet.lastMeasurement).toLocaleString()}
                                </strong>
                              </Typography>
                            </Box>
                            
                            {cabinet.alarmCount > 0 && (
                              <Alert severity="warning" size="small" sx={{ mb: 1 }}>
                                {cabinet.alarmCount} active alarm(s)
                              </Alert>
                            )}
                            
                            <Button
                              variant="outlined"
                              size="small"
                              fullWidth
                              onClick={() => {
                                // Navigate to cabinet details
                              }}
                            >
                              View Details
                            </Button>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Quick Actions */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Quick Actions
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Button
                        variant="outlined"
                        fullWidth
                        startIcon={<HistoryIcon />}
                        onClick={() => {
                          // Navigate to measurements
                        }}
                      >
                        View Measurements
                      </Button>
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        variant="outlined"
                        fullWidth
                        startIcon={<FileDownloadIcon />}
                        onClick={() => {
                          // Navigate to certificates
                        }}
                      >
                        Download Reports
                      </Button>
                    </Grid>
                    {user.role === 'customer_owner' && (
                      <>
                        <Grid item xs={6}>
                          <Button
                            variant="outlined"
                            fullWidth
                            startIcon={<BusinessIcon />}
                            onClick={() => {
                              // Navigate to locations
                            }}
                          >
                            Manage Locations
                          </Button>
                        </Grid>
                        <Grid item xs={6}>
                          <Button
                            variant="outlined"
                            fullWidth
                            startIcon={<PeopleIcon />}
                            onClick={() => {
                              // Navigate to users
                            }}
                          >
                            Manage Users
                          </Button>
                        </Grid>
                      </>
                    )}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Recent Activity */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Recent Activity
                  </Typography>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      No recent activity to display
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
};

export default CustomerDashboard;