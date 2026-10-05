
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
} from 'react';
import Swal from "sweetalert2";
import { getLogiTimeDetailsApi, userLogoutApi } from '../Api/kaizen';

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
      decoded.role ||
      decoded.Role ||
      decoded.roleName ||
      decoded.RoleName ||
      decoded[
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
      ] ||
      '',

    // Optional: keep other JWT information too
    jti: decoded.jti,
    exp: decoded.exp,
    issuer: decoded.iss,
    audience: decoded.aud,
  };
};


const getTodayDateRange = () => {
    const now = new Date();

    const formatDate = (date) => {
        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const today = formatDate(now);

    return {
        fromDate: today,
        toDate: today,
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
  const [Kuser, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loginUserData, setLoginUserData] = useState(null)
  const [globalSearch,setGlobalSearch] = useState(null)
  const [adminAllow,setAdminAllow] = useState(false)
  const [searchFields, setSearchFields] = useState([]);
  const [pathData,setPathData] = useState([])
  const [dateRange, setDateRange] = useState(
    getTodayDateRange()
  );


  const refreshApp = () => {
    setRefreshKey((prev) => prev + 1);
  };


  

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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Logout

  const logout = async () => {
  try {
    // 1. Confirm logout
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
    });

    // User clicked Cancel
    if (!result.isConfirmed) {
      return;
    }

    // Show loading SweetAlert while logging out
    Swal.fire({
      title: "Please wait...",
      text: "Logging out of your account",
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    // 2. Get today's login session
    const loginSession = await getLogiTimeDetailsApi();

    console.log("Login session:", loginSession);

    // 3. Get attendance/session ID
    const attendanceId = loginSession?.data?.id;

    if (!attendanceId) {
      await Swal.fire({
        title: "Logout Failed",
        text: "No active login session found.",
        icon: "error",
        confirmButtonColor: "#d33",
      });

      return;
    }

    console.log("Attendance ID:", attendanceId);

    // 4. Call logout API with the ID
    await userLogoutApi(attendanceId);

    // 5. Clear authentication
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);

    // 6. Remove token
    localStorage.removeItem("kaizen_token");

    // 7. Success message
    await Swal.fire({
      title: "Logged Out!",
      text: "You have been logged out successfully.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });

  } catch (error) {
    console.error("Logout error:", error);

    Swal.fire({
      title: "Logout Failed",
      text:
        error?.response?.data?.message ||
        "Something went wrong while logging out.",
      icon: "error",
      confirmButtonColor: "#d33",
    });
  }
};




  const userRole = (
    Kuser?.role ||
    loginUserData?.role ||
    loginUserData?.roleName ||
    ''
  ).toString();

  const isAdmin = Boolean(userRole && userRole.toLowerCase() === 'admin');
  const isClient = Boolean(userRole && userRole.toLowerCase() === 'client');
  const isUser = !isAdmin && !isClient;

  const value = {
    Kuser,
    token,
    isAuthenticated,
    loading,
    login,
    logout,
    refreshKey, refreshApp,
    loginUserData, setLoginUserData,
    dateRange,
    setDateRange,
    todayFromDate: dateRange.fromDate,
    todayToDate: dateRange.toDate,
    globalSearch, setGlobalSearch,
    isAdmin,
    isClient,
    isUser,
    userRole,
    adminAllow,setAdminAllow,
     searchFields,
    setSearchFields,
    pathData,setPathData
  };

  return (
    <KAuthContext.Provider value={value}>
      {children}
    </KAuthContext.Provider>
  );
};

export default KAuthContext;

