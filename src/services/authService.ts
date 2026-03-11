/**
 * Authentication Service
 * Handles JWT authentication, role-based access control, and API communication
 * Connects to FastAPI backend (/api/auth endpoints)
 */

import axios, { AxiosError } from 'axios';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// User roles as defined in backend
export enum UserRole {
  SPECTRANORM_ADMIN = 'spectranorm_admin',
  CUSTOMER_OWNER = 'customer_owner',
  LOCATION_USER = 'location_user',
}

// User interface
export interface User {
  user_id: string;
  email: string;
  role: UserRole;
  tenant_id?: string;
  location_id?: string;
  permissions: string[];
  twofa_enabled: boolean;
  twofa_verified: boolean;
  name?: string;
}

// Authentication response
export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  user: User;
}

// Login request
export interface LoginRequest {
  email: string;
  password: string;
  totp_token?: string; // 2FA TOTP token if required
}

// Token storage keys
const ACCESS_TOKEN_KEY = 'spectraview_access_token';
const REFRESH_TOKEN_KEY = 'spectraview_refresh_token';
const USER_KEY = 'spectraview_user';

class AuthService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private user: User | null = null;
  private refreshPromise: Promise<boolean> | null = null;

  constructor() {
    this.loadFromStorage();
    this.setupAxiosInterceptors();
  }

  /**
   * Load tokens and user from localStorage
   */
  private loadFromStorage(): void {
    try {
      this.accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      this.refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      const userData = localStorage.getItem(USER_KEY);
      if (userData) {
        this.user = JSON.parse(userData);
      }
    } catch (error) {
      console.error('Failed to load auth data from storage:', error);
      this.clearStorage();
    }
  }

  /**
   * Save tokens and user to localStorage
   */
  private saveToStorage(): void {
    if (this.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, this.accessToken);
    }
    if (this.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, this.refreshToken);
    }
    if (this.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(this.user));
    }
  }

  /**
   * Clear all auth data from storage
   */
  private clearStorage(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.accessToken = null;
    this.refreshToken = null;
    this.user = null;
  }

  /**
   * Setup axios interceptors for automatic token handling
   */
  private setupAxiosInterceptors(): void {
    // Request interceptor to add auth header
    axios.interceptors.request.use(
      (config) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        config.baseURL = API_BASE_URL;
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    axios.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (await this.refreshAccessToken()) {
            originalRequest.headers.Authorization = `Bearer ${this.accessToken}`;
            return axios(originalRequest);
          } else {
            this.logout();
            window.location.href = '/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await axios.post('/api/auth/login', credentials);
      const authData: AuthResponse = response.data;

      this.accessToken = authData.access_token;
      this.refreshToken = authData.refresh_token;
      this.user = authData.user;

      this.saveToStorage();

      return authData;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Logout user and clear all auth data
   */
  async logout(): Promise<void> {
    try {
      if (this.accessToken) {
        await axios.post('/api/auth/logout');
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      this.clearStorage();
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(): Promise<boolean> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this._doRefreshToken();
    const result = await this.refreshPromise;
    this.refreshPromise = null;

    return result;
  }

  private async _doRefreshToken(): Promise<boolean> {
    if (!this.refreshToken) {
      return false;
    }

    try {
      const response = await axios.post('/api/auth/refresh', {
        refresh_token: this.refreshToken,
      });

      const authData: AuthResponse = response.data;
      this.accessToken = authData.access_token;
      this.user = authData.user;

      if (authData.refresh_token) {
        this.refreshToken = authData.refresh_token;
      }

      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.user;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!(this.accessToken && this.user);
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: UserRole): boolean {
    return this.user?.role === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: UserRole[]): boolean {
    return !!(this.user && roles.includes(this.user.role));
  }

  /**
   * Check if user is SpectraNorm admin
   */
  isSpectraNormAdmin(): boolean {
    return this.hasRole(UserRole.SPECTRANORM_ADMIN);
  }

  /**
   * Check if user is customer owner
   */
  isCustomerOwner(): boolean {
    return this.hasRole(UserRole.CUSTOMER_OWNER);
  }

  /**
   * Check if user is location user
   */
  isLocationUser(): boolean {
    return this.hasRole(UserRole.LOCATION_USER);
  }

  /**
   * Get user's portal route based on role
   */
  getPortalRoute(): string {
    if (!this.user) {
      return '/login';
    }

    switch (this.user.role) {
      case UserRole.SPECTRANORM_ADMIN:
        return '/admin';
      case UserRole.CUSTOMER_OWNER:
      case UserRole.LOCATION_USER:
        return '/portal';
      default:
        return '/login';
    }
  }

  /**
   * Get current access token
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Request 2FA setup for user
   */
  async setup2FA(): Promise<{ qr_code: string; secret: string }> {
    const response = await axios.post('/api/auth/2fa/setup');
    return response.data;
  }

  /**
   * Verify 2FA setup
   */
  async verify2FA(token: string): Promise<{ verified: boolean }> {
    const response = await axios.post('/api/auth/2fa/verify', { token });
    return response.data;
  }

  /**
   * Check user's tenant access
   */
  getTenantId(): string | null {
    return this.user?.tenant_id || null;
  }

  /**
   * Check user's location access
   */
  getLocationId(): string | null {
    return this.user?.location_id || null;
  }

  /**
   * Validate current session
   */
  async validateSession(): Promise<boolean> {
    try {
      if (!this.isAuthenticated()) {
        return false;
      }

      const response = await axios.get('/api/auth/me');
      this.user = response.data;
      this.saveToStorage();

      return true;
    } catch (error) {
      console.error('Session validation failed:', error);
      return false;
    }
  }
}

// Create singleton instance
export const authService = new AuthService();

// React hook for using auth service
export { authService as default };
