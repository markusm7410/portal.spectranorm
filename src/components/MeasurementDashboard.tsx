import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  LinearProgress,
  Paper,
  IconButton,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Stop as StopIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  CloudUpload as UploadIcon,
  TrendingUp as TrendingIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  Area,
  AreaChart,
} from 'recharts';
import { SpectraSocket } from '../services/wsService';

interface MeasurementData {
  spectrum: number[];
  wavelengths: number[];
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

interface SystemStatus {
  online: boolean;
  calibrating: boolean;
  lastMeasurement: Date | null;
  temperature: number;
  warnings: string[];
  firmwareVersion: string;
}

interface Props {
  socket: SpectraSocket | null;
  latestMeasurement: MeasurementData | null;
  systemStatus: SystemStatus;
}

const MeasurementDashboard: React.FC<Props> = ({ socket, latestMeasurement, systemStatus }) => {
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [measurementHistory, setMeasurementHistory] = useState<MeasurementData[]>([]);
  const [currentMeasurement, setCurrentMeasurement] = useState<MeasurementData | null>(null);

  // Update current measurement when new data arrives
  useEffect(() => {
    if (latestMeasurement) {
      setCurrentMeasurement(latestMeasurement);
      setMeasurementHistory((prev) => [latestMeasurement, ...prev.slice(0, 9)]); // Keep last 10
    }
  }, [latestMeasurement]);

  // Listen to measurement events
  useEffect(() => {
    if (socket) {
      socket.on('measurement_started', () => {
        setIsMeasuring(true);
      });

      socket.on('measurement_completed', (data: MeasurementData) => {
        setIsMeasuring(false);
        setCurrentMeasurement(data);
      });

      socket.on('measurement_error', (error: string) => {
        setIsMeasuring(false);
        console.error('Measurement error:', error);
      });

      return () => {
        socket.off('measurement_started');
        socket.off('measurement_completed');
        socket.off('measurement_error');
      };
    }
  }, [socket]);

  const startMeasurement = async () => {
    if (socket && !isMeasuring) {
      setIsMeasuring(true);
      socket.emit('start_measurement', { quality: 'professional' });
    }
  };

  const stopMeasurement = () => {
    if (socket) {
      socket.emit('stop_measurement');
      setIsMeasuring(false);
    }
  };

  const saveMeasurement = async () => {
    if (socket && currentMeasurement) {
      socket.emit('save_measurement', currentMeasurement);
    }
  };

  // Prepare spectral chart data
  const spectralData =
    currentMeasurement?.spectrum?.map((intensity, index) => ({
      wavelength: currentMeasurement.wavelengths[index] || 380 + index * 2,
      intensity,
    })) || [];

  // Color temperature to color conversion for visualization
  const getColorFromCCT = (cct: number) => {
    if (cct < 3000) return '#ff9500'; // Warm orange
    if (cct < 4000) return '#ffb366'; // Warm white
    if (cct < 5500) return '#ffffff'; // Neutral white
    if (cct < 7000) return '#b3d9ff'; // Cool white
    return '#8cc8ff'; // Very cool blue
  };

  const getCRIQuality = (cri: number) => {
    if (cri >= 95) return { label: 'Referentie', color: 'success' };
    if (cri >= 90) return { label: 'Excellent', color: 'success' };
    if (cri >= 80) return { label: 'Good', color: 'info' };
    if (cri >= 70) return { label: 'Fair', color: 'warning' };
    return { label: 'Poor', color: 'error' };
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      {/* Measurement Controls */}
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
            Spectrale Metingen
          </Typography>
          <Chip
            label={systemStatus.online ? 'Gereed' : 'Offline'}
            color={systemStatus.online ? 'success' : 'error'}
            variant="outlined"
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {!isMeasuring ? (
            <Button
              variant="contained"
              size="large"
              startIcon={<StartIcon />}
              onClick={startMeasurement}
              disabled={!systemStatus.online || systemStatus.calibrating}
              sx={{
                minWidth: 140,
                minHeight: 48,
                backgroundColor: 'var(--accent-blue)',
                '&:hover': { backgroundColor: 'var(--accent-blue-dark)' },
              }}
            >
              Start Meting
            </Button>
          ) : (
            <Button
              variant="contained"
              size="large"
              startIcon={<StopIcon />}
              onClick={stopMeasurement}
              color="error"
              sx={{ minWidth: 140, minHeight: 48 }}
            >
              Stop Meting
            </Button>
          )}

          {currentMeasurement && (
            <>
              <Button
                variant="outlined"
                startIcon={<SaveIcon />}
                onClick={saveMeasurement}
                sx={{ minHeight: 48, color: 'white', borderColor: 'var(--border-light)' }}
              >
                Opslaan
              </Button>
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                sx={{ minHeight: 48, color: 'white', borderColor: 'var(--border-light)' }}
              >
                Upload
              </Button>
            </>
          )}

          <IconButton
            sx={{
              color: 'white',
              border: '1px solid var(--border-light)',
              minHeight: 48,
              minWidth: 48,
            }}
          >
            <RefreshIcon />
          </IconButton>
        </Box>
      </Paper>

      {/* Measurement Progress */}
      {isMeasuring && (
        <Alert
          severity="info"
          sx={{
            mb: 2,
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            color: 'white',
          }}
        >
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Professionele meting in uitvoering...
            </Typography>
            <LinearProgress
              color="info"
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              }}
            />
          </Box>
        </Alert>
      )}

