import { useState, useEffect } from 'react';

interface User {
  id: string;
  username: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  expiresAt: number | null;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>(() => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token'),
    expiresAt: parseInt(localStorage.getItem('tokenExpires') || '0')
  }));

  const login = async (username: string, password: string) => {
    try {
      const response = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();
      localStorage.setItem('token', data.token);
  const expiresAt = Date.now() + (24 * 60 * 60 * 1000);
  localStorage.setItem('token', data.token);
  localStorage.setItem('tokenExpires', expiresAt.toString());
  localStorage.setItem('user', JSON.stringify(data.user));
  setAuthState({ user: data.user, token: data.token, expiresAt });
      return data;
    } catch (error) {
      throw error;
    }
  };

  const register = async (username: string, password: string) => {
    try {
      const response = await fetch('http://localhost:4000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      const data = await response.json();
      localStorage.setItem('token', data.token);
  const expiresAt = Date.now() + (24 * 60 * 60 * 1000);
  localStorage.setItem('token', data.token);
  localStorage.setItem('tokenExpires', expiresAt.toString());
  localStorage.setItem('user', JSON.stringify(data.user));
  setAuthState({ user: data.user, token: data.token, expiresAt });
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenExpires');
    setAuthState({ user: null, token: null, expiresAt: null });
  };

  // Auto refresh token if it's about to expire
  useEffect(() => {
    if (authState.token && authState.expiresAt) {
      const timeUntilExpiry = authState.expiresAt - Date.now();
      if (timeUntilExpiry < 24 * 60 * 60 * 1000) { // Less than 1 day
        const refreshTimer = setTimeout(async () => {
          try {
            const response = await fetch('http://localhost:4000/api/auth/refresh', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${authState.token}`
              }
            });
            if (response.ok) {
              const data = await response.json();
              const newExpiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000);
              localStorage.setItem('token', data.token);
              localStorage.setItem('tokenExpires', newExpiresAt.toString());
              setAuthState(prev => ({
                ...prev,
                token: data.token,
                expiresAt: newExpiresAt
              }));
            }
          } catch (error) {
            console.error('Failed to refresh token:', error);
          }
        }, Math.max(0, timeUntilExpiry - 60000)); // Refresh 1 minute before expiry
        
        return () => clearTimeout(refreshTimer);
      }
    }
  }, [authState.token, authState.expiresAt]);

  const getAuthHeaders = () => {
    return authState.token
      ? { Authorization: `Bearer ${authState.token}` }
      : {};
  };

  return {
    user: authState.user,
    token: authState.token,
    login,
    register,
    logout,
    getAuthHeaders,
    isAuthenticated: !!authState.token,
  };
};

// Non-hook helper for non-React code (services) to get auth headers from localStorage
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};