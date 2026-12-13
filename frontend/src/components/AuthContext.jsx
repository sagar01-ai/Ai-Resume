import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiUrl, parseApiError } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const authFetch = async (path, options = {}) => {
  try {
    return await fetch(apiUrl(path), options);
  } catch {
    throw new Error('Cannot connect to server. Please ensure the backend is running.');
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await authFetch('/api/auth/me', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data);
          } else if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('token');
            setUser(null);
          }
        } catch (e) {
          console.error('Auth check failed', e);
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    if (!res.ok) throw new Error(await parseApiError(res, 'Login failed'));
    const data = await res.json();

    localStorage.setItem('token', data.access_token);
    setUser({ full_name: data.full_name, email: data.email, domain: data.domain });
    return data;
  };

  const register = async (email, password, full_name) => {
    const res = await authFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password, full_name }),
    });
    if (!res.ok) throw new Error(await parseApiError(res, 'Registration failed'));
    const data = await res.json();

    localStorage.setItem('token', data.access_token);
    setUser({ full_name: data.full_name, email: data.email, domain: data.domain });
    return data;
  };

  const loginWithGoogle = async (googleToken) => {
    const res = await authFetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: googleToken }),
    });
    if (!res.ok) throw new Error(await parseApiError(res, 'Google login failed'));
    const data = await res.json();

    localStorage.setItem('token', data.access_token);
    setUser({ full_name: data.full_name, email: data.email, domain: data.domain });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const getToken = () => localStorage.getItem('token');

  const updateDomain = async (domain) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await authFetch('/api/auth/domain', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ domain }),
    });
    if (!res.ok) throw new Error(await parseApiError(res, 'Failed to update domain'));

    setUser((prev) => ({ ...prev, domain }));
    return res.json();
  };

  return (
    <AuthContext.Provider value={{ user, loading, token: getToken(), login, register, loginWithGoogle, logout, updateDomain }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
