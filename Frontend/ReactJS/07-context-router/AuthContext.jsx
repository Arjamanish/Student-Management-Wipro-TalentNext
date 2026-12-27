import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../09-rest-api-integration/studentApi.js';

const AuthContext = createContext(null);

export const ROLE_LABELS = {
  ACADEMIC_ADVISOR: 'Academic Advisor',
  DEPARTMENT_ADVISOR: 'Department Advisor',
  ADMINISTRATOR: 'Administrator'
};

export function formatAdvisorRole(role) {
  return ROLE_LABELS[role] || 'Academic Advisor';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const profile = await authApi.getSession();
      setUser(profile && profile.email ? profile : null);
      return profile;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (credentialsOrUsername) => {
    if (typeof credentialsOrUsername === 'string') {
      throw new Error('Email and password are required to sign in.');
    }
    const profile = await authApi.login(credentialsOrUsername);
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload) => {
    const profile = await authApi.register(payload);
    setUser(profile);
    return profile;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const updated = await authApi.updateProfile(payload);
    setUser(updated);
    return updated;
  }, []);

  const changePassword = useCallback(async (payload) => {
    return authApi.changePassword(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session state even if session already expired
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loadingSession,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        refreshSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
