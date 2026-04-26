'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, UserRole, LoginCredentials, SignupData } from '@/types';
import { mockUsers } from '@/lib/mock-data';
import { mergePlatformSettings, PLATFORM_SETTINGS_STORAGE_KEY } from '@/lib/platform-settings';
import {
  CURRENT_USER_STORAGE_KEY,
  getStoredUserAccounts,
  getSuspensionRecord,
  saveStoredUserAccounts,
} from '@/lib/user-access';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  signup: (data: SignupData) => Promise<User>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        const isSuspended = !!getSuspensionRecord(parsedUser.id);
        if (isSuspended) {
          localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
        } else {
          setUser(parsedUser);
        }
      } catch (error) {
        console.log('[v0] Failed to parse stored user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<User> => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const customAccounts = getStoredUserAccounts();
      const customAccount = customAccounts.find(account => account.user.email === credentials.email);

      // Mock authentication - in real app, validate against backend
      const mockUser = Object.values(mockUsers).find(u => u.email === credentials.email);
      const authenticatedUser = customAccount?.user ?? mockUser ?? null;

      if (!authenticatedUser) throw new Error('User not found');
      const suspensionRecord = getSuspensionRecord(authenticatedUser.id);
      if (suspensionRecord) {
        throw new Error('Your account is suspended and cannot log in.');
      }

      const isPasswordValid = customAccount
        ? credentials.password === customAccount.password
        : credentials.password === 'password123';

      if (!isPasswordValid) throw new Error('Invalid password');

      const storedSettings = localStorage.getItem(PLATFORM_SETTINGS_STORAGE_KEY);
      if (storedSettings) {
        try {
          const settings = mergePlatformSettings(JSON.parse(storedSettings));
          const isBlockedRole = authenticatedUser.role === 'freelancer' || authenticatedUser.role === 'job-poster';
          if (settings.maintenanceMode && isBlockedRole) {
            throw new Error('Platform is under maintenance. Only admin and moderator access is currently allowed.');
          }
        } catch (error) {
          if (error instanceof Error && error.message.includes('maintenance')) {
            throw error;
          }
        }
      }

      setUser(authenticatedUser);
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(authenticatedUser));
      return authenticatedUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signup = useCallback(async (data: SignupData): Promise<User> => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));

      // Create new user
      const storedSettings = localStorage.getItem(PLATFORM_SETTINGS_STORAGE_KEY);
      if (storedSettings) {
        try {
          const settings = mergePlatformSettings(JSON.parse(storedSettings));
          const isBlockedRole = data.role === 'freelancer' || data.role === 'job-poster';
          if (settings.maintenanceMode && isBlockedRole) {
            throw new Error('Sign up is temporarily disabled during maintenance for this account type.');
          }
        } catch (error) {
          if (error instanceof Error && error.message.includes('maintenance')) {
            throw error;
          }
        }
      }

      const newUser: User = {
        id: `user_${Date.now()}`,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
        bio: '',
        skills: [],
        rating: 0,
        walletBalance: data.role === 'job-poster' ? 1000 : 500,
        kycVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const existingAccounts = getStoredUserAccounts();
      const emailInUse =
        existingAccounts.some(account => account.user.email === data.email) ||
        Object.values(mockUsers).some(existingUser => existingUser.email === data.email);

      if (emailInUse) {
        throw new Error('An account with this email already exists');
      }

      saveStoredUserAccounts([
        ...existingAccounts,
        { user: newUser, password: data.password },
      ]);

      setUser(newUser);
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(newUser));
      return newUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    if (user) {
      const updatedUser = { ...user, role };
      setUser(updatedUser);
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(updatedUser));

      const existingAccounts = getStoredUserAccounts();
      const updatedAccounts = existingAccounts.map(account =>
        account.user.id === updatedUser.id ? { ...account, user: updatedUser } : account
      );
      saveStoredUserAccounts(updatedAccounts);
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    logout,
    switchRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
