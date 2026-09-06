import React, { useEffect, useState } from 'react';
import { getEmployeeBirthdayByYearApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import GlobalLoader from '../../components/GlobalLoader';

function EmployeeBirthday() {
    const { user } = useAuth();
    const companyId = user?.CompanyId;
    const branchId = user?.BranchId;
    const [dashboardData, setDashboardData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
        getEmployeeDetails();
    }, [companyId, branchId]);

    const getEmployeeDetails = async () => {
        try {
            setLoading(true);
            const response = await getEmployeeBirthdayByYearApi(companyId, branchId);
            // console.log("Employee Details birthday:", response);
            if (response?.status === true && response?.data) {
                setDashboardData(response.data);
            }
        } catch (error) {
            console.error("Error fetching employee details:", error);
        } finally {
            setLoading(false);
        }
    };

    // Get current month's birthdays
    const getCurrentMonthBirthdays = () => {
        const currentMonth = new Date().getMonth() + 1;
        return dashboardData.filter(emp => emp.BirthMonth === currentMonth);
    };

    // Get upcoming birthdays (next 30 days)
    const getUpcomingBirthdays = () => {
        const today = new Date();
        const todayMonth = today.getMonth() + 1;
        const todayDay = today.getDate();

        return dashboardData.filter(emp => {
            const birthMonth = emp.BirthMonth;
            const birthDay = emp.BirthDay;

            // Calculate days until birthday
            let daysUntil;
            if (birthMonth > todayMonth || (birthMonth === todayMonth && birthDay >= todayDay)) {
                const birthDate = new Date(today.getFullYear(), birthMonth - 1, birthDay);
                daysUntil = Math.ceil((birthDate - today) / (1000 * 60 * 60 * 24));
            } else {
                const birthDate = new Date(today.getFullYear() + 1, birthMonth - 1, birthDay);
                daysUntil = Math.ceil((birthDate - today) / (1000 * 60 * 60 * 24));
            }
            return daysUntil <= 30 && daysUntil >= 0;
        }).sort((a, b) => {
            const aDays = getDaysUntilBirthday(a.BirthMonth, a.BirthDay);
            const bDays = getDaysUntilBirthday(b.BirthMonth, b.BirthDay);
            return aDays - bDays;
        });
    };

    // Get days until birthday
    const getDaysUntilBirthday = (birthMonth, birthDay) => {
        const today = new Date();
        const todayMonth = today.getMonth() + 1;
        const todayDay = today.getDate();

        if (birthMonth > todayMonth || (birthMonth === todayMonth && birthDay >= todayDay)) {
            const birthDate = new Date(today.getFullYear(), birthMonth - 1, birthDay);
            return Math.ceil((birthDate - today) / (1000 * 60 * 60 * 24));
        } else {
            const birthDate = new Date(today.getFullYear() + 1, birthMonth - 1, birthDay);
            return Math.ceil((birthDate - today) / (1000 * 60 * 60 * 24));
        }
    };

    // Get month name
    const getMonthName = (month) => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return months[month - 1];
    };



    // Get age
    const calculateAge = (dob) => {
        if (!dob) return '';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };



    // Container variants for animation
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 12
            }
        }
    };

    const upcomingBirthdays = getUpcomingBirthdays();

    if (loading) {
        return <GlobalLoader message="Loading birthdays..." />;
    }

    return (
        <>
            {dashboardData.length>0 &&<div className=" mt-3 ">
                {upcomingBirthdays.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="mb-6"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {upcomingBirthdays.slice(0, 6).map((emp, index) => {
                                const daysUntil = getDaysUntilBirthday(emp.BirthMonth, emp.BirthDay);
                                return (
                                    <motion.div
                                        key={emp.EmployeeId}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="bg-white/10 backdrop-blur-sm rounded-xl p-3 flex items-center gap-3"
                                    >
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* Current Month Birthdays List */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="bg-white rounded-2xl shadow-lg overflow-hidden"
                >
                    <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                            📅 All Birthdays
                            <span className="ml-2 text-sm  px-3 py-1 rounded-full">
                                {dashboardData.length} Employees
                            </span>
                        </h2>
                    </div>

                    {dashboardData.length === 0 ? (
                        <div className="text-center py-12">
                            <span className="text-6xl">🎂</span>
                            <p className="text-gray-500 mt-4">No birthdays found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Birthday</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days Until</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {dashboardData.map((emp, index) => {
                                        const daysUntil = getDaysUntilBirthday(emp.BirthMonth, emp.BirthDay);
                                        const isToday = daysUntil === 0;
                                        const isThisMonth = emp.BirthMonth === new Date().getMonth() + 1;

                                        return (
                                            <motion.tr
                                                key={emp.EmployeeId}
                                                variants={itemVariants}
                                                className={`hover:bg-gray-50 transition-colors ${isToday ? 'bg-[#083a6d]/10' : ''}`}
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full ">
                                                            {emp.ProfileImageBase64 ? (
                                                                <img
                                                                    src={`data:${emp.ProfileImageContentType || 'image/jpeg'};base64,${emp.ProfileImageBase64}`}
                                                                    alt={emp.EmployeeName}
                                                                    className="w-10 h-10 rounded-full object-cover"
                                                                />
                                                            ) : (
                                                                <span className="text-white text-sm font-semibold">
                                                                    {emp.EmployeeName?.charAt(0) || '👤'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-800">{emp.EmployeeName}</p>
                                                            <p className="text-xs text-gray-500">{emp.EmployeeCode}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm text-gray-700">
                                                            {getMonthName(emp.BirthMonth)} {emp.BirthDay}
                                                        </span>
                                                        {isToday && (
                                                            <span className="px-2 py-0.5 bg-pink-100 textColor text-xs rounded-full animate-pulse">
                                                                🎂 Today
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-700">
                                                    {calculateAge(emp.DOB)} years
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-700">
                                                    {emp.DepartmentName || 'N/A'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {daysUntil === 0 ? (
                                                        <span className="textColor font-semibold">Today! 🎉</span>
                                                    ) : daysUntil <= 7 ? (
                                                        <span className="text-orange-500 font-medium">{daysUntil} days ⭐</span>
                                                    ) : (
                                                        <span className="text-gray-500">{daysUntil} days</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${isToday
                                                        ? 'bg-[#083a6d]/20 textColor'
                                                        : isThisMonth
                                                            ? 'bg-purple-100 text-purple-600'
                                                            : 'bg-gray-100 text-gray-500'
                                                        }`}>
                                                        {isToday ? '🎂 Birthday Today' : isThisMonth ? 'This Month' : 'Upcoming'}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>
            </div>}
        </>
    );
}

export default EmployeeBirthday;