import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useQueryClient } from '@tanstack/react-query';

interface User {
  id: string;
  email: string;
  handle: string;
  displayName: string;
  status: string;
  bio?: string;
  avatarUrl?: string;
  walletAddress?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithTwitter: () => Promise<void>;
  loginWithDiscord: () => Promise<void>;
  registerWithGoogle: () => Promise<void>;
  registerWithTwitter: () => Promise<void>;
  registerWithDiscord: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  handle: string;
  displayName: string;
  acceptMarketing: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  // Check for existing session on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('accessToken');
      const userData = await AsyncStorage.getItem('userData');

      if (accessToken && userData) {
        const user = JSON.parse(userData);
        setUser(user);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Login failed');
      }

      const { user, tokens } = data.data;

      // Store tokens securely
      await SecureStore.setItemAsync('accessToken', tokens.accessToken);
      await SecureStore.setItemAsync('refreshToken', tokens.refreshToken);

      // Store user data
      await AsyncStorage.setItem('userData', JSON.stringify(user));

      setUser(user);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error?.message || 'Registration failed');
      }

      const { user, tokens } = responseData.data;

      // Store tokens securely
      await SecureStore.setItemAsync('accessToken', tokens.accessToken);
      await SecureStore.setItemAsync('refreshToken', tokens.refreshToken);

      // Store user data
      await AsyncStorage.setItem('userData', JSON.stringify(user));

      setUser(user);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      
      if (refreshToken) {
        // Call logout endpoint to invalidate refresh token
        await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await SecureStore.getItemAsync('accessToken')}`,
          },
          body: JSON.stringify({ refreshToken }),
        });
      }

      // Clear stored data
      await SecureStore.deleteItemAsync('accessToken');
      await SecureStore.deleteItemAsync('refreshToken');
      await AsyncStorage.removeItem('userData');

      // Clear query cache
      queryClient.clear();

      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear local data even if server call fails
      await SecureStore.deleteItemAsync('accessToken');
      await SecureStore.deleteItemAsync('refreshToken');
      await AsyncStorage.removeItem('userData');
      queryClient.clear();
      setUser(null);
    }
  };

  const refreshToken = async () => {
    try {
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Token refresh failed');
      }

      const { user, tokens } = data.data;

      // Store new tokens
      await SecureStore.setItemAsync('accessToken', tokens.accessToken);
      await SecureStore.setItemAsync('refreshToken', tokens.refreshToken);

      // Update user data
      await AsyncStorage.setItem('userData', JSON.stringify(user));

      setUser(user);
    } catch (error) {
      console.error('Token refresh error:', error);
      // If refresh fails, logout user
      await logout();
      throw error;
    }
  };

  // OAuth login methods
  const loginWithGoogle = async () => {
    // TODO: Implement Google OAuth
    throw new Error('Google OAuth not implemented yet');
  };

  const loginWithTwitter = async () => {
    // TODO: Implement Twitter OAuth
    throw new Error('Twitter OAuth not implemented yet');
  };

  const loginWithDiscord = async () => {
    // TODO: Implement Discord OAuth
    throw new Error('Discord OAuth not implemented yet');
  };

  // OAuth registration methods
  const registerWithGoogle = async () => {
    // TODO: Implement Google OAuth registration
    throw new Error('Google OAuth registration not implemented yet');
  };

  const registerWithTwitter = async () => {
    // TODO: Implement Twitter OAuth registration
    throw new Error('Twitter OAuth registration not implemented yet');
  };

  const registerWithDiscord = async () => {
    // TODO: Implement Discord OAuth registration
    throw new Error('Discord OAuth registration not implemented yet');
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    loginWithGoogle,
    loginWithTwitter,
    loginWithDiscord,
    registerWithGoogle,
    registerWithTwitter,
    registerWithDiscord,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 