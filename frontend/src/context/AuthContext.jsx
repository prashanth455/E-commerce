import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('nexamart_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('nexamart_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('nexamart_token')));

  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem('nexamart_token', newToken);
    localStorage.setItem('nexamart_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nexamart_token');
    localStorage.removeItem('nexamart_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (active && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('nexamart_user', JSON.stringify(res.data.user));
        }
      } catch {
        if (active) logout();
      } finally {
        if (active) setLoading(false);
      }
    }
    verify();
    return () => { active = false; };
  }, [token, logout]);

  const login = async (role, email, password) => {
    const res = await api.post(`/auth/${role}/login`, { email, password });
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const registerCustomer = async (payload) => {
    const res = await api.post('/auth/customer/register', payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const registerSeller = async (payload) => {
    const res = await api.post('/auth/seller/register', payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
        registerCustomer,
        registerSeller,
        updateUser: (u) => {
          setUser(u);
          localStorage.setItem('nexamart_user', JSON.stringify(u));
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
