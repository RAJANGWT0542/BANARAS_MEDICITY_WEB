import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { loginApi, logoutApi } from "../Api/hrms";
import { getDeviceInfo } from "../src/utils/deviceInfo";
import Swal from "sweetalert2";

const AuthContext = createContext(null);

export const isAdminUser = (userData) => {
    const role = userData?.RoleName ?? userData?.roleName ?? userData?.role;
    return String(role).trim().toLowerCase() === "admin";
};

// Get Current Month Date Range
const getCurrentMonthDateRange = () => {
    const now = new Date();

    // First day of current month
    const firstDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
    );

    // Last day of current month
    const lastDay = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
    );

    // Format YYYY-MM-DD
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
    const [profileData, setProfileData] = useState(null)
    const [allEmployees, setAllEmployees] = useState([])


    const refreshApp = () => {
        setRefreshKey((prev) => prev + 1);
    };


    const [deviceInfo, setDeviceInfo] = useState({
        ipAddress: "",
        deviceName: "",
        deviceType: "",
        browserName: "",
        operatingSystem: "",
    });

    // Current Month Date Range
    const [dateRange, setDateRange] = useState(
        getCurrentMonthDateRange()
    );

    // Device Information
    useEffect(() => {
        getdeviceInfoData();
    }, []);

    // console.log("login user:", user)
    const getdeviceInfoData = async () => {
        try {
            const deviceInfo = await getDeviceInfo();

            console.log("Device Info:", deviceInfo);


            setIpAddress(deviceInfo.ipAddress);
            setDeviceInfo(deviceInfo);
        } catch (error) {
            console.error("Device Info Error:", error);
        }
    };

    // Restore Login Session
    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");
        if (savedToken && savedUser) {
            try {
                const parsedUser = JSON.parse(savedUser);

                if (isAdminUser(parsedUser)) {
                    setToken(savedToken);
                    setUser(parsedUser);
                } else {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                }
            } catch (error) {
                console.error(
                    "Invalid saved user:",
                    error
                );

                localStorage.removeItem("user");
            }
        }
        setLoading(false);
    }, []);

    const persistLoginSession = (response) => {
        if (response?.status !== 1 || !isAdminUser(response.data)) {
            return false;
        }

        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.data));
        localStorage.removeItem("kaizen_token");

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
            console.log("Login Request:",requestData );
            const response = await loginApi( requestData );
            console.log(
                "Login Response:",
                response
            );

            if (response?.status === 1) {
                const sessionSaved = persistLoginSession(response);

                if (sessionSaved) {
                    console.log(
                        "Token saved:",
                        response.token
                    );

                    console.log(
                        "User saved:",
                        response.data
                    );
                }
            }

            return response;
        } catch (error) {
            console.error(
                "Login Error:",
                error.response?.data ||
                error.message
            );

            throw error;
        }
    };

    // Logout
    const logout = async (userId) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You will be logged out of your account.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, logout",
            cancelButtonText: "Cancel",
            reverseButtons: true,
            customClass: {
                popup: "rounded-lg",
                confirmButton: "px-4 py-2 text-sm font-medium",
                cancelButton: "px-4 py-2 text-sm font-medium",
            },
        });

        // Handle Cancel
        if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
            await Swal.fire({
                title: "Cancelled",
                text: "Logout process has been cancelled successfully.",
                icon: "success",
                confirmButtonColor: "#3085d6",
                confirmButtonText: "OK",
                timer: 3000,
                timerProgressBar: true,
            });
            return null;
        }

        // Handle Yes - Show loading dialog
        if (result.isConfirmed) {
            const payload = { userId: userId };
            console.log("Payload", payload)
            // Swal.fire({
            //     title: "Please wait...",
            //     text: "Logging you out of your account.",
            //     allowOutsideClick: false,
            //     allowEscapeKey: false,
            //     showConfirmButton: false,
            //     didOpen: () => {
            //         Swal.showLoading();
            //     },
            // });

            try {

                const response = await logoutApi(payload);
                console.log("Logout Response:", response);

                // Close the loading dialog
                Swal.close();

                // Show success/error dialog
                await Swal.fire({
                    title: response?.status ? "Logged Out!" : "Logout Failed",
                    text: response?.message || "Logout process completed.",
                    icon: response?.status ? "success" : "error",
                    timer: 2000, // auto close after 2 seconds
                    timerProgressBar: true,
                    showConfirmButton: false,
                });

                // Only clear everything if logout was successful
                if (response?.status) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    setToken(null);
                    setUser(null);
                }

                return response;

            } catch (error) {
                console.error("Logout Error:", error.response?.data || error.message);

                // Close the loading dialog
                Swal.close();

                // Show error dialog
                await Swal.fire({
                    title: "Logout Failed",
                    text: error.response?.data?.message || error.message || "Failed to logout. Please try again.",
                    icon: "error",
                    confirmButtonColor: "#3085d6",
                    confirmButtonText: "OK",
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
                profileData, setProfileData,
                allEmployees, setAllEmployees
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
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};
