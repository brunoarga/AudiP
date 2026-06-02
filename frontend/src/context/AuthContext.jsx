import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, getMe } from '../api/api';

const AuthContext = createContext(null);

function base64UrlDecode(str) {
  try {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(str);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => localStorage.getItem('user'));
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [roles, setRoles] = useState([]);

  const fetchMe = async () => {
    try {
      const res = await getMe();
      setRoles(res.data.roles || []);
    } catch {
      logout();
    }
  };

  useEffect(() => {
    if (token) {
      fetchMe();
    }
  }, [token]);

  const loginUser = async (username, password) => {
    const res = await apiLogin({ username, password });
    const jwt = res.data.jwt;
    localStorage.setItem('token', jwt);
    localStorage.setItem('user', username);
    setToken(jwt);
    setUser(username);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setRoles([]);
  };

  const isAdmin = roles.includes('ROLE_ADMIN');

  return (
    <AuthContext.Provider value={{ user, token, roles, isAdmin, loginUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
