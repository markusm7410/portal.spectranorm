import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Chip,
  Paper,
  Divider,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Slider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Brightness6 as BrightnessIcon,
  Wifi as WifiIcon,
  Security as SecurityIcon,
  Update as UpdateIcon,
  Backup as BackupIcon,
  RestoreFromTrash as RestoreIcon,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  FactoryReset as ResetIcon,
  Schedule as ScheduleIcon,
  Notifications as NotificationIcon,
  Language as LanguageIcon,
  Storage as StorageIcon,
  CloudSync as CloudIcon,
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

interface SystemSettings {
  display: {
    brightness: number;
    autoSleep: boolean;
    sleepTimeout: number;
    language: string;
    theme: 'dark' | 'light';
  };
  measurement: {
    autoSave: boolean;
    defaultQuality: 'professional' | 'standard';
    integrationTime: number;
    averaging: number;
    autoCalibration: boolean;
    calibrationInterval: number;
  };
  network: {
    wifi: {
      enabled: boolean;
      ssid: string;
      autoConnect: boolean;
    };
    ethernet: {
      enabled: boolean;
      dhcp: boolean;
      ipAddress: string;
      subnet: string;
      gateway: string;
    };
  };
  cloud: {
    enabled: boolean;
    syncInterval: number;
    autoUpload: boolean;
    endpoint: string;
  };
  system: {
    autoUpdates: boolean;
    logLevel: 'debug' | 'info' | 'warning' | 'error';
    maxLogFiles: number;
    backupSchedule: string;
  };
}

interface Props {
  socket: SpectraSocket | null;
  systemStatus: SystemStatus;
}

