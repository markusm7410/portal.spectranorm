/**
 * Customer Portal - Klant Interface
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
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Box,
  Tabs,
  Tab,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Button,
  IconButton,
  Badge,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  LocationOn as LocationIcon,
  Devices as DevicesIcon,
  Assignment as CertificateIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Download as DownloadIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CloudDownload as CloudIcon,
} from '@mui/icons-material';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`customer-tabpanel-${index}`}
      aria-labelledby={`customer-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// Mock data for customer dashboard
const mockCustomerData = {
  user: {
    email: 'owner@asml.com',
    role: 'customer_owner',
    tenant: 'ASML Netherlands',
    name: 'Jan van den Berg',
  },
  summary: {
    totalCabinets: 12,
    online: 11,
    offline: 1,
    alerts: 2,
    calibrationDueSoon: 3,
  },
};

const mockLocations = [
  {
    id: 'loc-001',
    name: 'Veldhoven HQ',
    address: 'De Run 6501, 5504 DR Veldhoven',
    cabinets: 8,
    users: 12,
    status: 'operational',
    alerts: 1,
  },
  {
    id: 'loc-002',
    name: 'Eindhoven R&D',
    address: 'High Tech Campus 5, 5656 AE Eindhoven',
    cabinets: 4,
    users: 6,
    status: 'operational',
    alerts: 0,
  },
];

const mockCabinets = [
  {
    id: 'cabinet-001',
    name: 'Lab A - Primary',
    location: 'Veldhoven HQ',
    status: 'online',
    lastSeen: '2 min ago',
    calibrationStatus: 'valid',
    calibrationExpires: '189 days',
    measurements: { today: 15, week: 87 },
  },
  {
    id: 'cabinet-002',
    name: 'Lab B - Secondary',
    location: 'Veldhoven HQ',
    status: 'online',
    lastSeen: '5 min ago',
    calibrationStatus: 'due_soon',
    calibrationExpires: '12 days',
    measurements: { today: 8, week: 45 },
  },
  {
    id: 'cabinet-003',
    name: 'R&D Station 1',
    location: 'Eindhoven R&D',
    status: 'offline',
    lastSeen: '2 hours ago',
    calibrationStatus: 'valid',
    calibrationExpires: '95 days',
    measurements: { today: 0, week: 23 },
  },
];

const mockCertificates = [
  {
    id: 'cert-001',
    cabinetId: 'cabinet-001',
    cabinetName: 'Lab A - Primary',
    type: 'Level 2 Calibration',
    date: '2025-09-15',
    validUntil: '2026-09-15',
    status: 'valid',
  },
  {
    id: 'cert-002',
    cabinetId: 'cabinet-002',
    cabinetName: 'Lab B - Secondary',
    type: 'Level 2 Calibration',
    date: '2025-09-10',
    validUntil: '2026-09-10',
    status: 'expires_soon',
  },
];

const CustomerPortal: React.FC = () => {
  const [currentTab, setCurrentTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
      case 'valid':
        return <CheckCircleIcon color="success" />;
      case 'due_soon':
        return <WarningIcon color="warning" />;
      case 'offline':
        return <ErrorIcon color="error" />;
      default:
        return <CheckCircleIcon color="disabled" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
      case 'valid':
        return 'success';
      case 'due_soon':
        return 'warning';
      case 'offline':
      case 'expired':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ flexGrow: 1, bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Customer Portal Header */}
      <AppBar position="static" sx={{ bgcolor: '#2E3B55' }}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <Typography variant="h6" component="div" sx={{ color: '#FFB400', fontWeight: 'bold' }}>
              SpectraNorm
            </Typography>
            <Typography variant="h6" component="div" sx={{ ml: 1, color: 'white' }}>
              Portal
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              label={mockCustomerData.user.tenant}
              color="primary"
              variant="outlined"
              size="small"
            />
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" sx={{ color: 'white' }}>
                {mockCustomerData.user.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                {mockCustomerData.user.role.replace('_', ' ')}
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: '#FFB400' }}>
              {mockCustomerData.user.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3 }}>
        {/* Customer Dashboard Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="primary">
                  {mockCustomerData.summary.totalCabinets}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Cabinets
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="success.main">
                  {mockCustomerData.summary.online}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Online
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="warning.main">
                  {mockCustomerData.summary.calibrationDueSoon}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Calibration Due
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="error.main">
                  {mockCustomerData.summary.alerts}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active Alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Customer Portal Tabs */}
        <Paper sx={{ width: '100%' }}>
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab icon={<DashboardIcon />} label="Dashboard" />
            <Tab icon={<LocationIcon />} label="Locations" />
            <Tab icon={<DevicesIcon />} label="Cabinets" />
            <Tab icon={<CertificateIcon />} label="Certificates" />
            <Tab icon={<NotificationsIcon />} label="Alerts & Settings" />
          </Tabs>

          {/* Tab Panel 0: Dashboard */}
          <TabPanel value={currentTab} index={0}>
            <Typography variant="h5" gutterBottom>
              Cabinet Overview
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Status van alle {mockCustomerData.user.tenant} cabinets
            </Typography>

            <Grid container spacing={2}>
              {mockCabinets.map((cabinet) => (
                <Grid item xs={12} md={6} lg={4} key={cabinet.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {getStatusIcon(cabinet.status)}
                        <Typography variant="h6" sx={{ ml: 1 }}>
                          {cabinet.name}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {cabinet.location}
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <Chip
                          label={`Status: ${cabinet.status}`}
                          color={getStatusColor(cabinet.status) as any}
                          size="small"
                          sx={{ mr: 1, mb: 1 }}
                        />
                        <Chip
                          label={`Calibration: ${cabinet.calibrationStatus}`}
                          color={getStatusColor(cabinet.calibrationStatus) as any}
                          size="small"
                          sx={{ mb: 1 }}
                        />
                      </Box>
                      <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                        Last seen: {cabinet.lastSeen} • Today: {cabinet.measurements.today}{' '}
                        measurements
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Tab Panel 1: Locations */}
          <TabPanel value={currentTab} index={1}>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
            >
              <Typography variant="h5">Location Management</Typography>
              {mockCustomerData.user.role === 'customer_owner' && (
                <Button variant="contained" startIcon={<LocationIcon />}>
                  Add Location
                </Button>
              )}
            </Box>

            <Grid container spacing={2}>
              {mockLocations.map((location) => (
                <Grid item xs={12} md={6} key={location.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {location.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {location.address}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                        <Chip
                          label={`${location.cabinets} cabinets`}
                          size="small"
                          variant="outlined"
                        />
                        <Chip label={`${location.users} users`} size="small" variant="outlined" />
                        <Chip label={location.status} color="success" size="small" />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Tab Panel 2: Cabinets */}
          <TabPanel value={currentTab} index={2}>
            <Typography variant="h5" gutterBottom>
              Cabinet Status & History
            </Typography>

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Cabinet</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Calibration</TableCell>
                    <TableCell align="right">Measurements</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockCabinets.map((cabinet) => (
                    <TableRow key={cabinet.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {getStatusIcon(cabinet.status)}
                          <Typography variant="subtitle2" sx={{ ml: 1 }}>
                            {cabinet.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{cabinet.location}</TableCell>
                      <TableCell>
                        <Chip
                          label={cabinet.status}
                          color={getStatusColor(cabinet.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{cabinet.calibrationStatus}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Expires: {cabinet.calibrationExpires}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">Today: {cabinet.measurements.today}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Week: {cabinet.measurements.week}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Button size="small" variant="outlined">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </TabPanel>

          {/* Tab Panel 3: Certificates */}
          <TabPanel value={currentTab} index={3}>
            <Typography variant="h5" gutterBottom>
              Calibration Certificates
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Download and verify calibration certificates voor uw cabinets
            </Typography>

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Cabinet</TableCell>
                    <TableCell>Certificate Type</TableCell>
                    <TableCell>Issue Date</TableCell>
                    <TableCell>Valid Until</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockCertificates.map((cert) => (
                    <TableRow key={cert.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2">{cert.cabinetName}</Typography>
                      </TableCell>
                      <TableCell>{cert.type}</TableCell>
                      <TableCell>{cert.date}</TableCell>
                      <TableCell>{cert.validUntil}</TableCell>
                      <TableCell>
                        <Chip
                          label={cert.status.replace('_', ' ')}
                          color={getStatusColor(cert.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="primary">
                          <DownloadIcon />
                        </IconButton>
                        <IconButton size="small" color="default">
                          <CloudIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </TabPanel>

          {/* Tab Panel 4: Alerts & Settings */}
          <TabPanel value={currentTab} index={4}>
            <Typography variant="h5" gutterBottom>
              Alert Preferences
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Configureer email notificaties en alarm instellingen
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: Alert configuration interface
              </Typography>
            </Box>
          </TabPanel>
        </Paper>
      </Container>
    </Box>
  );
};

export default CustomerPortal;
