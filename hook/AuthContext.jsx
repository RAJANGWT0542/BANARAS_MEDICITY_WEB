import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { allBranches, getAssignedDepartmentListApi, loginApi, logoutApi } from '../Api/hrms';
import { getDeviceInfo } from '../src/utils/deviceInfo';
import Swal from 'sweetalert2';

const AuthContext = createContext(null);

export const isAdminUser = (userData) => {
  const role = userData?.RoleName ?? userData?.roleName ?? userData?.role;
  const normalizedRole = String(role).trim().toLowerCase();
  return normalizedRole === 'admin' || normalizedRole === 'super admin';
};

// Get Current Month Date Range
const getCurrentMonthDateRange = () => {
  const now = new Date();

  // First day of current month
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  // Last day of current month
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // Format YYYY-MM-DD
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  return {
    fromDate: formatDate(firstDay),
    toDate: formatDate(lastDay),
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ipAddress, setIpAddress] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [profileData, setProfileData] = useState(null);
  const [allEmployees, setAllEmployees] = useState([]);
  const [download, setDownload] = useState(false);
  const [downloadExcel, setDownloadExcel] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [attendanceMonth, setAttendanceMonth] = useState(new Date().getMonth() + 1);
  const [attendanceYear, setAttendanceYear] = useState(new Date().getFullYear());
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [isMultiDepartmentMode, setIsMultiDepartmentMode] = useState(false);
  const [latitude, setLatitude] = useState(25.150952);
  const [longitude, setLongitude] = useState(75.852353);

  const selectedDepartmentIds = useMemo(() => {
    if (!Array.isArray(selectedDepartments) || selectedDepartments.length === 0) {
      return null;
    }
    const ids = selectedDepartments
      .map((d) => d?.DepartmentId ?? d?.departmentId)
      .filter((id) => id != null && String(id).trim() !== '')
      .map((id) => String(id));
    return ids.length > 0 ? ids.join(',') : null;
  }, [selectedDepartments]);

  const selectedDepartment = useMemo(() => {
    if (!Array.isArray(selectedDepartments) || selectedDepartments.length === 0) {
      return null;
    }
    if (selectedDepartments.length === 1) {
      return selectedDepartments[0];
    }
    return {
      DepartmentId: selectedDepartments
        .map((d) => d?.DepartmentId ?? d?.departmentId)
        .filter((id) => id != null)
        .join(','),
      DepartmentName: selectedDepartments
        .map((d) => d?.DepartmentName ?? d?.departmentName)
        .filter(Boolean)
        .join(', '),
      DepartmentShortName: `${selectedDepartments.length} Depts`,
      isMulti: true,
      departments: selectedDepartments,
    };
  }, [selectedDepartments]);

  const setSelectedDepartment = useCallback((val) => {
    if (!val) {
      setSelectedDepartments([]);
    } else if (Array.isArray(val)) {
      setSelectedDepartments(val.filter(Boolean));
    } else if (val?.isMulti && Array.isArray(val.departments)) {
      setSelectedDepartments(val.departments);
    } else {
      setSelectedDepartments([val]);
    }
  }, []);
  const [globalSearch, setGlobalSearch] = useState(null);
  // const [hospitalName,setHospitalName] = useState("R.D Memorial Hospital")
  const [hospitalName, setHospitalName] = useState('Sudha Medical college And Hospital');
  const [withoutTime, setWithoutTime] = useState(false);

  // Branch Selection states (All branches selected by default when navigating dashboard)
  const [allBranchesList, setAllBranchesList] = useState([]);
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [branchesLoaded, setBranchesLoaded] = useState(false);

  const selectedBranchIds = useMemo(() => {
    if (!Array.isArray(selectedBranches) || selectedBranches.length === 0) {
      return null;
    }
    const ids = selectedBranches
      .map((b) => b?.BranchId ?? b?.branchId)
      .filter((id) => id != null && String(id).trim() !== '')
      .map((id) => String(id));
    return ids.length > 0 ? ids.join(',') : null;
  }, [selectedBranches]);

  const fetchCompanyBranches = useCallback(
    async (companyId = user?.CompanyId) => {
      const compId = companyId || user?.CompanyId;
      if (!compId) {
        setAllBranchesList([]);
        setSelectedBranches([]);
        setBranchesLoaded(false);
        return [];
      }

      setLoadingBranches(true);
      try {
        const res = await allBranches({ companyId: Number(compId) });
        const raw = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
        const list = Array.isArray(raw) ? raw : [];
        setAllBranchesList(list);
        setSelectedBranches((prev) => (Array.isArray(prev) && prev.length > 0 ? prev : list));
        setBranchesLoaded(true);
        return list;
      } catch (error) {
        console.error('Error fetching company branches:', error);
        setAllBranchesList([]);
        setBranchesLoaded(true);
        return [];
      } finally {
        setLoadingBranches(false);
      }
    },
    [user?.CompanyId]
  );

  // Assigned Department states
  const [assignedDepartments, setAssignedDepartments] = useState([]);
  const [allAssignedDepartmentData, setAllAssignedDepartmentData] = useState([]);
  const [loadingAssignedDepts, setLoadingAssignedDepts] = useState(false);
  const [assignedDeptsLoaded, setAssignedDeptsLoaded] = useState(false);

  const assignedDepartmentIds = useMemo(() => {
    const role = user?.RoleName ?? user?.roleName ?? '';
    const isAdmin = String(role).trim().toLowerCase() === 'admin';
    if (!isAdmin) return null;

    const list =
      Array.isArray(assignedDepartments) && assignedDepartments.length > 0
        ? assignedDepartments
        : Array.isArray(allAssignedDepartmentData)
          ? allAssignedDepartmentData.filter(
              (item) =>
                item.IsAssigned === true ||
                item.IsAssigned === 1 ||
                item.IsAssigned === 'true' ||
                item.IsAssigned === '1'
            )
          : [];

    const ids = list
      .map((item) => item.DepartmentId ?? item.departmentId)
      .filter((id) => id != null && String(id).trim() !== '')
      .map((id) => String(id));

    return ids.length > 0 ? ids.join(',') : null;
  }, [user?.RoleName, user?.roleName, assignedDepartments, allAssignedDepartmentData]);

  const refreshApp = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const [deviceInfo, setDeviceInfo] = useState({
    ipAddress: '',
    deviceName: '',
    deviceType: '',
    browserName: '',
    operatingSystem: '',
  });

  // Current Month Date Range
  const [dateRange, setDateRange] = useState(getCurrentMonthDateRange());

  // Device Information
  useEffect(() => {
    getdeviceInfoData();
  }, []);

  const fetchAssignDepartmentApi = async (employeeId = user?.EmployeeId) => {
    const empId = employeeId || user?.EmployeeId;
    if (!empId) {
      setAssignedDepartments([]);
      setAllAssignedDepartmentData([]);
      setAssignedDeptsLoaded(false);
      return [];
    }

    setLoadingAssignedDepts(true);
    try {
      const response = await getAssignedDepartmentListApi(empId);
      console.log('all assign department:', response);

      let list = response?.data ?? response;
      if (list && !Array.isArray(list) && Array.isArray(list.data)) {
        list = list.data;
      }
      const deptList = Array.isArray(list) ? list : [];

      setAllAssignedDepartmentData(deptList);

      const assignedOnly = deptList.filter(
        (d) =>
          d.IsAssigned === true ||
          d.IsAssigned === 1 ||
          d.IsAssigned === 'true' ||
          d.IsAssigned === '1'
      );
      setAssignedDepartments(assignedOnly);
      setAssignedDeptsLoaded(true);

      return assignedOnly;
    } catch (error) {
      console.error('Error fetching assigned departments:', error);
      setAssignedDepartments([]);
      setAllAssignedDepartmentData([]);
      setAssignedDeptsLoaded(true);
      return [];
    } finally {
      setLoadingAssignedDepts(false);
    }
  };

  // Fetch Assigned Departments when user is Admin and user.EmployeeId is available
  useEffect(() => {
    const role = user?.RoleName ?? user?.roleName ?? '';
    const isAdmin = String(role).trim().toLowerCase() === 'admin';

    if (isAdmin && user?.EmployeeId) {
      fetchAssignDepartmentApi(user.EmployeeId);
    } else {
      setAssignedDepartments([]);
      setAllAssignedDepartmentData([]);
      if (user) {
        setAssignedDeptsLoaded(true);
      }
    }
  }, [user?.EmployeeId, user?.RoleName, user?.roleName]);

  // Fetch Company Branches when user.CompanyId is available
  useEffect(() => {
    if (user?.CompanyId) {
      fetchCompanyBranches(user.CompanyId);
    } else {
      setAllBranchesList([]);
      setSelectedBranches([]);
      setBranchesLoaded(false);
    }
  }, [user?.CompanyId, fetchCompanyBranches]);

  // console.log("login user:", user)
  const getdeviceInfoData = async () => {
    try {
      const deviceInfo = await getDeviceInfo();

      console.log('Device Info:', deviceInfo);

      setIpAddress(deviceInfo.ipAddress);
      setDeviceInfo(deviceInfo);
    } catch (error) {
      console.error('Device Info Error:', error);
    }
  };

  // Restore Login Session
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);

        if (isAdminUser(parsedUser)) {
          setToken(savedToken);
          setUser(parsedUser);
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('Invalid saved user:', error);

        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const persistLoginSession = (response) => {
    if (response?.status !== 1 || !isAdminUser(response.data)) {
      return false;
    }

    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.data));
    localStorage.removeItem('kaizen_token');
    setToken(response.token);
    setUser(response.data);
    return true;
  };

  // Login
  const login = async (loginData) => {
    try {
      const requestData = {
        ...loginData,
        ipAddress: deviceInfo.ipAddress,
        deviceName: deviceInfo.deviceName,
        deviceType: deviceInfo.deviceType,
        browserName: deviceInfo.browserName,
        operatingSystem: deviceInfo.operatingSystem,
      };
      console.log('Login Request:', requestData);
      const response = await loginApi(requestData);
      console.log('Login Response:', response);
      if (response?.status === 1) {
        const sessionSaved = persistLoginSession(response);
        if (sessionSaved) {
          console.log('Token saved:', response.token);
          console.log('User saved:', response.data);
        }
      }

      return response;
    } catch (error) {
      console.error('Login Error:', error.response?.data || error.message);

      throw error;
    }
  };

  // Logout
  const logout = async (userId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will be logged out of your account.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-lg',
        confirmButton: 'px-4 py-2 text-sm font-medium',
        cancelButton: 'px-4 py-2 text-sm font-medium',
      },
    });

    if (result.isConfirmed) {
      // Show loading SweetAlert while logging out
      Swal.fire({
        title: 'Please wait...',
        text: 'Logging out of your account',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const payload = { userId: userId };
      try {
        const response = await logoutApi(payload);
        // console.log("Logout Response:", response);
        await Swal.fire({
          title: response?.status ? 'Logged Out!' : 'Logout Failed',
          text: response?.message || 'Logout process completed.',
          icon: response?.status ? 'success' : 'error',
          timer: 2000, // auto close after 2 seconds
          timerProgressBar: true,
          showConfirmButton: false,
        });
        if (response?.status) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
          setAssignedDepartments([]);
          setAllAssignedDepartmentData([]);
          setAssignedDeptsLoaded(false);
          setSelectedDepartments([]);
          setIsMultiDepartmentMode(false);
          setAllBranchesList([]);
          setSelectedBranches([]);
          setBranchesLoaded(false);
        }

        return response;
      } catch (error) {
        console.error('Logout Error:', error.response?.data || error.message);
        await Swal.fire({
          title: 'Logout Failed',
          text:
            error.response?.data?.message || error.message || 'Failed to logout. Please try again.',
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'OK',
        });

        return null;
      }
    }
  };

  // Authentication State
  const isAuthenticated = !!token;

  // Context
  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,

        login,
        persistLoginSession,
        isAdminUser,
        logout,

        // Date Range
        dateRange,
        setDateRange,
        fromDate: dateRange.fromDate,
        toDate: dateRange.toDate,

        // Global refresh
        refreshKey,
        refreshApp,
        profileData,
        setProfileData,
        allEmployees,
        setAllEmployees,
        download,
        setDownload,
        downloadExcel,
        setDownloadExcel,
        isDownloading,
        setIsDownloading,
        attendanceMonth,
        setAttendanceMonth,
        attendanceYear,
        setAttendanceYear,
        selectedDepartment,
        setSelectedDepartment,
        selectedDepartments,
        setSelectedDepartments,
        selectedDepartmentIds,
        isMultiDepartmentMode,
        setIsMultiDepartmentMode,
        globalSearch,
        setGlobalSearch,
        hospitalName,
        withoutTime,
        setWithoutTime,

        // Assigned Department Data & Actions
        assignedDepartments,
        setAssignedDepartments,
        allAssignedDepartmentData,
        setAllAssignedDepartmentData,
        assignedDepartmentIds,
        loadingAssignedDepts,
        assignedDeptsLoaded,
        fetchAssignDepartmentApi,

        // Branch Data & Actions
        allBranchesList,
        selectedBranches,
        setSelectedBranches,
        selectedBranchIds,
        loadingBranches,
        branchesLoaded,
        fetchCompanyBranches,
        latitude,
        setLatitude,
        longitude,
        setLongitude,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};
