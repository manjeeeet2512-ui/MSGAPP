/*
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { connectSocket, disconnectSocket } from '../utils/socket';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const initUser = useCallback(async (token) => {
    try {
      localStorage.setItem('connectx_token', token);
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      connectSocket(token);
    } catch {
      localStorage.removeItem('connectx_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('connectx_token');
    if (token) {
      initUser(token);
    } else {
      setLoading(false);
    }
  }, [initUser]);

  const loginWithGoogle = async (credential) => {
    try {
      const { data } = await api.post('/auth/google', { credential });
      if (data.success) {
        await initUser(data.token);
        toast.success(`Welcome back, ${data.user.name}!`);
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    localStorage.removeItem('connectx_token');
    disconnectSocket();
    setUser(null);
    toast.success('Logged out');
  };

  const updateUser = (updates) => setUser((prev) => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
*/
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { connectSocket, disconnectSocket } from '../utils/socket';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const initUser = useCallback(async (token) => {
    try {
      localStorage.setItem('connectx_token', token);
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      connectSocket(token);
    } catch {
      localStorage.removeItem('connectx_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('connectx_token');
    if (token) {
      initUser(token);
    } else {
      setLoading(false);
    }
  }, [initUser]);

  const loginWithGoogle = async (credential) => {
    try {
      console.log('Sending credential to backend...');
      console.log('API URL:', process.env.REACT_APP_API_URL);

      const { data } = await api.post('/auth/google', { credential });

      if (data.success) {
        await initUser(data.token);
        toast.success(`Welcome, ${data.user.name}!`);
        return true;
      } else {
        toast.error(data.message || 'Login failed');
        return false;
      }
    } catch (err) {
      console.error('Login error:', err);
      const msg = err.response?.data?.message || err.message || 'Login failed';
      toast.error(msg);
      return false;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    localStorage.removeItem('connectx_token');
    disconnectSocket();
    setUser(null);
    toast.success('Logged out');
  };

  const updateUser = (updates) => setUser((prev) => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};