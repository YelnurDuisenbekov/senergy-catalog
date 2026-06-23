import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { authApi, usersApi } from '../api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'senergy_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(() => usersApi.me().then(setUser), []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setLoading(false); return; }
    usersApi.me().then(setUser).catch(() => localStorage.removeItem(TOKEN_KEY)).finally(() => setLoading(false));
  }, []);

  const login = async (loginName, password) => {
    const { token, user: u } = await authApi.login(loginName, password);
    if (!token || !u?.id) throw new Error('Сервер API недоступен или вернул некорректный ответ');
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
    return u;
  };

  const registerClient = async (body) => {
    const data = await authApi.registerClient(body);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const hasPerm = useCallback((key) => {
    if (!user?.permissions) return false;
    return user.permissions.includes('admin.full') || user.permissions.includes(key);
  }, [user]);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    registerClient,
    logout,
    refreshUser,
    hasPerm,
    isAdmin: user?.role === 'ADMIN' || hasPerm('admin.full'),
    isManager: ['MANAGER', 'EMPLOYEE'].includes(user?.role),
    canClaimLeads: user?.role === 'MANAGER',
    isClient: user?.role === 'CLIENT',
    isCrm: hasPerm('crm.view') || hasPerm('crm.view_all'),
  }), [user, loading, hasPerm, refreshUser, login, registerClient, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth outside provider');
  return ctx;
}
