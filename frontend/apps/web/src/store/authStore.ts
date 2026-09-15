/**
 * @fileoverview SECUREGUARD Authentication Store (Zustand)
 * Manages reactive user session state, tokens, login credentials, and permission checks.
 */

import { create } from 'zustand';
import api from '../services/api';
import { UserRole } from '@secureguard/types';
import { ROLE_PERMISSIONS, PermissionCode } from '@secureguard/config';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department: string;
  title: string;
  status: string;
  avatarUrl?: string;
  twoFactorEnabled: boolean;
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setUser: (user: UserProfile | null) => void;
  hasPermission: (permission: PermissionCode) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Initialize from localStorage if present
  const storedUser = localStorage.getItem('secureguard_user');
  const storedToken = localStorage.getItem('secureguard_access_token');

  let initialUser: UserProfile | null = null;
  if (storedUser) {
    try {
      initialUser = JSON.parse(storedUser);
    } catch (e) {
      initialUser = null;
    }
  }

  return {
    user: initialUser,
    token: storedToken,
    isAuthenticated: !!(initialUser && storedToken),
    isLoading: false,
    error: null,

    login: async (email: string, password: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post('/auth/login', { email, password });
        const { user, tokens } = response.data.data;

        localStorage.setItem('secureguard_access_token', tokens.accessToken);
        localStorage.setItem('secureguard_refresh_token', tokens.refreshToken);
        localStorage.setItem('secureguard_user', JSON.stringify(user));

        set({
          user,
          token: tokens.accessToken,
          isAuthenticated: true,
          isLoading: false
        });
        return true;
      } catch (err: any) {
        const message = err.response?.data?.error || 'Login failed: Invalid credentials';
        set({ error: message, isLoading: false });
        return false;
      }
    },

    logout: async () => {
      try {
        await api.post('/auth/logout');
      } catch (e) {
        // ignore logout error
      } finally {
        localStorage.removeItem('secureguard_access_token');
        localStorage.removeItem('secureguard_refresh_token');
        localStorage.removeItem('secureguard_user');
        set({ user: null, token: null, isAuthenticated: false });
      }
    },

    setUser: (user) => set({ user, isAuthenticated: !!user }),

    hasPermission: (permission: PermissionCode) => {
      const user = get().user;
      if (!user) return false;
      if (user.role === UserRole.SUPER_ADMIN) return true;
      const rolePerms = ROLE_PERMISSIONS[user.role] || [];
      return rolePerms.includes(permission);
    }
  };
});
