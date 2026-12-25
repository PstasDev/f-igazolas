'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { apiClient } from '@/lib/api';
import type { Profile } from '@/lib/types';
import { useFrontendConfig } from './FrontendConfigContext';
import { authenticateWithPasskey } from '@/lib/passkey';
import { toast } from 'sonner';

const PROFILE_LOAD_ERROR = 'Nem sikerült betölteni a felhasználói profilt.';

export type UserRole = 'student' | 'teacher';

export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  avatar?: string;
  class?: string; // For students
  profile?: Profile;
  isSuperuser?: boolean; // Whether user is a superuser (admin)
}

interface RoleContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  loginWithPasskey: (username?: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  refreshProfile: () => Promise<void>;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { reloadConfig, resetConfig } = useFrontendConfig();

  // Handle authentication errors - logout and redirect
  const handleAuthError = () => {
    setUser(null);
    if (pathname !== '/login') {
      router.push('/login');
    }
  };

  // Set up auth error handler on mount
  useEffect(() => {
    apiClient.setAuthErrorHandler(handleAuthError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to fetch and set user profile
  // Resolves to false when the profile could not be loaded
  const fetchUserProfile = async (): Promise<boolean> => {
    try {
      const token = apiClient.getToken();
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return false;
      }

      // Fetch all required data in parallel to reduce loading time
      const [profile, superuserCheck] = await Promise.all([
        apiClient.getMyProfile(),
        apiClient.amISuperuser().catch(() => ({ is_superuser: false }))
      ]);
      
      const isSuperuser = superuserCheck.is_superuser;
      
      // Determine user role based on profile
      // Check if user is an osztályfőnök (teacher)
      const assignedClasses = profile.osztalyaim || [];
      const isTeacher = assignedClasses.length > 0
        ? true
        : profile.osztalyom
          ? await checkIfTeacher(profile.user.id, profile.osztalyom.id)
          : false;

      const lastInitial = profile.user.last_name?.trim().charAt(0) || '';
      const firstInitial = profile.user.first_name?.trim().charAt(0) || '';
      const avatarSeed = lastInitial && firstInitial ? `${lastInitial}${firstInitial}` : profile.user.username;

      const userData: User = {
        id: profile.user.id,
        name: `${profile.user.last_name || ''} ${profile.user.first_name || ''}`.trim() || profile.user.username,
        email: profile.user.email || '',
        username: profile.user.username,
        role: isTeacher ? 'teacher' : 'student',
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(avatarSeed)}`,
        class: profile.osztalyom?.nev || assignedClasses[0]?.nev,
        profile,
        isSuperuser,
      };

      setUser(userData);
      return true;
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      const status = (error as { status?: number })?.status;
      if (status === 401 || status === 404) {
        setUser(null);
        apiClient.removeToken();
      } else {
        // Network or server hiccup: keep the session, a reload can recover it
        toast.error('Nem sikerült elérni a szervert. Próbáld meg frissíteni az oldalt.');
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to check if user is a teacher (osztályfőnök)
  const checkIfTeacher = async (userId: number, osztalyId: number): Promise<boolean> => {
    try {
      const osztaly = await apiClient.getOsztaly(osztalyId);
      return osztaly.osztalyfonokok.some(of => of.id === userId);
    } catch (error) {
      console.error('Failed to check teacher status:', error);
      return false;
    }
  };

  const completeSSOLogin = async (ticket: string) => {
    setIsLoading(true);
    try {
      await apiClient.exchangeSSOTicket(ticket);
      if (!(await fetchUserProfile())) {
        throw new Error(PROFILE_LOAD_ERROR);
      }
      await reloadConfig();
    } catch (error) {
      console.error('SSO login failed:', error);
      apiClient.removeToken();
      const url = new URL(window.location.href);
      url.searchParams.set('sso_error', 'sso_exchange_failed');
      window.history.replaceState(null, '', url.toString());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Complete an SSO login if a one-time ticket is present, otherwise restore the session
    const initAuth = async () => {
      const url = new URL(window.location.href);
      const ticket = url.searchParams.get('sso_ticket');
      if (ticket) {
        url.searchParams.delete('sso_ticket');
        window.history.replaceState(null, '', url.toString());
        await completeSSOLogin(ticket);
      } else {
        await fetchUserProfile();
      }
    };

    void initAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      // Call Django login endpoint
      await apiClient.login({ username, password });
      
      // Token is already stored in cookies by apiClient
      // Now fetch the user profile
      if (!(await fetchUserProfile())) throw new Error(PROFILE_LOAD_ERROR);
      
      // Reload frontend config after successful login
      await reloadConfig();
    } catch (error) {
      console.error('Login failed:', error);
      
      // Check if the error is 401 (unauthorized) and username looks like an email
      const isUnauthorized = (error as { status?: number })?.status === 401;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isEmailFormat = emailRegex.test(username);
      
      if (isUnauthorized && isEmailFormat) {
        try {
          // Extract username part before @ and retry
          const extractedUsername = username.split('@')[0];
          await apiClient.login({ username: extractedUsername, password });
          
          // Token is already stored in cookies by apiClient
          // Now fetch the user profile
          if (!(await fetchUserProfile())) throw new Error(PROFILE_LOAD_ERROR);
          
          // Reload frontend config after successful login
          await reloadConfig();
          return; // Success on retry
        } catch (retryError) {
          console.error('Login retry failed:', retryError);
          // Throw the retry error (this will be the final error shown to user)
          throw retryError;
        }
      } else {
        // Not an email format or different error, throw original error
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiClient.logout();
    setUser(null);
    
    // Reset frontend config to defaults on logout
    resetConfig();
  };

  const loginWithPasskey = async (username?: string) => {
    setIsLoading(true);
    try {
      await authenticateWithPasskey(username);
      if (!(await fetchUserProfile())) throw new Error(PROFILE_LOAD_ERROR);
      await reloadConfig();
    } catch (error) {
      console.error('Passkey login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    await fetchUserProfile();
  };

  return (
    <RoleContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        loginWithPasskey,
        logout,
        isLoading,
        refreshProfile,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
