import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      const token = await AsyncStorage.getItem('userToken');
      const role = await AsyncStorage.getItem('userRole');
      setUserToken(token);
      setUserRole(role);
      setIsLoading(false);
    };
    loadSession();
  }, []);

  const login = async (email, password) => {
    const res = await apiClient.post('/api/auth/login', { email, password });
    const { token, role } = res.data;
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userRole', role);
    setUserToken(token);
    setUserRole(role);
  };

  const registerClient = async (formData) => {
    const res = await apiClient.post('/api/auth/register', formData);
    const { token, role } = res.data;
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userRole', role);
    setUserToken(token);
    setUserRole(role);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userRole');
    setUserToken(null);
    setUserRole(null);
  };

  return (
    <AuthContext.Provider value={{ userToken, userRole, isLoading, login, registerClient, logout }}>
      {children}
    </AuthContext.Provider>
  );
};