/**
 * SpectraNorm Cabinet Status Detail View
 * Detailed view for individual cabinet monitoring
 * 
 * Shows:
 * - Real-time cabinet status
 * - Temperature and light conditions
 * - Measurement history
 * - Alarm status
 * - Control options (for customers)
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Alert,
  CircularProgress,
  LinearProgress,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Thermostat as ThermostatIcon,
  Lightbulb as LightbulbIcon,
  History as HistoryIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerUser } from '../services/customerAuthService';

interface CabinetStatusProps {
  user: CustomerUser;
  onLogout: () => void;
}

interface CabinetDetail {
  id: string;
  name: string;
  location: string;
  model: string;
  serialNumber: string;
  status: 'optimal' | 'warning' | 'critical' | 'offline';
  temperature: number;
  targetTemperature: number;
  lightLevel: number;
  targetLightLevel: number;
  humidity: number;
  lastMeasurement: string;
  uptime: number;
  alarms: Alarm[];
  measurements: Measurement[];
}

interface Alarm {
  id: string;
  type: 'temperature' | 'light' | 'system';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

interface Measurement {
  id: string;
  timestamp: string;
  type: string;
  result: string;
  status: 'pass' | 'fail' | 'warning';
}

const CabinetStatus: React.FC<CabinetStatusProps> = ({ user, onLogout }) => {
  const { cabinetId } = useParams<{ cabinetId: string }>();
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState(0);
  const [cabinet, setCabinet] = useState<CabinetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cabinetId) {
      loadCabinetData();
    }
  }, [cabinetId]);

  const loadCabinetData = async (isRefresh = false) => {
    try {
      setLoading(!isRefresh);
      setRefreshing(isRefresh);
      setError(null);
      
      // Mock data - replace with actual API call
      const mockCabinet: CabinetDetail = {
        id: cabinetId || 'cab001',
        name: 'Viewing Booth A1',
        location: 'Amsterdam HQ - Studio 1',
        model: 'SpectraView Pro 2024',
        serialNumber: 'SV240001',
        status: 'warning',
        temperature: 25.8,
        targetTemperature: 23.0,
        lightLevel: 94.2,
        targetLightLevel: 100.0,
        humidity: 45.2,
        lastMeasurement: new Date(Date.now() - 3600000).toISOString(),
        uptime: 98.5,
        alarms: [
          {
            id: 'alarm001',
            type: 'temperature',
            severity: 'medium',
            message: 'Temperature slightly above target range',
            timestamp: new Date(Date.now() - 1800000).toISOString(),
            acknowledged: false
          }
        ],
        measurements: [
          {
            id: 'meas001',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            type: 'D65 Verification',
            result: 'CCT: 6504K, CRI: 98.2',
            status: 'pass'
          },
          {
            id: 'meas002',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            type: 'Full Spectrum',
            result: 'All channels within tolerance',
            status: 'pass'
          }
        ]
      };

      setCabinet(mockCabinet);
    } catch (error) {
      console.error('Failed to load cabinet data:', error);
      setError('Failed to load cabinet data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadCabinetData(true);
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
      default: return <CheckCircleIcon />;
    }
  };

  const formatUptime = (hours: number) => {
    const days = Math.floor(hours / 24);
    const remainingHours = Math.floor(hours % 24);
    return `${days}d ${remainingHours}h`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !cabinet) {
    return (
      <Box p={3}>
        <Alert severity="error">
          {error || 'Cabinet not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/dashboard')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">{cabinet.name}</Typography>
          <Chip
            icon={getStatusIcon(cabinet.status)}
            label={cabinet.status.toUpperCase()}
            color={getStatusColor(cabinet.status)}
          />
        </Box>
        
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Box>

      {/* Active Alarms */}
      {cabinet.alarms.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            {cabinet.alarms.length} active alarm(s)
          </Typography>
          {cabinet.alarms.map(alarm => (
            <Typography key={alarm.id} variant="body2">
              • {alarm.message}
            </Typography>
          ))}
        </Alert>
      )}

      {/* Overview Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <ThermostatIcon color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" color={cabinet.temperature > cabinet.targetTemperature ? 'warning.main' : 'text.primary'}>
                    {cabinet.temperature}°C
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Target: {cabinet.targetTemperature}°C
                  </Typography>
                </Box>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={Math.min((cabinet.temperature / (cabinet.targetTemperature * 1.2)) * 100, 100)} 
                sx={{ mt: 1 }}
                color={cabinet.temperature > cabinet.targetTemperature ? 'warning' : 'primary'}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <LightbulbIcon color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" color={cabinet.lightLevel < cabinet.targetLightLevel ? 'warning.main' : 'text.primary'}>
                    {cabinet.lightLevel}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Target: {cabinet.targetLightLevel}%
                  </Typography>
                </Box>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={cabinet.lightLevel} 
                sx={{ mt: 1 }}
                color={cabinet.lightLevel < cabinet.targetLightLevel ? 'warning' : 'primary'}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h4">{cabinet.humidity}%</Typography>
              <Typography variant="body2" color="text.secondary">
                Humidity
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Last measurement: {new Date(cabinet.lastMeasurement).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h4">{cabinet.uptime}%</Typography>
              <Typography variant="body2" color="text.secondary">
                Uptime
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Model: {cabinet.model}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detail Tabs */}
      <Card>
        <Tabs 
          value={selectedTab} 
          onChange={(_, newValue) => setSelectedTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Recent Measurements" />
          <Tab label="Alarm History" />
          <Tab label="System Info" />
        </Tabs>

        <CardContent>
          {selectedTab === 0 && (
            <Box>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h6">Recent Measurements</Typography>
                <Button 
                  variant="outlined" 
                  startIcon={<DownloadIcon />}
                  size="small"
                >
                  Export Data
                </Button>
              </Box>
              
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Result</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cabinet.measurements.map(measurement => (
                      <TableRow key={measurement.id}>
                        <TableCell>
                          {new Date(measurement.timestamp).toLocaleString()}
                        </TableCell>
                        <TableCell>{measurement.type}</TableCell>
                        <TableCell>{measurement.result}</TableCell>
                        <TableCell>
                          <Chip 
                            label={measurement.status.toUpperCase()}
                            color={measurement.status === 'pass' ? 'success' : measurement.status === 'warning' ? 'warning' : 'error'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {selectedTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>Alarm History</Typography>
              
              {cabinet.alarms.length > 0 ? (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Severity</TableCell>
                        <TableCell>Message</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cabinet.alarms.map(alarm => (
                        <TableRow key={alarm.id}>
                          <TableCell>
                            {new Date(alarm.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Chip label={alarm.type} size="small" />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={alarm.severity}
                              color={alarm.severity === 'high' ? 'error' : alarm.severity === 'medium' ? 'warning' : 'info'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{alarm.message}</TableCell>
                          <TableCell>
                            <Chip 
                              label={alarm.acknowledged ? 'Acknowledged' : 'Active'}
                              color={alarm.acknowledged ? 'default' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No alarms recorded
                </Typography>
              )}
            </Box>
          )}

          {selectedTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>System Information</Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2">Hardware</Typography>
                  <Typography variant="body2">Model: {cabinet.model}</Typography>
                  <Typography variant="body2">Serial: {cabinet.serialNumber}</Typography>
                  <Typography variant="body2">Location: {cabinet.location}</Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2">Status</Typography>
                  <Typography variant="body2">Uptime: {formatUptime(cabinet.uptime * 24)}</Typography>
                  <Typography variant="body2">Last Update: {new Date(cabinet.lastMeasurement).toLocaleString()}</Typography>
                  <Typography variant="body2">Connection: Online</Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default CabinetStatus;