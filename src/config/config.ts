/**
 * Environment Configuration
 * Configuration for different environments (development, production)
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  TIMEOUT: 10000, // 10 seconds

  // WebSocket configuration
  WS_URL: process.env.REACT_APP_WS_URL || 'ws://localhost:8000/ws',

  // Authentication
  TOKEN_STORAGE_KEY: 'spectraview_access_token',
  REFRESH_TOKEN_KEY: 'spectraview_refresh_token',
  USER_STORAGE_KEY: 'spectraview_user',

  // Session timeouts
  ACCESS_TOKEN_EXPIRE_MINUTES: 15,
  REFRESH_TOKEN_EXPIRE_DAYS: 7,

  // Development flags
  ENABLE_MOCK_DATA: process.env.NODE_ENV === 'development',
  DEBUG_MODE: process.env.REACT_APP_DEBUG === 'true',
};

// Portal URLs
export const PORTAL_URLS = {
  ADMIN: process.env.REACT_APP_ADMIN_URL || 'http://admin.spectranorm.localhost:3000',
  CUSTOMER: process.env.REACT_APP_PORTAL_URL || 'http://portal.spectranorm.localhost:3000',
};

// Application metadata
export const APP_INFO = {
  NAME: 'SpectraView',
  VERSION: '3.0.0',
  DESCRIPTION: 'Professional Spectral Measurement Portal',
  COMPANY: 'SpectraNorm B.V.',
};

// Feature flags
export const FEATURES = {
  ENABLE_2FA: true,
  ENABLE_REAL_TIME_UPDATES: true,
  ENABLE_PDF_REPORTS: true,
  ENABLE_FLEET_MANAGEMENT: true,
  ENABLE_REMOTE_CALIBRATION: true,
};

// Measurement configuration
export const MEASUREMENT_CONFIG = {
  // Spectral range
  MIN_WAVELENGTH: 310,
  MAX_WAVELENGTH: 940,
  WAVELENGTH_STEP: 5,

  // Calibration tolerances
  LEVEL1_TOLERANCES: {
    DELTA_UV_PASS: 0.002,
    DELTA_UV_WARN: 0.005,
    INTENSITY_PASS: 3, // %
    INTENSITY_WARN: 7, // %
    CRI_RA_PASS: 98,
    CRI_RA_WARN: 95,
    CRI_R9_PASS: 90,
    CRI_R9_WARN: 80,
  },

  LEVEL2_CONVERGENCE: {
    DELTA_UV_TARGET: 0.002,
    INTENSITY_TARGET: 2, // %
    DELTA_E_TARGET: 0.5,
    MAX_ITERATIONS: 5,
  },

  // Measurement durations
  SPECTRAL_SCAN_DURATION: 30, // seconds
  ILLUMINANT_MODE_DURATION: 5, // seconds
  WHITE_REFERENCE_DURATION: 5, // seconds
  CALIBRATION_DURATION: 300, // seconds (5 minutes)
};

// UI Configuration
export const UI_CONFIG = {
  // Theme
  PRIMARY_COLOR: '#2E3B55',
  SECONDARY_COLOR: '#FFB400',

  // Data refresh intervals
  DASHBOARD_REFRESH_INTERVAL: 5000, // 5 seconds
  STATUS_REFRESH_INTERVAL: 2000, // 2 seconds
  MEASUREMENT_REFRESH_INTERVAL: 1000, // 1 second during measurement

  // Chart configurations
  SPECTRAL_CHART_HEIGHT: 400,
  COLORIMETRY_CHART_HEIGHT: 300,

  // Table pagination
  DEFAULT_ROWS_PER_PAGE: 25,
  ROWS_PER_PAGE_OPTIONS: [10, 25, 50, 100],
};

// Development configuration
export const DEV_CONFIG = {
  // Mock data settings
  MOCK_MEASUREMENT_DELAY: 2000, // 2 seconds
  MOCK_CALIBRATION_DELAY: 10000, // 10 seconds
  MOCK_LOGIN_DELAY: 1000, // 1 second

  // Demo accounts
  DEMO_ACCOUNTS: [
    {
      email: 'admin@spectranorm.nl',
      role: 'spectranorm_admin',
      name: 'SpectraNorm Admin',
      tenant_id: null,
    },
    {
      email: 'owner@asml.com',
      role: 'customer_owner',
      name: 'Jan van den Berg',
      tenant_id: 'tenant-asml',
    },
    {
      email: 'user@asml.com',
      role: 'location_user',
      name: 'Marie Janssen',
      tenant_id: 'tenant-asml',
      location_id: 'loc-001',
    },
  ],
};

// Validation rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  TOTP_TOKEN_LENGTH: 6,
  PASSWORD_MIN_LENGTH: 8,

  // Measurement validation
  PWM_MIN: 0,
  PWM_MAX: 100,
  TEMPERATURE_MIN: -40, // °C
  TEMPERATURE_MAX: 85, // °C
};

// Export default configuration object
const config = {
  API_CONFIG,
  PORTAL_URLS,
  APP_INFO,
  FEATURES,
  MEASUREMENT_CONFIG,
  UI_CONFIG,
  DEV_CONFIG,
  VALIDATION,
};

export default config;
