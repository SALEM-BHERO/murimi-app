import React, { createContext, useContext, useState, useEffect } from 'react';
import { getToken, getUser, saveToken, saveUser, clearStorage } from '../services/storage';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [detectionHistory, setDetectionHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved auth state on app start
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const savedToken = await getToken();
        const savedUser = await getUser();
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(savedUser);
        }
      } catch (e) {
        console.warn('Failed to load auth state:', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadAuth();
  }, []);

  const login = async (tokenValue, userData) => {
    setToken(tokenValue);
    setUser(userData);
    await saveToken(tokenValue);
    await saveUser(userData);
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    setDetectionHistory([]);
    await clearStorage();
  };

  const value = {
    user,
    setUser,
    token,
    isLoading,
    login,
    logout,
    detectionHistory,
    setDetectionHistory
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
};
