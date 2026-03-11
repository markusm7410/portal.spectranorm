import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Memory as MemoryIcon,
  Thermostat as ThermostatIcon,
  NetworkCheck as NetworkIcon,
  Storage as StorageIcon,
  Speed as SpeedIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Router as RouterIcon,
  Wifi as WifiIcon,
} from '@mui/icons-material';
import { SpectraSocket } from '../services/wsService';

interface SystemStatus {
  online: boolean;
  calibrating: boolean;
  lastMeasurement: Date | null;
  temperature: number;
  warnings: string[];
  firmwareVersion: string;
}

interface SystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  storageUsage: number;
  networkLatency: number;
  firmwareVersion: string;
  hardwareVersion: string;
  uptime: number;
  temperature: {
    sensor: number;
    ambient: number;
    case: number;
  };
  connectivity: {
    ethernet: boolean;
    wifi: boolean;
    usb: boolean;
  };
  services: {
    api: boolean;
    database: boolean;
    websocket: boolean;
    calibration: boolean;
  };
}

interface Props {
  socket: SpectraSocket | null;
  systemStatus: SystemStatus;
}

const SystemMonitor: React.FC<Props> = ({ socket, systemStatus }) => {
  const [metrics, setMetrics] = useState<SystemMetrics>({
    cpuUsage: 0,
    memoryUsage: 0,
    storageUsage: 0,
    networkLatency: 0,
    firmwareVersion: '3.2.1',
    hardwareVersion: 'SV-2024.1',
    uptime: 0,
    temperature: {
      sensor: 22.5,
      ambient: 21.8,
      case: 23.2,
    },
    connectivity: {
      ethernet: true,
      wifi: false,
      usb: true,
    },
    services: {
      api: true,
      database: true,
      websocket: true,
      calibration: false,
    },
  });

  const [logs, setLogs] = useState<Array<{ time: Date; level: string; message: string }>>([]);

  // Listen to system metrics updates
  useEffect(() => {
    if (socket) {
      socket.on('system_metrics', (data: SystemMetrics) => {
        setMetrics(data);
      });

      socket.on('system_log', (log: { time: Date; level: string; message: string }) => {
        setLogs((prev) => [log, ...prev.slice(0, 49)]); // Keep last 50 logs
      });

      socket.on('service_status_change', (data: { service: string; status: boolean }) => {
        setMetrics((prev) => ({
          ...prev,
          services: {
            ...prev.services,
            [data.service]: data.status,
          },
        }));
      });

      // Request initial metrics
      socket.emit('get_system_metrics');

      return () => {
        socket.off('system_metrics');
        socket.off('system_log');
        socket.off('service_status_change');
      };
    }
  }, [socket]);

  // Simulate real-time updates (in production, this would come from the backend)
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) => ({
        ...prev,
        cpuUsage: Math.random() * 100,
        memoryUsage: 40 + Math.random() * 30,
        networkLatency: 5 + Math.random() * 15,
        uptime: prev.uptime + 1,
        temperature: {
          ...prev.temperature,
          sensor: 22 + Math.random() * 2,
          ambient: 21 + Math.random() * 2,
          case: 22.5 + Math.random() * 1.5,
        },
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getUsageColor = (usage: number) => {
    if (usage > 90) return 'error';
    if (usage > 70) return 'warning';
    return 'success';
  };

  const getTemperatureColor = (temp: number) => {
    if (temp > 40) return 'error';
    if (temp > 35) return 'warning';
    return 'success';
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      {/* Header */}
      <Paper
        className="glass-panel"
        sx={{
          p: 3,
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <SpeedIcon sx={{ color: 'var(--accent-blue)', fontSize: 28 }} />
          <Typography variant="h5" sx={{ color: 'white', fontWeight: 600 }}>
            Systeem Monitor
          </Typography>
          <Chip
            label={systemStatus.online ? 'Online' : 'Offline'}
            color={systemStatus.online ? 'success' : 'error'}
            variant="outlined"
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
            Uptime: {formatUptime(metrics.uptime)}
          </Typography>
          <IconButton
            sx={{ color: 'var(--accent-blue)' }}
            onClick={() => socket?.emit('get_system_metrics')}
          >
            <RefreshIcon />
          </IconButton>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Performance Metrics */}
        <Grid item xs={12} lg={6}>
          <Card className="glass-panel">
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: 'white' }}>
                Prestatie Metrics
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                    CPU Gebruik
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white' }}>
                    {metrics.cpuUsage.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.cpuUsage}
                  color={getUsageColor(metrics.cpuUsage) as any}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                    Memory Gebruik
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white' }}>
                    {metrics.memoryUsage.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.memoryUsage}
                  color={getUsageColor(metrics.memoryUsage) as any}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                    Opslag Gebruik
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white' }}>
                    {metrics.storageUsage.toFixed(1)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.storageUsage}
                  color={getUsageColor(metrics.storageUsage) as any}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }}
                />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                    Network Latency
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white' }}>
                    {metrics.networkLatency.toFixed(0)}ms
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min((metrics.networkLatency / 50) * 100, 100)}
                  color={
                    metrics.networkLatency > 30
                      ? 'error'
                      : metrics.networkLatency > 20
                        ? 'warning'
                        : 'success'
                  }
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Temperature Monitoring */}
        <Grid item xs={12} lg={6}>
          <Card className="glass-panel">
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <ThermostatIcon />
                Temperatuur Monitoring
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h4"
                      sx={{
                        color:
                          getTemperatureColor(metrics.temperature.sensor) === 'success'
                            ? 'var(--success)'
                            : getTemperatureColor(metrics.temperature.sensor) === 'warning'
                              ? 'var(--warning)'
                              : 'var(--error)',
                        fontWeight: 600,
                      }}
                    >
                      {metrics.temperature.sensor.toFixed(1)}°
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Sensor
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h4"
                      sx={{
                        color:
                          getTemperatureColor(metrics.temperature.ambient) === 'success'
                            ? 'var(--success)'
                            : getTemperatureColor(metrics.temperature.ambient) === 'warning'
                              ? 'var(--warning)'
                              : 'var(--error)',
                        fontWeight: 600,
                      }}
                    >
                      {metrics.temperature.ambient.toFixed(1)}°
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Omgeving
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h4"
                      sx={{
                        color:
                          getTemperatureColor(metrics.temperature.case) === 'success'
                            ? 'var(--success)'
                            : getTemperatureColor(metrics.temperature.case) === 'warning'
                              ? 'var(--warning)'
                              : 'var(--error)',
                        fontWeight: 600,
                      }}
                    >
                      {metrics.temperature.case.toFixed(1)}°
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Behuizing
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {Math.max(metrics.temperature.sensor, metrics.temperature.case) > 35 && (
                <Alert
                  severity="warning"
                  sx={{
                    mt: 2,
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    color: 'white',
                  }}
                >
                  Hoge temperatuur gedetecteerd!
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Connectivity Status */}
        <Grid item xs={12} lg={4}>
          <Card className="glass-panel">
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <NetworkIcon />
                Connectiviteit
              </Typography>

              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    {metrics.connectivity.ethernet ? (
                      <CheckIcon sx={{ color: 'var(--success)', fontSize: 20 }} />
                    ) : (
                      <ErrorIcon sx={{ color: 'var(--error)', fontSize: 20 }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary="Ethernet"
                    primaryTypographyProps={{
                      variant: 'body2',
                      sx: { color: 'white' },
                    }}
                  />
                  <Chip
                    label={metrics.connectivity.ethernet ? 'Online' : 'Offline'}
                    size="small"
                    color={metrics.connectivity.ethernet ? 'success' : 'error'}
                    variant="outlined"
                  />
                </ListItem>

                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <WifiIcon
                      sx={{
                        color: metrics.connectivity.wifi
                          ? 'var(--success)'
                          : 'var(--text-tertiary)',
                        fontSize: 20,
                      }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary="WiFi"
                    primaryTypographyProps={{
                      variant: 'body2',
                      sx: { color: 'white' },
                    }}
                  />
                  <Chip
                    label={metrics.connectivity.wifi ? 'Verbonden' : 'Niet gebruikt'}
                    size="small"
                    color={metrics.connectivity.wifi ? 'success' : 'default'}
                    variant="outlined"
                  />
                </ListItem>

                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    {metrics.connectivity.usb ? (
                      <CheckIcon sx={{ color: 'var(--success)', fontSize: 20 }} />
                    ) : (
                      <ErrorIcon sx={{ color: 'var(--error)', fontSize: 20 }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary="USB"
                    primaryTypographyProps={{
                      variant: 'body2',
                      sx: { color: 'white' },
                    }}
                  />
                  <Chip
                    label={metrics.connectivity.usb ? 'Verbonden' : 'Losgekoppeld'}
                    size="small"
                    color={metrics.connectivity.usb ? 'success' : 'error'}
                    variant="outlined"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Services Status */}
        <Grid item xs={12} lg={4}>
          <Card className="glass-panel">
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <RouterIcon />
                Services
              </Typography>

              <List dense>
                {Object.entries(metrics.services).map(([service, status]) => (
                  <ListItem key={service} sx={{ px: 0 }}>
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      {status ? (
                        <CheckIcon sx={{ color: 'var(--success)', fontSize: 20 }} />
                      ) : (
                        <ErrorIcon sx={{ color: 'var(--error)', fontSize: 20 }} />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={service.toUpperCase()}
                      primaryTypographyProps={{
                        variant: 'body2',
                        sx: { color: 'white' },
                      }}
                    />
                    <Chip
                      label={status ? 'Actief' : 'Offline'}
                      size="small"
                      color={status ? 'success' : 'error'}
                      variant="outlined"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* System Info */}
        <Grid item xs={12} lg={4}>
          <Card className="glass-panel">
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <MemoryIcon />
                Systeem Info
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                    Firmware Versie
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                    v{metrics.firmwareVersion}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                    Hardware Versie
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                    {metrics.hardwareVersion}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                    Uptime
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                    {formatUptime(metrics.uptime)}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* System Warnings */}
        {systemStatus.warnings.length > 0 && (
          <Grid item xs={12}>
            <Alert
              severity="warning"
              sx={{
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: 'white',
              }}
            >
              <Typography variant="body2" gutterBottom>
                Systeem waarschuwingen:
              </Typography>
              <List dense>
                {systemStatus.warnings.map((warning, index) => (
                  <ListItem key={index} sx={{ py: 0 }}>
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <WarningIcon sx={{ color: 'var(--warning)', fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={warning}
                      primaryTypographyProps={{
                        variant: 'caption',
                        sx: { color: 'white' },
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Alert>
          </Grid>
        )}

        {/* Recent System Logs */}
        <Grid item xs={12}>
          <Card className="glass-panel">
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: 'white' }}>
                Recente Systeem Logs
              </Typography>

              <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                {logs.length > 0 ? (
                  <List dense>
                    {logs.slice(0, 10).map((log, index) => (
                      <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'var(--text-tertiary)',
                              minWidth: 60,
                              fontSize: '0.7rem',
                            }}
                          >
                            {new Date(log.time).toLocaleTimeString('nl-NL')}
                          </Typography>
                          <Chip
                            label={log.level.toUpperCase()}
                            size="small"
                            color={
                              log.level === 'error'
                                ? 'error'
                                : log.level === 'warning'
                                  ? 'warning'
                                  : log.level === 'info'
                                    ? 'info'
                                    : 'default'
                            }
                            variant="outlined"
                            sx={{
                              minWidth: 70,
                              height: 20,
                              fontSize: '0.6rem',
                            }}
                          />
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'var(--text-secondary)',
                              flex: 1,
                              fontSize: '0.75rem',
                            }}
                          >
                            {log.message}
                          </Typography>
                        </Box>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ color: 'var(--text-secondary)', textAlign: 'center', py: 2 }}
                  >
                    Geen recente logs beschikbaar
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SystemMonitor;
