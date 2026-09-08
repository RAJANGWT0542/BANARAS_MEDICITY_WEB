
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
} from 'react';

// Decode JWT
const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];

    const base64 = base64Url
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(
          (c) =>
            '%' +
            ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        )
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

// Convert JWT claims into user object
const getUserFromToken = (token) => {
  const decoded = decodeToken(token);

  if (!decoded) {
    return null;
  }

  return {
    id:
      decoded.sub ||
      decoded[
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
      ],

    name:
      decoded[
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
      ],

    email:
      decoded[
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
      ] || decoded.sub,

    role:
      decoded[
        'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
      ],

    // Optional: keep other JWT information too
    jti: decoded.jti,
    exp: decoded.exp,
    issuer: decoded.iss,
    audience: decoded.aud,
  };
};

const KAuthContext = createContext();

export const useKAuth = () => {
  const context = useContext(KAuthContext);

  if (!context) {
    throw new Error('useKAuth must be used within a KAuthProvider');
  }

  return context;
};

export const KAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check token when application starts
  useEffect(() => {
    const storedToken = localStorage.getItem('kaizen_token');

    if (storedToken) {
      const userData = getUserFromToken(storedToken);

      if (userData) {
        setUser(userData);
        setToken(storedToken);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('kaizen_token');
      }
    }

    setLoading(false);
  }, []);

  // Login
  const login = (authToken) => {
    if (!authToken) {
      return;
    }

    const userData = getUserFromToken(authToken);

    if (!userData) {
      console.error('Invalid token');
      return;
    }

    console.log('Decoded User:', userData);

    setUser(userData);
    setToken(authToken);
    setIsAuthenticated(true);

    localStorage.setItem('kaizen_token', authToken);
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);

    localStorage.removeItem('kaizen_token');
  };

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    logout,
  };

  return (
    <KAuthContext.Provider value={value}>
      {children}
    </KAuthContext.Provider>
  );
};

export default KAuthContext;

