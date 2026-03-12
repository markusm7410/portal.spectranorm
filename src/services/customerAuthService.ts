/**
 * SpectraNorm Customer Portal Auth Service
 * Handle authentication for customer portal (portal.spectranorm.com)
 * 
 * Manages:
 * - Customer Owner authentication
 * - Location User authentication
 * - Login/logout/registration flows
 * - Session validation
 * - Protected route handling
 */

import axios, { AxiosInstance } from 'axios';

// User types
export interface CustomerUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'customer_owner' | 'location_user';
  organizationId?: string;
  organizationName?: string;
  locations?: string[];
  permissions: string[];
  preferences: {
    language: string;
    notifications: {
      email: boolean;
      sms: boolean;
      alarms: boolean;
    };
  };
  lastLogin: string;
  isActive: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegistrationData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName?: string; // For owner registration
  invitationCode?: string; // For location user join
}

export interface AuthResponse {
  user: CustomerUser;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

class CustomerAuthService {
  private apiClient: AxiosInstance;
  private token: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiresAt: number | null = null;
  private currentUser: CustomerUser | null = null;

  constructor() {
    // Initialize API client for customer portal
    this.apiClient = axios.create({
      baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Type': 'customer-portal'
      }
    });

    // Load stored authentication
    this.loadStoredAuth();

    // Setup response interceptor for token refresh
    this.setupInterceptors();
  }

  /**
   * Load stored authentication from localStorage
   */
  private loadStoredAuth(): void {
    try {
      const storedAuth = localStorage.getItem('spectranorm_customer_auth');
      
      if (storedAuth) {
        const auth = JSON.parse(storedAuth);
        this.token = auth.token;
        this.refreshToken = auth.refreshToken;
        this.tokenExpiresAt = auth.expiresAt;
        this.currentUser = auth.user;

        // Set Authorization header
        if (this.token) {
          this.apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
        }
      }
    } catch (error) {
      console.error('Failed to load stored auth:', error);
      this.clearStoredAuth();
    }
  }

  /**
   * Store authentication to localStorage
   */
  private storeAuth(authData: AuthResponse): void {
    try {
      const authToStore = {
        token: authData.token,
        refreshToken: authData.refreshToken,
        expiresAt: Date.now() + (authData.expiresIn * 1000),
        user: authData.user
      };

      localStorage.setItem('spectranorm_customer_auth', JSON.stringify(authToStore));

      // Set instance variables
      this.token = authData.token;
      this.refreshToken = authData.refreshToken;
      this.tokenExpiresAt = authToStore.expiresAt;
      this.currentUser = authData.user;

      // Set Authorization header
      this.apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
    } catch (error) {
      console.error('Failed to store auth:', error);
    }
  }

  /**
   * Clear stored authentication
   */
  private clearStoredAuth(): void {
    localStorage.removeItem('spectranorm_customer_auth');
    this.token = null;
    this.refreshToken = null;
    this.tokenExpiresAt = null;
    this.currentUser = null;
    delete this.apiClient.defaults.headers.common['Authorization'];
  }

