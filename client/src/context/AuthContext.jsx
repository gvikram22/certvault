
import {createContext, useContext, useState, useEffect,} from 'react';

import api, {setApiAccessToken,setAuthFailureHandler,refreshAccessToken,} from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session when the application opens
  useEffect(() => {
    let active = true;

    setAuthFailureHandler(() => {
      setUser(null);
      setAccessToken(null);
      setApiAccessToken(null);
    });

    const restoreSession = async () => {
      try {
        const data = await refreshAccessToken();

        if (active) {
          setUser(data.user);
          setAccessToken(data.accessToken);
        }
      } catch (error) {
        if (active) {
          setUser(null);
          setAccessToken(null);
          setApiAccessToken(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
      setAuthFailureHandler(null);
    };
  }, []);

  // Register
  const register = async (formData) => {
    const response = await api.post('/auth/register', formData);

    setUser(response.data.user);
    setAccessToken(response.data.accessToken);
    setApiAccessToken(response.data.accessToken);

    return response.data;
  };

  // Login
  const login = async (formData) => {
    const response = await api.post('/auth/login', formData);

    setUser(response.data.user);
    setAccessToken(response.data.accessToken);
    setApiAccessToken(response.data.accessToken);

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setAccessToken(null);
      setApiAccessToken(null);
    }
  };

  const value = {
    user,
    accessToken,
    loading,
    setLoading,
    register,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};
