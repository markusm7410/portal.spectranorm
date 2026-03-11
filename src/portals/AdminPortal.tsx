/**
 * Admin Portal - SpectraNorm Team Interface
 * admin.spectranorm.com
 *
 * Voor SpectraNorm medewerkers:
 * - Fleet dashboard (alle kasten wereldwijd)
 * - Klantbeheer (tenant management)
 * - Kast registratie en toewijzing
 * - Remote kalibratie triggering
 * - OTA firmware deployment
 * - Fleet harmonisatie en diagnostiek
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
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Devices as DevicesIcon,
  Build as BuildIcon,
  CloudUpload as CloudUploadIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  People as PeopleIcon,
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
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// Mock data for fleet overview
const mockFleetData = {
  totalCabinets: 47,
  online: 44,
  offline: 3,
  calibrationDue: 5,
  alerts: 12,
  tenants: 8,
};

const mockTenants = [
  { id: 'tenant-asml', name: 'ASML Netherlands', cabinets: 12, locations: 3, status: 'active' },
  { id: 'tenant-bmw', name: 'BMW Group', cabinets: 18, locations: 5, status: 'active' },
  { id: 'tenant-philips', name: 'Philips Lighting', cabinets: 8, locations: 2, status: 'active' },
  { id: 'tenant-osram', name: 'OSRAM Digital', cabinets: 9, locations: 2, status: 'active' },
];

const AdminPortal: React.FC = () => {
  const [currentTab, setCurrentTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  return (
    <Box sx={{ flexGrow: 1, bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Admin Portal Header */}
      <AppBar position="static" sx={{ bgcolor: '#1a1a1a' }}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <Typography variant="h6" component="div" sx={{ color: '#FFB400', fontWeight: 'bold' }}>
              SpectraNorm
            </Typography>
            <Typography variant="h6" component="div" sx={{ ml: 1, color: 'white' }}>
              Admin Portal
            </Typography>
          </Box>
          <Chip
            label="SPECTRANORM ADMIN"
            color="warning"
            variant="outlined"
            size="small"
            sx={{ ml: 2 }}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3 }}>
        {/* Quick Stats Dashboard */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="primary">
                  {mockFleetData.totalCabinets}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Cabinets
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="success.main">
                  {mockFleetData.online}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Online
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="error.main">
                  {mockFleetData.offline}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Offline
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="warning.main">
                  {mockFleetData.calibrationDue}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Cal. Due
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="info.main">
                  {mockFleetData.alerts}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" color="primary">
                  {mockFleetData.tenants}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Tenants
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Main Admin Tabs */}
        <Paper sx={{ width: '100%' }}>
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab icon={<DashboardIcon />} label="Fleet Dashboard" />
            <Tab icon={<BusinessIcon />} label="Tenant Management" />
            <Tab icon={<DevicesIcon />} label="Device Registry" />
            <Tab icon={<BuildIcon />} label="Remote Calibration" />
            <Tab icon={<CloudUploadIcon />} label="OTA Updates" />
            <Tab icon={<AnalyticsIcon />} label="Fleet Analytics" />
            <Tab icon={<SettingsIcon />} label="System Settings" />
          </Tabs>

          {/* Tab Panel 0: Fleet Dashboard */}
          <TabPanel value={currentTab} index={0}>
            <Typography variant="h5" gutterBottom>
              Global Fleet Overview
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Real-time status of alle SpectraView cabinets wereldwijd
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: Real-time fleet monitoring dashboard
              </Typography>
            </Box>
          </TabPanel>

          {/* Tab Panel 1: Tenant Management */}
          <TabPanel value={currentTab} index={1}>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
            >
              <Typography variant="h5">Tenant Management</Typography>
              <Button variant="contained" startIcon={<PeopleIcon />}>
                Add New Tenant
              </Button>
            </Box>

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tenant Name</TableCell>
                    <TableCell align="right">Cabinets</TableCell>
                    <TableCell align="right">Locations</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockTenants.map((tenant) => (
                    <TableRow key={tenant.id} hover>
                      <TableCell component="th" scope="row">
                        <Typography variant="subtitle2">{tenant.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {tenant.id}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{tenant.cabinets}</TableCell>
                      <TableCell align="right">{tenant.locations}</TableCell>
                      <TableCell>
                        <Chip label={tenant.status} color="success" size="small" />
                      </TableCell>
                      <TableCell align="right">
                        <Button size="small" variant="outlined">
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </TabPanel>

          {/* Tab Panel 2: Device Registry */}
          <TabPanel value={currentTab} index={2}>
            <Typography variant="h5" gutterBottom>
              Device Registry & Cabinet Onboarding
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Register new cabinets and assign to tenants via Admin Wizard (6-step process)
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: Admin Wizard voor cabinet onboarding
              </Typography>
            </Box>
          </TabPanel>

          {/* Tab Panel 3: Remote Calibration */}
          <TabPanel value={currentTab} index={3}>
            <Typography variant="h5" gutterBottom>
              Remote Calibration Management
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Trigger Level 1 verification and Level 2 calibration remotely
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: Remote calibration triggers
              </Typography>
            </Box>
          </TabPanel>

          {/* Tab Panel 4: OTA Updates */}
          <TabPanel value={currentTab} index={4}>
            <Typography variant="h5" gutterBottom>
              OTA Firmware Deployment
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Deploy firmware updates to fleet cabinets
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: OTA update management
              </Typography>
            </Box>
          </TabPanel>

          {/* Tab Panel 5: Fleet Analytics */}
          <TabPanel value={currentTab} index={5}>
            <Typography variant="h5" gutterBottom>
              Fleet Analytics & Harmonisatie
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Cross-fleet analysis and harmonization
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: Fleet analytics dashboard
              </Typography>
            </Box>
          </TabPanel>

          {/* Tab Panel 6: System Settings */}
          <TabPanel value={currentTab} index={6}>
            <Typography variant="h5" gutterBottom>
              System Configuration
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Global system settings and configuration
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.disabled">
                🚧 Implementation: Admin system settings
              </Typography>
            </Box>
          </TabPanel>
        </Paper>
      </Container>
    </Box>
  );
};

export default AdminPortal;
