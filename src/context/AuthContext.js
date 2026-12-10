import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userCity, setUserCity] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      const token = await AsyncStorage.getItem('userToken');
      const role = await AsyncStorage.getItem('userRole');
      const city = await AsyncStorage.getItem('userCity');
      setUserToken(token);
      setUserRole(role);
      setUserCity(city || '');
      setIsLoading(false);
    };
    loadSession();
  }, []);

  const updateUserCity = async (newCity) => {
    const cleanCity = newCity ? newCity.trim() : '';
    await AsyncStorage.setItem('userCity', cleanCity);
    setUserCity(cleanCity);
  };

  const fetchProfileCity = async (role) => {
    try {
      const endpoint = role?.toUpperCase() === 'COMPANY' ? '/api/companies/me' : '/api/client/profile';
      const profileRes = await apiClient.get(endpoint);
      if (profileRes.data?.city) {
        await updateUserCity(profileRes.data.city);
      }
    } catch (err) {
      console.error('Could not fetch profile city:', err);
    }
  };

  const login = async (email, password) => {
    const res = await apiClient.post('/api/auth/login', { email, password });
    const { token, role } = res.data;
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userRole', role);
    setUserToken(token);
    setUserRole(role);
    await fetchProfileCity(role);
  };

  const registerClient = async (formData) => {
    const res = await apiClient.post('/api/auth/register', formData);
    const { token, role } = res.data;
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userRole', role);
    setUserToken(token);
    setUserRole(role);
    if (formData.city) await updateUserCity(formData.city);
  };

  const registerCompany = async (formData) => {
    const res = await apiClient.post('/api/auth/register-company', formData);
    const { token, role } = res.data;
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userRole', role);
    setUserToken(token);
    setUserRole(role);
    if (formData.city) await updateUserCity(formData.city);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['userToken', 'userRole', 'userCity']);
    setUserToken(null);
    setUserRole(null);
    setUserCity('');
  };

  return (
    <AuthContext.Provider
      value={{
        userToken,
        userRole,
        userCity,
        isLoading,
        login,
        registerClient,
        registerCompany,
        updateUserCity,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