const SettingsPanel: React.FC<Props> = ({ socket, systemStatus }) => {
  const [settings, setSettings] = useState<SystemSettings>({
    display: {
      brightness: 80,
      autoSleep: true,
      sleepTimeout: 300,
      language: 'nl-NL',
      theme: 'dark',
    },
    measurement: {
      autoSave: true,
      defaultQuality: 'professional',
      integrationTime: 100,
      averaging: 5,
      autoCalibration: false,
      calibrationInterval: 168, // hours
    },
    network: {
      wifi: {
        enabled: false,
        ssid: '',
        autoConnect: false,
      },
      ethernet: {
        enabled: true,
        dhcp: true,
        ipAddress: '192.168.1.100',
        subnet: '255.255.255.0',
        gateway: '192.168.1.1',
      },
    },
    cloud: {
      enabled: false,
      syncInterval: 3600,
      autoUpload: false,
      endpoint: '',
    },
    system: {
      autoUpdates: true,
      logLevel: 'info',
      maxLogFiles: 10,
      backupSchedule: 'daily',
    },
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleSettingChange = (category: keyof SystemSettings, field: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleNestedChange = (
    category: keyof SystemSettings,
    subcategory: string,
    field: string,
    value: any
  ) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [subcategory]: {
          ...prev[category][subcategory],
          [field]: value,
        },
      },
    }));
    setHasChanges(true);
  };

  const saveSettings = async () => {
    if (socket) {
      socket.emit('save_settings', settings);
      setHasChanges(false);
    }
  };

  const resetSettings = () => {
    // Reset to defaults
    setSettings({
      display: {
        brightness: 80,
        autoSleep: true,
        sleepTimeout: 300,
        language: 'nl-NL',
        theme: 'dark',
      },
      measurement: {
        autoSave: true,
        defaultQuality: 'professional',
        integrationTime: 100,
        averaging: 5,
        autoCalibration: false,
        calibrationInterval: 168,
      },
      network: {
        wifi: {
          enabled: false,
          ssid: '',
          autoConnect: false,
        },
        ethernet: {
          enabled: true,
          dhcp: true,
          ipAddress: '192.168.1.100',
          subnet: '255.255.255.0',
          gateway: '192.168.1.1',
        },
      },
      cloud: {
        enabled: false,
        syncInterval: 3600,
        autoUpload: false,
        endpoint: '',
      },
      system: {
        autoUpdates: true,
        logLevel: 'info',
        maxLogFiles: 10,
        backupSchedule: 'daily',
      },
    });
    setHasChanges(false);
  };

  const languages = [
    { code: 'nl-NL', name: 'Nederlands' },
    { code: 'en-US', name: 'English' },
    { code: 'de-DE', name: 'Deutsch' },
    { code: 'fr-FR', name: 'Français' },
  ];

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
          <SettingsIcon sx={{ color: 'var(--accent-blue)', fontSize: 28 }} />
          <Typography variant="h5" sx={{ color: 'white', fontWeight: 600 }}>
            Instellingen
          </Typography>
          {hasChanges && (
            <Chip
              label="Wijzigingen niet opgeslagen"
              color="warning"
              variant="outlined"
              size="small"
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<ResetIcon />}
            onClick={() => setShowResetDialog(true)}
            sx={{ minHeight: 48, color: 'white', borderColor: 'var(--border-light)' }}
          >
            Reset
          </Button>

          <Button
            variant="contained"
            size="large"
            startIcon={<SaveIcon />}
            onClick={saveSettings}
            disabled={!hasChanges}
            sx={{
              minWidth: 140,
              minHeight: 48,
              backgroundColor: 'var(--accent-blue)',
              '&:hover': { backgroundColor: 'var(--accent-blue-dark)' },
            }}
          >
            Opslaan
          </Button>
        </Box>
      </Paper>

      {hasChanges && (
        <Alert
          severity="info"
          sx={{
            mb: 2,
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            color: 'white',
          }}
        >
          Er zijn niet-opgeslagen wijzigingen. Klik 'Opslaan' om de instellingen bij te werken.
        </Alert>
      )}

      {/* Settings Sections */}
      <Grid container spacing={3}>
        {/* Display Settings */}
        <Grid item xs={12}>
          <Accordion
            className="glass-panel"
            defaultExpanded
            sx={{
              backgroundColor: 'transparent',
              boxShadow: 'none',
              border: 'none',
              '&:before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px 12px 0 0',
                border: '1px solid var(--border-light)',
                borderBottom: 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <BrightnessIcon sx={{ color: 'var(--accent-blue)' }} />
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Display Instellingen
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails
              sx={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-light)',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
                    Helderheid: {settings.display.brightness}%
                  </Typography>
                  <Slider
                    value={settings.display.brightness}
                    onChange={(_, value) => handleSettingChange('display', 'brightness', value)}
                    min={10}
                    max={100}
                    sx={{
                      color: 'var(--accent-blue)',
                      '& .MuiSlider-thumb': { backgroundColor: 'var(--accent-blue)' },
                      '& .MuiSlider-track': { backgroundColor: 'var(--accent-blue)' },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>Taal</InputLabel>
                    <Select
                      value={settings.display.language}
                      onChange={(e) => handleSettingChange('display', 'language', e.target.value)}
                      label="Taal"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      {languages.map((lang) => (
                        <MenuItem key={lang.code} value={lang.code}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LanguageIcon fontSize="small" />
                            {lang.name}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.display.autoSleep}
                        onChange={(e) =>
                          handleSettingChange('display', 'autoSleep', e.target.checked)
                        }
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Automatische slaapstand"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                {settings.display.autoSleep && (
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Slaap timeout (seconden)"
                      type="number"
                      value={settings.display.sleepTimeout}
                      onChange={(e) =>
                        handleSettingChange('display', 'sleepTimeout', parseInt(e.target.value))
                      }
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          color: 'white',
                          '& fieldset': { borderColor: 'var(--border-light)' },
                          '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                        },
                        '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                      }}
                    />
                  </Grid>
                )}
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* Measurement Settings */}
        <Grid item xs={12}>
          <Accordion className="glass-panel">
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px 12px 0 0',
                border: '1px solid var(--border-light)',
                borderBottom: 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <SettingsIcon sx={{ color: 'var(--accent-blue)' }} />
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Meting Instellingen
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails
              sx={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-light)',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>
                      Standaard Kwaliteit
                    </InputLabel>
                    <Select
                      value={settings.measurement.defaultQuality}
                      onChange={(e) =>
                        handleSettingChange('measurement', 'defaultQuality', e.target.value)
                      }
                      label="Standaard Kwaliteit"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      <MenuItem value="professional">Professioneel</MenuItem>
                      <MenuItem value="standard">Standaard</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Integratie tijd (ms)"
                    type="number"
                    value={settings.measurement.integrationTime}
                    onChange={(e) =>
                      handleSettingChange(
                        'measurement',
                        'integrationTime',
                        parseInt(e.target.value)
                      )
                    }
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { borderColor: 'var(--border-light)' },
                        '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Aantal metingen (averaging)"
                    type="number"
                    value={settings.measurement.averaging}
                    onChange={(e) =>
                      handleSettingChange('measurement', 'averaging', parseInt(e.target.value))
                    }
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { borderColor: 'var(--border-light)' },
                        '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Kalibratie interval (uren)"
                    type="number"
                    value={settings.measurement.calibrationInterval}
                    onChange={(e) =>
                      handleSettingChange(
                        'measurement',
                        'calibrationInterval',
                        parseInt(e.target.value)
                      )
                    }
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { borderColor: 'var(--border-light)' },
                        '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.measurement.autoSave}
                        onChange={(e) =>
                          handleSettingChange('measurement', 'autoSave', e.target.checked)
                        }
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Automatisch opslaan"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.measurement.autoCalibration}
                        onChange={(e) =>
                          handleSettingChange('measurement', 'autoCalibration', e.target.checked)
                        }
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Automatische kalibratie"
                    sx={{ color: 'white' }}
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* Network Settings */}
        <Grid item xs={12}>
          <Accordion className="glass-panel">
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px 12px 0 0',
                border: '1px solid var(--border-light)',
                borderBottom: 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <WifiIcon sx={{ color: 'var(--accent-blue)' }} />
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Netwerk Instellingen
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails
              sx={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-light)',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ color: 'var(--accent-blue)', mb: 2 }}>
                    Ethernet
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.network.ethernet.enabled}
                        onChange={(e) =>
                          handleNestedChange('network', 'ethernet', 'enabled', e.target.checked)
                        }
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Ethernet ingeschakeld"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.network.ethernet.dhcp}
                        onChange={(e) =>
                          handleNestedChange('network', 'ethernet', 'dhcp', e.target.checked)
                        }
                        disabled={!settings.network.ethernet.enabled}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="DHCP"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                {!settings.network.ethernet.dhcp && settings.network.ethernet.enabled && (
                  <>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="IP Adres"
                        value={settings.network.ethernet.ipAddress}
                        onChange={(e) =>
                          handleNestedChange('network', 'ethernet', 'ipAddress', e.target.value)
                        }
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: 'white',
                            '& fieldset': { borderColor: 'var(--border-light)' },
                            '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                          },
                          '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Subnet Mask"
                        value={settings.network.ethernet.subnet}
                        onChange={(e) =>
                          handleNestedChange('network', 'ethernet', 'subnet', e.target.value)
                        }
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: 'white',
                            '& fieldset': { borderColor: 'var(--border-light)' },
                            '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                          },
                          '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Gateway"
                        value={settings.network.ethernet.gateway}
                        onChange={(e) =>
                          handleNestedChange('network', 'ethernet', 'gateway', e.target.value)
                        }
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: 'white',
                            '& fieldset': { borderColor: 'var(--border-light)' },
                            '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                          },
                          '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                        }}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* Cloud Settings */}
        <Grid item xs={12}>
          <Accordion className="glass-panel">
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px 12px 0 0',
                border: '1px solid var(--border-light)',
                borderBottom: 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <CloudIcon sx={{ color: 'var(--accent-blue)' }} />
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Cloud Sync
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails
              sx={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-light)',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.cloud.enabled}
                        onChange={(e) => handleSettingChange('cloud', 'enabled', e.target.checked)}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Cloud sync ingeschakeld"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.cloud.autoUpload}
                        onChange={(e) =>
                          handleSettingChange('cloud', 'autoUpload', e.target.checked)
                        }
                        disabled={!settings.cloud.enabled}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Automatische upload"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                {settings.cloud.enabled && (
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Sync interval (seconden)"
                        type="number"
                        value={settings.cloud.syncInterval}
                        onChange={(e) =>
                          handleSettingChange('cloud', 'syncInterval', parseInt(e.target.value))
                        }
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: 'white',
                            '& fieldset': { borderColor: 'var(--border-light)' },
                            '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                          },
                          '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Cloud endpoint"
                        value={settings.cloud.endpoint}
                        onChange={(e) => handleSettingChange('cloud', 'endpoint', e.target.value)}
                        placeholder="https://api.spectranorm.com"
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: 'white',
                            '& fieldset': { borderColor: 'var(--border-light)' },
                            '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                          },
                          '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                        }}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* System Settings */}
        <Grid item xs={12}>
          <Accordion className="glass-panel">
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px 12px 0 0',
                border: '1px solid var(--border-light)',
                borderBottom: 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <SecurityIcon sx={{ color: 'var(--accent-blue)' }} />
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Systeem Instellingen
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails
              sx={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-light)',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.system.autoUpdates}
                        onChange={(e) =>
                          handleSettingChange('system', 'autoUpdates', e.target.checked)
                        }
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-blue)' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'var(--accent-blue)',
                          },
                        }}
                      />
                    }
                    label="Automatische updates"
                    sx={{ color: 'white' }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>Log Level</InputLabel>
                    <Select
                      value={settings.system.logLevel}
                      onChange={(e) => handleSettingChange('system', 'logLevel', e.target.value)}
                      label="Log Level"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      <MenuItem value="debug">Debug</MenuItem>
                      <MenuItem value="info">Info</MenuItem>
                      <MenuItem value="warning">Warning</MenuItem>
                      <MenuItem value="error">Error</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Max log bestanden"
                    type="number"
                    value={settings.system.maxLogFiles}
                    onChange={(e) =>
                      handleSettingChange('system', 'maxLogFiles', parseInt(e.target.value))
                    }
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { borderColor: 'var(--border-light)' },
                        '&:hover fieldset': { borderColor: 'var(--accent-blue)' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-secondary)' },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>Backup Schema</InputLabel>
                    <Select
                      value={settings.system.backupSchedule}
                      onChange={(e) =>
                        handleSettingChange('system', 'backupSchedule', e.target.value)
                      }
                      label="Backup Schema"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      <MenuItem value="hourly">Elk uur</MenuItem>
                      <MenuItem value="daily">Dagelijks</MenuItem>
                      <MenuItem value="weekly">Wekelijks</MenuItem>
                      <MenuItem value="monthly">Maandelijks</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsPanel;
