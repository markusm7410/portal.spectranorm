/**
 * SpectraView Professional Measurement Dashboard
 *
 * React component for real-time measurement control and monitoring.
 * Integrates with SpectraView API and WebSocket streaming for live updates.
 *
 * Based on SPECTRAVIEW_ARCHITECTUUR v0.1.0 §6.2 User Interface Design
 *
 * Features:
 * - Real-time measurement data visualization
 * - 5 operational mode selection with guided workflows
 * - Live environmental monitoring and system status
 * - Professional measurement controls with quality levels
 * - WebSocket integration for instant updates
 * - Comprehensive error handling and user feedback
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Select,
  SelectItem,
  Badge,
  Progress,
  Alert,
  AlertDescription,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from '@/components/ui';
import {
  Play,
  Square,
  Settings,
  Activity,
  Thermometer,
  Eye,
  AlertTriangle,
  CheckCircle,
  Wifi,
} from 'lucide-react';

// TypeScript interfaces matching SpectraView API models

interface OperationalMode {
  mode: string;
  name: string;
  description: string;
  typical_duration_s: number;
  supports_continuous: boolean;
  quality_levels: string[];
  required_calibrations: string[];
}

interface SystemStatus {
  system_ready: boolean;
  active_measurements: string[];
  sensor_status: Record<string, string>;
  environmental_status: {
    temperature_c: number;
    humidity_pct: number;
    pressure_hpa: number;
    led_temperatures: number[];
  };
  calibration_status: Record<string, any>;
  hardware_status: Record<string, string>;
  last_updated: string;
}

interface MeasurementData {
  spectral: {
    wavelengths: number[];
    values: number[];
    units: string;
  };
  colorimetry: {
    xyz: number[];
    xyy: number[];
    lab: number[];
    cct_k: number;
    duv: number;
  };
  quality_metrics: {
    cri_ra: number;
    tm30_rf: number;
    tm30_rg: number;
    snr_db: number;
  };
  environmental: {
    temperature_c: number;
    humidity_pct: number;
    led_board_temp_c: number;
    heatsink_temp_c: number[];
  };
}

interface WebSocketMessage {
  type: string;
  timestamp: string;
  data: any;
}

export const SpectraViewDashboard: React.FC = () => {
  // State management for SpectraView system
  const [operationalModes, setOperationalModes] = useState<OperationalMode[]>([]);
  const [selectedMode, setSelectedMode] = useState<string>('');
  const [selectedQuality, setSelectedQuality] = useState<string>('standard');
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [measurementData, setMeasurementData] = useState<MeasurementData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    'disconnected' | 'connecting' | 'connected'
  >('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [liveMeasurementId, setLiveMeasurementId] = useState<string | null>(null);

  // WebSocket connection ref
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // API base URL
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const WS_BASE = API_BASE.replace('http:', 'ws:').replace('https:', 'wss:');

  // Initialize component and load operational modes
  useEffect(() => {
    loadOperationalModes();
    initializeWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  // Load available operational modes from SpectraView API
  const loadOperationalModes = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_BASE}/api/v2/measurements/modes`);

      if (!response.ok) {
        throw new Error(`Failed to load operational modes: ${response.statusText}`);
      }

      const modes: OperationalMode[] = await response.json();
      setOperationalModes(modes);

      if (modes.length > 0 && !selectedMode) {
        setSelectedMode(modes[0].mode);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error loading modes';
      setError(errorMessage);
      console.error('Failed to load operational modes:', err);
    }
  };

  // Initialize WebSocket connection for real-time updates
  const initializeWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    setConnectionStatus('connecting');

    try {
      // Connect to system status WebSocket endpoint
      wsRef.current = new WebSocket(`${WS_BASE}/ws/system/status`);

      wsRef.current.onopen = () => {
        console.log('✅ SpectraView WebSocket connected');
        setConnectionStatus('connected');
        setIsConnected(true);
        setError(null);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };

      wsRef.current.onclose = () => {
        console.log('🔌 SpectraView WebSocket disconnected');
        setConnectionStatus('disconnected');
        setIsConnected(false);

        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          initializeWebSocket();
        }, 3000);
      };

      wsRef.current.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setError('WebSocket connection error');
      };
    } catch (err) {
      console.error('Failed to create WebSocket connection:', err);
      setConnectionStatus('disconnected');
      setError('Failed to establish WebSocket connection');
    }
  }, [WS_BASE]);

  // Handle incoming WebSocket messages
  const handleWebSocketMessage = (message: WebSocketMessage) => {
    switch (message.type) {
      case 'system_status':
        setSystemStatus(message.data);
        break;

      case 'measurement_data':
        setMeasurementData(message.data.measurement);
        break;

      case 'measurement_status':
        if (message.data.status === 'completed' || message.data.status === 'failed') {
          setIsMeasuring(false);
          setLiveMeasurementId(null);
        }
        break;

      case 'error':
        setError(message.data.error);
        break;

      default:
        console.log('Unhandled WebSocket message type:', message.type);
    }
  };

  // Start measurement with selected operational mode
  const startMeasurement = async () => {
    try {
      setError(null);
      setIsMeasuring(true);

      const requestBody = {
        device_id: 'spectraview_001', // TODO: Get from device selection
        cabinet_id: 'cabinet_001',
        operational_mode: selectedMode,
        measurement_type: 'spectral_scan',
        quality_level: selectedQuality,
        background: false,
      };

      const response = await fetch(`${API_BASE}/api/v2/measurements/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`, // TODO: Implement auth
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Failed to start measurement: ${response.statusText}`);
      }

      const result = await response.json();
      setLiveMeasurementId(result.measurement_id);

      console.log(`🚀 Started measurement: ${result.measurement_id} with mode: ${selectedMode}`);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error starting measurement';
      setError(errorMessage);
      setIsMeasuring(false);
      console.error('Failed to start measurement:', err);
    }
  };

  // Stop active measurement
  const stopMeasurement = async () => {
    if (!liveMeasurementId) return;

    try {
      setError(null);

      const response = await fetch(`${API_BASE}/api/v2/measurements/stop/${liveMeasurementId}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to stop measurement: ${response.statusText}`);
      }

      setIsMeasuring(false);
      setLiveMeasurementId(null);

      console.log(`🛑 Stopped measurement: ${liveMeasurementId}`);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error stopping measurement';
      setError(errorMessage);
      console.error('Failed to stop measurement:', err);
    }
  };

  // Get selected mode information
  const selectedModeInfo = operationalModes.find((mode) => mode.mode === selectedMode);

  // Format sensor status with appropriate styling
  const formatSensorStatus = (status: string) => {
    switch (status) {
      case 'ready':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            Ready
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            Error
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with connection status */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">SpectraView Professional</h1>
            <p className="text-gray-600 mt-1">Advanced Spectral Measurement System</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Connection status indicator */}
            <div className="flex items-center gap-2">
              <Wifi className={`h-5 w-5 ${isConnected ? 'text-green-500' : 'text-red-500'}`} />
              <span className="text-sm font-medium">
                {connectionStatus.charAt(0).toUpperCase() + connectionStatus.slice(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Error alert */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Main measurement controls */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Measurement Control</h2>
              <div className="flex items-center gap-2">
                {systemStatus?.system_ready ? (
                  <Badge variant="success" className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    System Ready
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    System Not Ready
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Operational mode selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Operational Mode</label>
                <Select value={selectedMode} onValueChange={setSelectedMode}>
                  {operationalModes.map((mode) => (
                    <SelectItem key={mode.mode} value={mode.mode}>
                      {mode.name}
                    </SelectItem>
                  ))}
                </Select>
                {selectedModeInfo && (
                  <p className="text-sm text-gray-600 mt-1">{selectedModeInfo.description}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Quality Level</label>
                <Select value={selectedQuality} onValueChange={setSelectedQuality}>
                  {selectedModeInfo?.quality_levels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </SelectItem>
                  ))}
                </Select>
                {selectedModeInfo && (
                  <p className="text-sm text-gray-600 mt-1">
                    Duration: ~{selectedModeInfo.typical_duration_s}s
                  </p>
                )}
              </div>
            </div>

            {/* Measurement buttons */}
            <div className="flex gap-2">
              <Button
                onClick={startMeasurement}
                disabled={!systemStatus?.system_ready || isMeasuring}
                className="flex items-center gap-2"
              >
                <Play className="h-4 w-4" />
                Start Measurement
              </Button>

              <Button
                onClick={stopMeasurement}
                disabled={!isMeasuring}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Square className="h-4 w-4" />
                Stop
              </Button>

              <Button variant="outline" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>

            {/* Active measurement indicator */}
            {isMeasuring && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-4 w-4 text-blue-600 animate-pulse" />
                  <span className="font-medium text-blue-800">Measurement in Progress</span>
                </div>
                <Progress value={65} className="mb-2" />
                <p className="text-sm text-blue-700">
                  Mode: {selectedModeInfo?.name} | Quality: {selectedQuality}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tabbed interface for data visualization */}
        <Tabs defaultValue="spectral" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="spectral">Spectral Data</TabsTrigger>
            <TabsTrigger value="colorimetry">Colorimetry</TabsTrigger>
            <TabsTrigger value="environmental">Environmental</TabsTrigger>
            <TabsTrigger value="system">System Status</TabsTrigger>
          </TabsList>

          {/* Spectral data visualization */}
          <TabsContent value="spectral">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Spectral Power Distribution</h3>
              </CardHeader>
              <CardContent>
                {measurementData?.spectral ? (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={measurementData.spectral.wavelengths.map((wl, i) => ({
                          wavelength: wl,
                          value: measurementData.spectral.values[i],
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="wavelength"
                          label={{
                            value: 'Wavelength (nm)',
                            position: 'insideBottom',
                            offset: -10,
                          }}
                        />
                        <YAxis
                          label={{
                            value: measurementData.spectral.units,
                            angle: -90,
                            position: 'insideLeft',
                          }}
                        />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#2563eb"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    No spectral data available. Start a measurement to view data.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Colorimetry data */}
          <TabsContent value="colorimetry">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Colorimetric Analysis</h3>
              </CardHeader>
              <CardContent>
                {measurementData?.colorimetry ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-700">CCT</h4>
                      <p className="text-2xl font-bold text-blue-600">
                        {measurementData.colorimetry.cct_k.toFixed(0)}K
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-700">Duv</h4>
                      <p className="text-2xl font-bold text-green-600">
                        {measurementData.colorimetry.duv.toFixed(4)}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-700">CRI Ra</h4>
                      <p className="text-2xl font-bold text-purple-600">
                        {measurementData.quality_metrics.cri_ra.toFixed(1)}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-700">TM-30 Rf</h4>
                      <p className="text-2xl font-bold text-orange-600">
                        {measurementData.quality_metrics.tm30_rf.toFixed(1)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    No colorimetric data available. Start a measurement to view results.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Environmental monitoring */}
          <TabsContent value="environmental">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Thermometer className="h-5 w-5" />
                  Environmental Conditions
                </h3>
              </CardHeader>
              <CardContent>
                {systemStatus?.environmental_status ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-blue-700">Temperature</h4>
                      <p className="text-2xl font-bold text-blue-600">
                        {systemStatus.environmental_status.temperature_c.toFixed(1)}°C
                      </p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <h4 className="font-semibold text-green-700">Humidity</h4>
                      <p className="text-2xl font-bold text-green-600">
                        {systemStatus.environmental_status.humidity_pct.toFixed(1)}%
                      </p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <h4 className="font-semibold text-orange-700">Pressure</h4>
                      <p className="text-2xl font-bold text-orange-600">
                        {systemStatus.environmental_status.pressure_hpa.toFixed(0)} hPa
                      </p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <h4 className="font-semibold text-red-700">LED Board</h4>
                      <p className="text-2xl font-bold text-red-600">
                        {Math.max(...systemStatus.environmental_status.led_temperatures).toFixed(1)}
                        °C
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    No environmental data available.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* System status */}
          <TabsContent value="system">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">System Status</h3>
              </CardHeader>
              <CardContent>
                {systemStatus ? (
                  <div className="space-y-4">
                    {/* Sensor status */}
                    <div>
                      <h4 className="font-medium mb-2">Sensor Status</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(systemStatus.sensor_status).map(([sensor, status]) => (
                          <div key={sensor} className="flex items-center gap-2">
                            <span className="text-sm font-medium">{sensor.toUpperCase()}:</span>
                            {formatSensorStatus(status)}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Hardware status */}
                    <div>
                      <h4 className="font-medium mb-2">Hardware Status</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(systemStatus.hardware_status).map(([hardware, status]) => (
                          <div key={hardware} className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {hardware.replace('_', ' ').toUpperCase()}:
                            </span>
                            {formatSensorStatus(status)}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Active measurements */}
                    <div>
                      <h4 className="font-medium mb-2">Active Measurements</h4>
                      {systemStatus.active_measurements.length > 0 ? (
                        <div className="space-y-1">
                          {systemStatus.active_measurements.map((measurementId) => (
                            <div key={measurementId} className="flex items-center gap-2">
                              <Activity className="h-4 w-4 text-blue-500" />
                              <span className="text-sm">{measurementId}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No active measurements</p>
                      )}
                    </div>

                    <div className="text-sm text-gray-500">
                      Last updated: {new Date(systemStatus.last_updated).toLocaleTimeString()}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">System status not available.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SpectraViewDashboard;
