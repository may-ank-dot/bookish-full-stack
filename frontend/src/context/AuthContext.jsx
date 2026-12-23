import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/bookissApi';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('bookiss_token'));
  const [role, setRole] = useState(() => localStorage.getItem('bookiss_role')); // "Client" | "Company"

  const saveSession = (newToken, newRole) => {
    localStorage.setItem('bookiss_token', newToken);
    localStorage.setItem('bookiss_role', newRole);
    setToken(newToken);
    setRole(newRole);
  };

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    saveSession(res.data.token, res.data.role);
    return res.data;
  };

  const registerClient = async (payload) => {
    const res = await authApi.registerClient(payload);
    saveSession(res.data.token, res.data.role);
    return res.data;
  };

  const registerCompany = async (payload) => {
    const res = await authApi.registerCompany(payload);
    saveSession(res.data.token, res.data.role);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('bookiss_token');
    localStorage.removeItem('bookiss_role');
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        role,
        isAuthenticated: Boolean(token),
        isClient: role === 'Client',
        isCompany: role === 'Company',
        login,
        registerClient,
        registerCompany,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);