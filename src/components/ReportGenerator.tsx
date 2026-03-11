import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  LinearProgress,
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  PictureAsPdf as PdfIcon,
  Download as DownloadIcon,
  Email as EmailIcon,
  Print as PrintIcon,
  Visibility as PreviewIcon,
  CloudUpload as UploadIcon,
  Description as DescriptionIcon,
  InsertChart as ChartIcon,
  TableChart as TableIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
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

interface Props {
  socket: SpectraSocket | null;
  latestMeasurement: MeasurementData | null;
}

interface ReportConfig {
  title: string;
  type: 'measurement' | 'calibration' | 'audit' | 'comparison';
  format: 'pdf' | 'xlsx' | 'csv';
  includeCharts: boolean;
  includeSpectrum: boolean;
  includeColorimetry: boolean;
  includeMetadata: boolean;
  customerInfo: string;
  notes: string;
  template: 'standard' | 'detailed' | 'summary';
}

const ReportGenerator: React.FC<Props> = ({ socket, latestMeasurement }) => {
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    title: 'Spectrale Meetrapport',
    type: 'measurement',
    format: 'pdf',
    includeCharts: true,
    includeSpectrum: true,
    includeColorimetry: true,
    includeMetadata: true,
    customerInfo: '',
    notes: '',
    template: 'standard',
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [recentReports, setRecentReports] = useState<
    Array<{
      id: string;
      title: string;
      type: string;
      createdAt: Date;
      filename: string;
    }>
  >([]);

  const handleConfigChange = (field: keyof ReportConfig, value: any) => {
    setReportConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const generateReport = async () => {
    if (!socket || !latestMeasurement) return;

    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate report generation progress
      const progressSteps = [
        'Gegevens verzamelen...',
        'Spectrale data verwerken...',
        'Grafieken genereren...',
        'Colorimetrische analyse...',
        'PDF samenstellen...',
        'Rapport voltooien...',
      ];

      for (let i = 0; i < progressSteps.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        setGenerationProgress(((i + 1) / progressSteps.length) * 100);
      }

      // Send report generation request to backend
      socket.emit('generate_report', {
        config: reportConfig,
        measurementData: latestMeasurement,
      });

      // Add to recent reports
      const newReport = {
        id: Date.now().toString(),
        title: reportConfig.title,
        type: reportConfig.type,
        createdAt: new Date(),
        filename: `${reportConfig.title}_${new Date().toISOString().split('T')[0]}.${reportConfig.format}`,
      };

      setRecentReports((prev) => [newReport, ...prev.slice(0, 9)]);
    } catch (error) {
      console.error('Report generation error:', error);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  const downloadReport = (reportId: string) => {
    if (socket) {
      socket.emit('download_report', { reportId });
    }
  };

  const shareReport = (reportId: string) => {
    if (socket) {
      socket.emit('share_report', { reportId });
    }
  };

  const reportTypes = [
    { value: 'measurement', label: 'Meetrapport', icon: ChartIcon },
    { value: 'calibration', label: 'Kalibratie Certificaat', icon: AssessmentIcon },
    { value: 'audit', label: 'Audit Trail', icon: DescriptionIcon },
    { value: 'comparison', label: 'Vergelijkingsrapport', icon: TableIcon },
  ];

  const reportTemplates = [
    { value: 'summary', label: 'Samenvatting', description: 'Kerngegevens en resultaten' },
    { value: 'standard', label: 'Standaard', description: 'Volledige analyse met grafieken' },
    {
      value: 'detailed',
      label: 'Gedetailleerd',
      description: 'Uitgebreide technische documentatie',
    },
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
          <AssessmentIcon sx={{ color: 'var(--accent-blue)', fontSize: 28 }} />
          <Typography variant="h5" sx={{ color: 'white', fontWeight: 600 }}>
            Rapport Generator
          </Typography>
          <Chip
            label={latestMeasurement ? 'Data beschikbaar' : 'Geen data'}
            color={latestMeasurement ? 'success' : 'warning'}
            variant="outlined"
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<PreviewIcon />}
            onClick={() => setShowPreview(true)}
            disabled={!latestMeasurement}
            sx={{ minHeight: 48, color: 'white', borderColor: 'var(--border-light)' }}
          >
            Voorbeeld
          </Button>

          <Button
            variant="contained"
            size="large"
            startIcon={<PdfIcon />}
            onClick={generateReport}
            disabled={isGenerating || !latestMeasurement}
            sx={{
              minWidth: 160,
              minHeight: 48,
              backgroundColor: 'var(--accent-blue)',
              '&:hover': { backgroundColor: 'var(--accent-blue-dark)' },
            }}
          >
            {isGenerating ? 'Genereren...' : 'Genereer Rapport'}
          </Button>
        </Box>
      </Paper>

      {/* Generation Progress */}
      {isGenerating && (
        <Card className="glass-panel" sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
              Rapport wordt gegenereerd...
            </Typography>
            <LinearProgress
              variant="determinate"
              value={generationProgress}
              color="primary"
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              }}
            />
            <Typography
              variant="caption"
              sx={{ color: 'var(--text-secondary)', mt: 0.5, display: 'block' }}
            >
              {Math.round(generationProgress)}% voltooid
            </Typography>
          </CardContent>
        </Card>
      )}

      <Grid container spacing={3}>
        {/* Report Configuration */}
        <Grid item xs={12} lg={8}>
          <Card className="glass-panel">
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: 'white', mb: 3 }}>
                Rapport Configuratie
              </Typography>

              <Grid container spacing={3}>
                {/* Basic Settings */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Rapport Titel"
                    value={reportConfig.title}
                    onChange={(e) => handleConfigChange('title', e.target.value)}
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
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>Rapport Type</InputLabel>
                    <Select
                      value={reportConfig.type}
                      onChange={(e) => handleConfigChange('type', e.target.value)}
                      label="Rapport Type"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      {reportTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <type.icon fontSize="small" />
                            {type.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>Formaat</InputLabel>
                    <Select
                      value={reportConfig.format}
                      onChange={(e) => handleConfigChange('format', e.target.value)}
                      label="Formaat"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      <MenuItem value="pdf">PDF</MenuItem>
                      <MenuItem value="xlsx">Excel (XLSX)</MenuItem>
                      <MenuItem value="csv">CSV</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: 'var(--text-secondary)' }}>Template</InputLabel>
                    <Select
                      value={reportConfig.template}
                      onChange={(e) => handleConfigChange('template', e.target.value)}
                      label="Template"
                      sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-light)',
                        },
                        '& .MuiSvgIcon-root': { color: 'white' },
                      }}
                    >
                      {reportTemplates.map((template) => (
                        <MenuItem key={template.value} value={template.value}>
                          <Box>
                            <Typography variant="body2" sx={{ color: 'white' }}>
                              {template.label}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                              {template.description}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Content Options */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ color: 'white', mb: 2 }}>
                    Inclusief Content
                  </Typography>

                  <Grid container spacing={1}>
                    <Grid item xs={6} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={reportConfig.includeSpectrum}
                            onChange={(e) =>
                              handleConfigChange('includeSpectrum', e.target.checked)
                            }
                            sx={{ color: 'var(--accent-blue)' }}
                          />
                        }
                        label="Spectrale Data"
                        sx={{ color: 'white' }}
                      />
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={reportConfig.includeColorimetry}
                            onChange={(e) =>
                              handleConfigChange('includeColorimetry', e.target.checked)
                            }
                            sx={{ color: 'var(--accent-blue)' }}
                          />
                        }
                        label="Colorimetrie"
                        sx={{ color: 'white' }}
                      />
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={reportConfig.includeCharts}
                            onChange={(e) => handleConfigChange('includeCharts', e.target.checked)}
                            sx={{ color: 'var(--accent-blue)' }}
                          />
                        }
                        label="Grafieken"
                        sx={{ color: 'white' }}
                      />
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={reportConfig.includeMetadata}
                            onChange={(e) =>
                              handleConfigChange('includeMetadata', e.target.checked)
                            }
                            sx={{ color: 'var(--accent-blue)' }}
                          />
                        }
                        label="Metadata"
                        sx={{ color: 'white' }}
                      />
                    </Grid>
                  </Grid>
                </Grid>

                {/* Customer Info */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Klant Informatie"
                    value={reportConfig.customerInfo}
                    onChange={(e) => handleConfigChange('customerInfo', e.target.value)}
                    multiline
                    rows={2}
                    variant="outlined"
                    placeholder="Bedrijfsnaam, contactpersoon, project details..."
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

                {/* Notes */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Opmerkingen"
                    value={reportConfig.notes}
                    onChange={(e) => handleConfigChange('notes', e.target.value)}
                    multiline
                    rows={3}
                    variant="outlined"
                    placeholder="Aanvullende opmerkingen, test condities, bijzonderheden..."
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
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Reports */}
        <Grid item xs={12} lg={4}>
          <Card className="glass-panel">
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: 'white', mb: 2 }}>
                Recente Rapporten
              </Typography>

              {recentReports.length > 0 ? (
                <List dense>
                  {recentReports.map((report) => (
                    <ListItem
                      key={report.id}
                      sx={{
                        px: 0,
                        mb: 1,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 1,
                        border: '1px solid var(--border-light)',
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 30 }}>
                        <PdfIcon sx={{ color: 'var(--accent-blue)', fontSize: 20 }} />
                      </ListItemIcon>

                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ color: 'white', fontWeight: 500 }}>
                            {report.title}
                          </Typography>
                        }
                        secondary={
                          <Box>
                            <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                              {report.createdAt.toLocaleDateString('nl-NL')} - {report.type}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'var(--text-tertiary)',
                                display: 'block',
                                fontSize: '0.7rem',
                              }}
                            >
                              {report.filename}
                            </Typography>
                          </Box>
                        }
                      />

                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => downloadReport(report.id)}
                          sx={{ color: 'var(--accent-blue)' }}
                        >
                          <DownloadIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                          size="small"
                          onClick={() => shareReport(report.id)}
                          sx={{ color: 'var(--text-secondary)' }}
                        >
                          <ShareIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography
                  variant="body2"
                  sx={{ color: 'var(--text-secondary)', textAlign: 'center', py: 4 }}
                >
                  Nog geen rapporten gegenereerd
                </Typography>
              )}

              {/* Quick Actions */}
              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid var(--border-light)' }}>
                <Typography variant="subtitle2" sx={{ color: 'white', mb: 1 }}>
                  Snelle Acties
                </Typography>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<EmailIcon />}
                    sx={{ color: 'white', borderColor: 'var(--border-light)', fontSize: '0.75rem' }}
                  >
                    Email
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<PrintIcon />}
                    sx={{ color: 'white', borderColor: 'var(--border-light)', fontSize: '0.75rem' }}
                  >
                    Print
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    sx={{ color: 'white', borderColor: 'var(--border-light)', fontSize: '0.75rem' }}
                  >
                    Upload
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Current Measurement Preview */}
        {latestMeasurement && (
          <Grid item xs={12}>
            <Card className="glass-panel">
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'white', mb: 2 }}>
                  Huidige Meetdata voor Rapport
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={3}>
                    <Box
                      sx={{
                        textAlign: 'center',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{ color: 'var(--accent-blue)', fontWeight: 600 }}
                      >
                        {Math.round(latestMeasurement.colorimetry.cct)}K
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                        Kleurtemperatuur
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Box
                      sx={{
                        textAlign: 'center',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="h5" sx={{ color: 'var(--success)', fontWeight: 600 }}>
                        {latestMeasurement.colorimetry.cri.toFixed(1)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                        CRI Ra
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Box
                      sx={{
                        textAlign: 'center',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="h5" sx={{ color: 'white', fontWeight: 600 }}>
                        {Math.round(latestMeasurement.colorimetry.lux)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                        Lux
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <Box
                      sx={{
                        textAlign: 'center',
                        p: 2,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 2,
                      }}
                    >
                      <Chip
                        label={
                          latestMeasurement ? getCRILabel(latestMeasurement.colorimetry.cri) : 'N/A'
                        }
                        color="success"
                        variant="filled"
                        sx={{ fontWeight: 600 }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ color: 'var(--text-secondary)', display: 'block', mt: 0.5 }}
                      >
                        Kwaliteit
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Typography
                  variant="caption"
                  sx={{ color: 'var(--text-tertiary)', display: 'block', mt: 2 }}
                >
                  Gemeten: {new Date(latestMeasurement.timestamp).toLocaleString('nl-NL')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default ReportGenerator;
