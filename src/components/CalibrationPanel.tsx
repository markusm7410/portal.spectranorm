import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import {
  Palette as PaletteIcon,
  Check as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Schedule as ScheduleIcon,
  PlayArrow as StartIcon,
  Stop as StopIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  Science as ScienceIcon,
  Verified as VerifiedIcon,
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

interface CalibrationStatus {
  active: boolean;
  step: number;
  totalSteps: number;
  currentOperation: string;
  progress: number;
  errors: string[];
  lastCalibration: Date | null;
  nextCalibration: Date | null;
  calibrationLevel: 'Level1' | 'Level2';
  burnHours: number;
  certificateValid: boolean;
}

interface Props {
  socket: SpectraSocket | null;
  systemStatus: SystemStatus;
}

const calibrationSteps = [
  'Temperatuur stabilisatie',
  'Referentie lichtbron check',
  'Spectrale responsie kalibratie',
  'Colorimetrische kalibratie',
  'Lineaire response check',
  'Validatie en certificaat',
];

const CalibrationPanel: React.FC<Props> = ({ socket, systemStatus }) => {
  const [calibrationStatus, setCalibrationStatus] = useState<CalibrationStatus>({
    active: false,
    step: 0,
    totalSteps: 6,
    currentOperation: '',
    progress: 0,
    errors: [],
    lastCalibration: null,
    nextCalibration: null,
    calibrationLevel: 'Level1',
    burnHours: 0,
    certificateValid: false,
  });

  const [showCalibrationDialog, setShowCalibrationDialog] = useState(false);
  const [selectedCalibrationType, setSelectedCalibrationType] = useState<'Level1' | 'Level2'>(
    'Level1'
  );
  const [calibrationHistory, setCalibrationHistory] = useState<any[]>([]);

  // Listen to calibration events
  useEffect(() => {
    if (socket) {
      socket.on('calibration_status_update', (status: CalibrationStatus) => {
        setCalibrationStatus(status);
      });

      socket.on(
        'calibration_progress',
        (data: { step: number; operation: string; progress: number }) => {
          setCalibrationStatus((prev) => ({
            ...prev,
            step: data.step,
            currentOperation: data.operation,
            progress: data.progress,
          }));
        }
      );

      socket.on('calibration_completed', (result: any) => {
        setCalibrationStatus((prev) => ({
          ...prev,
          active: false,
          lastCalibration: new Date(),
          certificateValid: result.success,
        }));

        if (result.success) {
          setCalibrationHistory((prev) => [result, ...prev.slice(0, 9)]);
        }
      });

      socket.on('calibration_error', (error: string) => {
        setCalibrationStatus((prev) => ({
          ...prev,
          active: false,
          errors: [...prev.errors, error],
        }));
      });

      // Request initial calibration status
      socket.emit('get_calibration_status');

      return () => {
        socket.off('calibration_status_update');
        socket.off('calibration_progress');
        socket.off('calibration_completed');
        socket.off('calibration_error');
      };
    }
  }, [socket]);

  const startCalibration = (level: 'Level1' | 'Level2') => {
    if (socket && !calibrationStatus.active) {
      socket.emit('start_calibration', { level, force: true });
      setShowCalibrationDialog(false);
      setCalibrationStatus((prev) => ({
        ...prev,
        active: true,
        calibrationLevel: level,
        step: 0,
        progress: 0,
        errors: [],
      }));
    }
  };

  const stopCalibration = () => {
    if (socket && calibrationStatus.active) {
      socket.emit('stop_calibration');
      setCalibrationStatus((prev) => ({
        ...prev,
        active: false,
      }));
    }
  };

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < calibrationStatus.step) return 'completed';
    if (stepIndex === calibrationStatus.step && calibrationStatus.active) return 'active';
    return 'pending';
  };

  const getCalibrationStatusColor = () => {
    if (calibrationStatus.certificateValid) return 'success';
    if (calibrationStatus.errors.length > 0) return 'error';
    if (calibrationStatus.active) return 'warning';
    return 'default';
  };

  const getNextCalibrationStatus = () => {
    const now = new Date();
    const nextCalib = calibrationStatus.nextCalibration;

    if (!nextCalib) return { message: 'Geen kalibratie gepland', urgent: false };

    const diffMs = nextCalib.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { message: 'Kalibratie achterstallig!', urgent: true };
    if (diffDays < 7) return { message: `Over ${diffDays} dagen`, urgent: true };
    if (diffDays < 30) return { message: `Over ${diffDays} dagen`, urgent: false };

    return { message: `Over ${Math.ceil(diffDays / 30)} maanden`, urgent: false };
  };

  const nextCalibStatus = getNextCalibrationStatus();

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
          <PaletteIcon sx={{ color: 'var(--accent-blue)', fontSize: 28 }} />
          <Typography variant="h5" sx={{ color: 'white', fontWeight: 600 }}>
            Kalibratie Systeem
          </Typography>
          <Chip
            label={calibrationStatus.active ? 'Actief' : 'Klaar'}
            color={getCalibrationStatusColor() as any}
            variant="outlined"
            icon={
              calibrationStatus.active ? <CircularProgress size={16} color="inherit" /> : undefined
            }
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {!calibrationStatus.active ? (
            <Button
              variant="contained"
              size="large"
              startIcon={<StartIcon />}
              onClick={() => setShowCalibrationDialog(true)}
              disabled={!systemStatus.online}
              sx={{
                minWidth: 160,
                minHeight: 48,
                backgroundColor: 'var(--accent-blue)',
                '&:hover': { backgroundColor: 'var(--accent-blue-dark)' },
              }}
            >
              Start Kalibratie
            </Button>
          ) : (
            <Button
              variant="contained"
              size="large"
              startIcon={<StopIcon />}
              onClick={stopCalibration}
              color="error"
              sx={{ minWidth: 160, minHeight: 48 }}
            >
              Stop Kalibratie
            </Button>
          )}

          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            sx={{ minHeight: 48, color: 'white', borderColor: 'var(--border-light)' }}
          >
            Geschiedenis
          </Button>
        </Box>
      </Paper>

      {/* Calibration Progress */}
      {calibrationStatus.active && (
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
              {calibrationStatus.currentOperation || 'Kalibratie actief...'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <LinearProgress
                variant="determinate"
                value={calibrationStatus.progress}
                color="info"
                sx={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                }}
              />
              <Typography variant="caption" sx={{ color: 'white', minWidth: 40 }}>
                {Math.round(calibrationStatus.progress)}%
              </Typography>
            </Box>
          </Box>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Calibration Steps */}
        <Grid item xs={12} lg={8}>
          <Card className="glass-panel" sx={{ height: 'fit-content' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: 'white', mb: 3 }}>
                Kalibratie Proces
              </Typography>

              <Stepper
                activeStep={calibrationStatus.step}
                orientation="vertical"
                sx={{
                  '& .MuiStepLabel-root': {
                    color: 'white',
                  },
                  '& .MuiStep-root': {
                    '& .MuiStepIcon-root': {
                      color: 'var(--border-light)',
                      '&.Mui-active': {
                        color: 'var(--accent-blue)',
                      },
                      '&.Mui-completed': {
                        color: 'var(--success)',
                      },
                    },
                  },
                }}
              >
                {calibrationSteps.map((step, index) => (
                  <Step key={step}>
                    <StepLabel>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            color:
                              getStepStatus(index) === 'completed'
                                ? 'var(--success)'
                                : getStepStatus(index) === 'active'
                                  ? 'var(--accent-blue)'
                                  : 'var(--text-secondary)',
                          }}
                        >
                          {step}
                        </Typography>

                        {getStepStatus(index) === 'completed' && (
                          <CheckIcon sx={{ color: 'var(--success)', fontSize: 18 }} />
                        )}

                        {getStepStatus(index) === 'active' && calibrationStatus.active && (
                          <CircularProgress size={16} sx={{ color: 'var(--accent-blue)' }} />
                        )}
                      </Box>

                      {getStepStatus(index) === 'active' && calibrationStatus.currentOperation && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'var(--text-tertiary)',
                            display: 'block',
                            mt: 0.5,
                          }}
                        >
                          {calibrationStatus.currentOperation}
                        </Typography>
                      )}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </CardContent>
          </Card>
        </Grid>

        {/* Status Cards */}
        <Grid item xs={12} lg={4}>
          <Grid container spacing={2}>
            {/* Last Calibration */}
            <Grid item xs={12}>
              <Card className="glass-panel">
                <CardContent>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <ScheduleIcon fontSize="small" />
                    Laatste Kalibratie
                  </Typography>

                  {calibrationStatus.lastCalibration ? (
                    <Box>
                      <Typography variant="h6" sx={{ color: 'var(--success)', fontWeight: 600 }}>
                        {calibrationStatus.lastCalibration.toLocaleDateString('nl-NL')}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                        {calibrationStatus.lastCalibration.toLocaleTimeString('nl-NL')}
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        <Chip
                          label={calibrationStatus.calibrationLevel}
                          size="small"
                          color="info"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                      Geen kalibratie uitgevoerd
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Next Calibration */}
            <Grid item xs={12}>
              <Card className="glass-panel">
                <CardContent>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <RefreshIcon fontSize="small" />
                    Volgende Kalibratie
                  </Typography>

                  <Typography
                    variant="h6"
                    sx={{
                      color: nextCalibStatus.urgent ? 'var(--warning)' : 'var(--text-primary)',
                      fontWeight: 600,
                    }}
                  >
                    {nextCalibStatus.message}
                  </Typography>

                  {nextCalibStatus.urgent && (
                    <Chip
                      label="Urgent"
                      size="small"
                      color="warning"
                      variant="filled"
                      sx={{ mt: 1 }}
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Burn Hours */}
            <Grid item xs={12}>
              <Card className="glass-panel">
                <CardContent>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <ScienceIcon fontSize="small" />
                    Branduren
                  </Typography>

                  <Typography variant="h5" sx={{ color: 'var(--accent-blue)', fontWeight: 600 }}>
                    {calibrationStatus.burnHours.toFixed(1)}h
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                    Totale operatietijd
                  </Typography>

                  <LinearProgress
                    variant="determinate"
                    value={Math.min((calibrationStatus.burnHours / 8760) * 100, 100)} // Yearly hours
                    sx={{
                      mt: 1,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: 'var(--accent-blue)',
                      },
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Certificate Status */}
            <Grid item xs={12}>
              <Card className="glass-panel">
                <CardContent>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <VerifiedIcon fontSize="small" />
                    Certificaat
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {calibrationStatus.certificateValid ? (
                      <>
                        <CheckIcon sx={{ color: 'var(--success)' }} />
                        <Typography variant="body2" sx={{ color: 'var(--success)' }}>
                          Geldig
                        </Typography>
                      </>
                    ) : (
                      <>
                        <WarningIcon sx={{ color: 'var(--warning)' }} />
                        <Typography variant="body2" sx={{ color: 'var(--warning)' }}>
                          Niet geldig
                        </Typography>
                      </>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Errors and Warnings */}
        {calibrationStatus.errors.length > 0 && (
          <Grid item xs={12}>
            <Alert
              severity="error"
              sx={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'white',
              }}
            >
              <Typography variant="body2" gutterBottom>
                Kalibratie fouten:
              </Typography>
              <List dense>
                {calibrationStatus.errors.map((error, index) => (
                  <ListItem key={index} sx={{ py: 0 }}>
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <ErrorIcon sx={{ color: 'var(--error)', fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={error}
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
      </Grid>

      {/* Calibration Type Selection Dialog */}
      <Dialog
        open={showCalibrationDialog}
        onClose={() => setShowCalibrationDialog(false)}
        PaperProps={{
          sx: {
            backgroundColor: 'var(--primary-light)',
            border: '1px solid var(--border-light)',
            color: 'white',
          },
        }}
      >
        <DialogTitle sx={{ color: 'white' }}>Kalibratie Type Selecteren</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 2 }}>
            Selecteer het gewenste kalibratie niveau:
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Card
              className={`glass-panel-light ${selectedCalibrationType === 'Level1' ? 'selected' : ''}`}
              sx={{
                cursor: 'pointer',
                border:
                  selectedCalibrationType === 'Level1'
                    ? '2px solid var(--accent-blue)'
                    : '1px solid var(--border-light)',
                '&:hover': { borderColor: 'var(--accent-blue)' },
              }}
              onClick={() => setSelectedCalibrationType('Level1')}
            >
              <CardContent>
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Level 1 Kalibratie
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 1 }}>
                  Standaard kalibratie voor dagelijks gebruik
                </Typography>
                <Typography variant="caption" sx={{ color: 'var(--text-tertiary)' }}>
                  Duur: ~15 minuten | Geldig: 6 maanden
                </Typography>
              </CardContent>
            </Card>

            <Card
              className={`glass-panel-light ${selectedCalibrationType === 'Level2' ? 'selected' : ''}`}
              sx={{
                cursor: 'pointer',
                border:
                  selectedCalibrationType === 'Level2'
                    ? '2px solid var(--accent-blue)'
                    : '1px solid var(--border-light)',
                '&:hover': { borderColor: 'var(--accent-blue)' },
              }}
              onClick={() => setSelectedCalibrationType('Level2')}
            >
              <CardContent>
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Level 2 Kalibratie
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 1 }}>
                  Volledige herkalibratie voor kritische toepassingen
                </Typography>
                <Typography variant="caption" sx={{ color: 'var(--text-tertiary)' }}>
                  Duur: ~45 minuten | Geldig: 3 maanden
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setShowCalibrationDialog(false)}
            sx={{ color: 'var(--text-secondary)' }}
          >
            Annuleren
          </Button>
          <Button
            onClick={() => startCalibration(selectedCalibrationType)}
            variant="contained"
            startIcon={<StartIcon />}
            sx={{ backgroundColor: 'var(--accent-blue)' }}
          >
            Start Kalibratie
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CalibrationPanel;