      {/* Main Measurement Display */}
      <Grid container spacing={3}>
        {/* Spectral Chart */}
        <Grid item xs={12} lg={8}>
          <Card className="glass-panel" sx={{ height: 380 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" gutterBottom sx={{ color: 'white', mb: 2 }}>
                Spectrale Verdeling
              </Typography>

              {spectralData.length > 0 ? (
                <Box sx={{ flex: 1, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={spectralData}>
                      <defs>
                        <linearGradient id="spectrumGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity={0.8} />
                          <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="wavelength"
                        tick={{ fill: 'white', fontSize: 12 }}
                        axisLine={{ stroke: 'var(--border-light)' }}
                        label={{
                          value: 'Golflengte (nm)',
                          position: 'insideBottom',
                          offset: -10,
                          style: { textAnchor: 'middle', fill: 'white' },
                        }}
                      />
                      <YAxis
                        tick={{ fill: 'white', fontSize: 12 }}
                        axisLine={{ stroke: 'var(--border-light)' }}
                        label={{
                          value: 'Intensiteit',
                          angle: -90,
                          position: 'insideLeft',
                          style: { textAnchor: 'middle', fill: 'white' },
                        }}
                      />
                      <ChartTooltip
                        contentStyle={{
                          backgroundColor: 'var(--primary-light)',
                          border: '1px solid var(--border-light)',
                          borderRadius: '8px',
                          color: 'white',
                        }}
                        formatter={(value: any, name: string) => [
                          `${Number(value).toFixed(2)}`,
                          'Intensiteit',
                        ]}
                        labelFormatter={(label: any) => `${label} nm`}
                      />
                      <Area
                        type="monotone"
                        dataKey="intensity"
                        stroke="var(--accent-blue)"
                        fill="url(#spectrumGradient)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Typography variant="body1">Geen spectrale data beschikbaar</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Measurement Values */}
        <Grid item xs={12} lg={4}>
          <Grid container spacing={2}>
            {/* Colorimetry Card */}
            <Grid item xs={12}>
              <Card className="glass-panel">
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ color: 'white', mb: 2 }}>
                    Colorimetrie
                  </Typography>

                  {currentMeasurement ? (
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography
                            variant="h4"
                            sx={{
                              color: getColorFromCCT(currentMeasurement.colorimetry.cct),
                              fontWeight: 700,
                              textShadow: '0 0 10px rgba(255,255,255,0.3)',
                            }}
                          >
                            {Math.round(currentMeasurement.colorimetry.cct)}K
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                            Kleurtemperatuur
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography
                            variant="h4"
                            sx={{
                              color:
                                getCRIQuality(currentMeasurement.colorimetry.cri).color ===
                                'success'
                                  ? 'var(--success)'
                                  : 'var(--warning)',
                              fontWeight: 700,
                            }}
                          >
                            {currentMeasurement.colorimetry.cri.toFixed(1)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                            CRI Ra
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h5" sx={{ color: 'white', fontWeight: 600 }}>
                            {Math.round(currentMeasurement.colorimetry.lux)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                            Verlichtingssterkte (lux)
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Chip
                            label={getCRIQuality(currentMeasurement.colorimetry.cri).label}
                            color={getCRIQuality(currentMeasurement.colorimetry.cri).color as any}
                            variant="outlined"
                            size="small"
                          />
                        </Box>
                      </Grid>

                      {/* CIE Coordinates */}
                      <Grid item xs={12}>
                        <Box
                          sx={{
                            mt: 1,
                            p: 1,
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            borderRadius: 1,
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ color: 'var(--text-secondary)', display: 'block', mb: 0.5 }}
                          >
                            CIE Coördinaten:
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" sx={{ color: 'white' }}>
                              x: {currentMeasurement.colorimetry.x.toFixed(4)}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'white' }}>
                              y: {currentMeasurement.colorimetry.y.toFixed(4)}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'white' }}>
                              z: {currentMeasurement.colorimetry.z.toFixed(4)}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography
                      variant="body2"
                      sx={{ color: 'var(--text-secondary)', textAlign: 'center', py: 4 }}
                    >
                      Geen metingen beschikbaar
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Quality Badge */}
            <Grid item xs={12}>
              <Card className="glass-panel">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom sx={{ color: 'white' }}>
                    Metkwaliteit
                  </Typography>

                  {currentMeasurement ? (
                    <Chip
                      label={getCRIQuality(currentMeasurement.colorimetry.cri).label.toUpperCase()}
                      color="success"
                      variant="filled"
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        px: 2,
                        py: 1,
                        background: 'linear-gradient(45deg, var(--success), #047857)',
                        color: 'white',
                      }}
                    />
                  ) : (
                    <Chip
                      label="Geen data"
                      variant="outlined"
                      sx={{ color: 'var(--text-secondary)' }}
                    />
                  )}

                  {currentMeasurement && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'var(--text-secondary)',
                        display: 'block',
                        mt: 1,
                      }}
                    >
                      Gemeten: {new Date(currentMeasurement.timestamp).toLocaleString('nl-NL')}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Recent Measurements History */}
        <Grid item xs={12}>
          <Card className="glass-panel">
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 2,
                }}
              >
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Recente Metingen
                </Typography>
                <IconButton size="small" sx={{ color: 'var(--accent-blue)' }}>
                  <TrendingIcon />
                </IconButton>
              </Box>

              {measurementHistory.length > 0 ? (
                <Box sx={{ overflowX: 'auto' }}>
                  <Box sx={{ display: 'flex', gap: 2, minWidth: 'max-content', pb: 1 }}>
                    {measurementHistory.slice(0, 8).map((measurement, index) => (
                      <Box
                        key={index}
                        sx={{
                          minWidth: 140,
                          p: 2,
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          borderRadius: 2,
                          border: '1px solid var(--border-light)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            backgroundColor: 'rgba(255,255,255,0.1)',
                            transform: 'translateY(-2px)',
                          },
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{ color: 'var(--text-secondary)', display: 'block' }}
                        >
                          {new Date(measurement.timestamp).toLocaleTimeString('nl-NL')}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                          {Math.round(measurement.colorimetry.cct)}K
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color:
                              getCRIQuality(measurement.colorimetry.cri).color === 'success'
                                ? 'var(--success)'
                                : 'var(--warning)',
                          }}
                        >
                          CRI {measurement.colorimetry.cri.toFixed(1)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              ) : (
                <Typography
                  variant="body2"
                  sx={{ color: 'var(--text-secondary)', textAlign: 'center', py: 2 }}
                >
                  Geen metingsgeschiedenis beschikbaar
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MeasurementDashboard;