  /**
   * Setup API interceptors for token refresh
   */
  private setupInterceptors(): void {
    this.apiClient.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            await this.refreshAccessToken();
            originalRequest.headers['Authorization'] = `Bearer ${this.token}`;
            return this.apiClient(originalRequest);
          } catch (refreshError) {
            this.logout();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Login customer (owner or location user)
   */
  async login(credentials: LoginCredentials): Promise<CustomerUser> {
    try {
      const response = await this.apiClient.post('/auth/customer/login', credentials);
      const authData: AuthResponse = response.data;

      // Validate customer role
      if (!this.isCustomerRole(authData.user.role)) {
        throw new Error('Invalid user type for customer portal');
      }

      this.storeAuth(authData);
      return authData.user;
    } catch (error) {
      console.error('Customer login failed:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Register new customer owner
   */
  async registerOwner(registrationData: RegistrationData): Promise<CustomerUser> {
    try {
      const response = await this.apiClient.post('/auth/customer/register/owner', registrationData);
      const authData: AuthResponse = response.data;

      this.storeAuth(authData);
      return authData.user;
    } catch (error) {
      console.error('Customer owner registration failed:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Join organization as location user
   */
  async joinAsLocationUser(registrationData: RegistrationData): Promise<CustomerUser> {
    try {
      const response = await this.apiClient.post('/auth/customer/join', registrationData);
      const authData: AuthResponse = response.data;

      this.storeAuth(authData);
      return authData.user;
    } catch (error) {
      console.error('Location user join failed:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    try {
      if (this.token) {
        await this.apiClient.post('/auth/customer/logout');
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      this.clearStoredAuth();
    }
  }

  /**
   * Validate current session
   */
  async validateSession(): Promise<boolean> {
    if (!this.token) {
      return false;
    }

    try {
      const response = await this.apiClient.get('/auth/customer/validate');
      const userData = response.data;

      // Update current user data
      this.currentUser = userData;
      return true;
    } catch (error) {
      console.error('Session validation failed:', error);
      this.clearStoredAuth();
      return false;
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await this.apiClient.post('/auth/customer/refresh', {
        refreshToken: this.refreshToken
      });

      const authData: AuthResponse = response.data;
      this.storeAuth(authData);
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.clearStoredAuth();
      throw error;
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!(this.token && this.currentUser && this.isTokenValid());
  }

  /**
   * Check if token is still valid
   */
  private isTokenValid(): boolean {
    if (!this.tokenExpiresAt) {
      return false;
    }
    return Date.now() < this.tokenExpiresAt - 60000; // 1 minute buffer
  }

  /**
   * Check if role is customer role
   */
  private isCustomerRole(role: string): boolean {
    return role === 'customer_owner' || role === 'location_user';
  }

  /**
   * Get current user
   */
  getCurrentUser(): CustomerUser | null {
    return this.currentUser;
  }

  /**
   * Get user permissions
   */
  getUserPermissions(): string[] {
    return this.currentUser?.permissions || [];
  }

  /**
   * Check user permission
   */
  hasPermission(permission: string): boolean {
    return this.getUserPermissions().includes(permission);
  }

  /**
   * Update user preferences
   */
  async updatePreferences(preferences: Partial<CustomerUser['preferences']>): Promise<void> {
    try {
      const response = await this.apiClient.patch('/auth/customer/preferences', preferences);
      
      if (this.currentUser) {
        this.currentUser.preferences = {
          ...this.currentUser.preferences,
          ...response.data.preferences
        };
      }
    } catch (error) {
      console.error('Failed to update preferences:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    try {
      await this.apiClient.post('/auth/customer/reset-password/request', { email });
    } catch (error) {
      console.error('Password reset request failed:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      await this.apiClient.post('/auth/customer/reset-password/confirm', {
        token,
        password: newPassword
      });
    } catch (error) {
      console.error('Password reset failed:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Handle authentication errors
   */
  private handleAuthError(error: any): Error {
    if (error.response?.data?.detail) {
      return new Error(error.response.data.detail);
    }
    if (error.response?.data?.message) {
      return new Error(error.response.data.message);
    }
    if (error.message) {
      return new Error(error.message);
    }
    return new Error('Authentication failed');
  }

  /**
   * Get organization locations (for owners)
   */
  async getOrganizationLocations(): Promise<any[]> {
    if (!this.hasPermission('view:locations')) {
      throw new Error('Insufficient permissions');
    }

    try {
      const response = await this.apiClient.get('/customer/organization/locations');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch locations:', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * Get accessible cabinets for user
   */
  async getAccessibleCabinets(): Promise<any[]> {
    try {
      const response = await this.apiClient.get('/customer/cabinets');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch cabinets:', error);
      throw this.handleAuthError(error);
    }
  }
}

// Create singleton instance
const customerAuthService = new CustomerAuthService();

export default customerAuthService;