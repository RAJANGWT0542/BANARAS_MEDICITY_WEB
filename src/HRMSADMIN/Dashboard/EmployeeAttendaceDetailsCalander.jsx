import React, { useEffect, useState } from 'react';
import { getEmployeeAttendanceDetailsByEmployeeIdApi, getHolidaysByYearApi } from '../../../Api/hrms';
import GlobalLoader from '../../components/GlobalLoader';

function EmployeeAttendaceDetailsCalander({ data }) {
    const [attendanceData, setAttendanceData] = useState(null);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [holidaysList, setHolidaysList] = useState([]);

    console.log("EmployeeAttendaceDetailsCalander data:", data);

    const payload = {
        "employeeId": data?.EmployeeId
    };

    useEffect(() => {
        if (data?.EmployeeId) {
            handleAttendanceDetails();
            getYearlyHolidays();
        }
    }, [data]);

    useEffect(() => {
        // Re-fetch holidays when year changes
        if (data?.EmployeeId) {
            getYearlyHolidays();
        }
    }, [currentDate.getFullYear()]);

    const getYearlyHolidays = async () => {
        const year = currentDate.getFullYear();
        const payload = {
            companyId: data?.CompanyId,
            branchId: data?.BranchId,
            year: year
        };
        try {
            const response = await getHolidaysByYearApi(payload);
            console.log("Holidays Response:", response);
            if (response?.status === 1 && response?.data) {
                setHolidaysList(response.data);
            }
        } catch (error) {
            console.error("Error fetching holidays:", error);
        }
    };

    const handleAttendanceDetails = async () => {
        try {
            setLoading(true);
            const response = await getEmployeeAttendanceDetailsByEmployeeIdApi(payload);
            console.log("Attendance Details:", response);
            if (response?.data) {
                setAttendanceData(response.data);
            }
        } catch (error) {
            console.error("Error fetching attendance details:", error);
        } finally {
            setLoading(false);
        }
    };

    // Helper function to format date to YYYY-MM-DD without timezone issues
    const formatDateToYYYYMMDD = (date) => {
        if (!date) return '';
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Check if a date is a holiday from API data
    const isHoliday = (date) => {
        const dateStr = formatDateToYYYYMMDD(date);
        const holiday = holidaysList.find(h => {
            const holidayDate = formatDateToYYYYMMDD(h.HolidayDate);
            return holidayDate === dateStr;
        });
        return holiday || false;
    };

    // Get holiday name
    const getHolidayName = (date) => {
        const dateStr = formatDateToYYYYMMDD(date);
        const holiday = holidaysList.find(h => {
            const holidayDate = formatDateToYYYYMMDD(h.HolidayDate);
            return holidayDate === dateStr;
        });
        return holiday ? holiday.HolidayName : false;
    };

    // Get days in month
    const getDaysInMonth = (year, month) => {
        return new Date(year, month + 1, 0).getDate();
    };

    // Get first day of month
    const getFirstDayOfMonth = (year, month) => {
        return new Date(year, month, 1).getDay();
    };

    // Get attendance status for a specific date
    const getAttendanceForDate = (date) => {
        // First check if it's a holiday from API
        const holiday = isHoliday(date);
        if (holiday) {
            return {
                AttendanceStatus: 'Holiday',
                AttendanceDate: date.toISOString(),
                ShiftName: 'Holiday',
                CheckInTime: null,
                Remarks: holiday.HolidayName,
                HolidayType: holiday.HolidayType
            };
        }

        if (!attendanceData?.attendance) return null;

        const dateStr = formatDateToYYYYMMDD(date);
        const attendance = attendanceData.attendance.find(att => {
            const attDateStr = formatDateToYYYYMMDD(att.AttendanceDate);
            return attDateStr === dateStr;
        });
        
        return attendance || null;
    };

    // Get attendance logs for a specific date
    const getLogsForDate = (date) => {
        if (!attendanceData?.attendanceLogs) return [];

        const dateStr = formatDateToYYYYMMDD(date);
        return attendanceData.attendanceLogs.filter(log => {
            const logDateStr = formatDateToYYYYMMDD(log.LogDateTime);
            return logDateStr === dateStr;
        });
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status) {
            case 'Present': return 'bg-green-500';
            case 'Absent': return 'bg-red-500';
            case 'Late': return 'bg-yellow-500';
            case 'On Leave': return 'bg-yellow-500';
            case 'Half Day': return 'bg-orange-500';
            case 'Holiday': return 'bg-[#083a6d]';
            case 'Week Off': return 'bg-gray-500';
            default: return 'bg-gray-300';
        }
    };

    // Get status text
    const getStatusText = (status) => {
        switch (status) {
            case 'Present': return 'Present';
            case 'Absent': return 'Absent';
            case 'Late': return 'Late ⏰';
            case 'On Leave': return 'On Leave';
            case 'Half Day': return 'Half Day';
            case 'Holiday': return 'Holiday 🎉';
            case 'Week Off': return 'Week Off';
            default: return '';
        }
    };

    // Determine attendance status (handles Late detection)
    const getAttendanceStatus = (attendance) => {
        if (!attendance) return null;
        
        // If attendance has AttendanceStatus directly
        if (attendance.AttendanceStatus) {
            // Check if it's Late
            if (attendance.AttendanceStatus === 'Late') {
                return 'Late';
            }
            // Check if it's Present but has LateMinutes
            if (attendance.AttendanceStatus === 'Present' && attendance.LateMinutes && attendance.LateMinutes > 0) {
                return 'Late';
            }
            return attendance.AttendanceStatus;
        }
        
        // If no AttendanceStatus but has AttendanceId (means present)
        if (attendance.AttendanceId !== null && attendance.AttendanceId !== undefined) {
            // Check if late
            if (attendance.LateMinutes && attendance.LateMinutes > 0) {
                return 'Late';
            }
            return 'Present';
        }
        
        return 'Absent';
    };

    // Get background color for calendar cell
    const getCellBackgroundColor = (attendance) => {
        if (!attendance) return '';
        
        const status = getAttendanceStatus(attendance);
        
        switch (status) {
            case 'Present': return 'bg-green-100';
            case 'Absent': return 'bg-red-100';
            case 'Late': return 'bg-yellow-100';
            case 'On Leave': return 'bg-yellow-100';
            case 'Half Day': return 'bg-orange-100';
            case 'Week Off': return 'bg-gray-200';
            case 'Holiday': return 'bg-[#083a6d]';
            default: return '';
        }
    };

    // Get text color for calendar cell
    const getCellTextColor = (attendance) => {
        if (!attendance) return 'text-gray-700';
        
        const status = getAttendanceStatus(attendance);
        
        switch (status) {
            case 'Present': return 'text-green-800';
            case 'Absent': return 'text-red-800';
            case 'Late': return 'text-yellow-800';
            case 'On Leave': return 'text-yellow-800';
            case 'Half Day': return 'text-orange-800';
            case 'Week Off': return 'text-gray-500';
            case 'Holiday': return 'text-white';
            default: return 'text-gray-700';
        }
    };

    // Navigate months
    const navigateMonth = (direction) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + direction);
        setCurrentDate(newDate);
        setSelectedDate(null);
    };

    // Calculate statistics for the current month
    const calculateStatistics = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);

        let present = 0;
        let late = 0;
        let absent = 0;
        let weekOff = 0;
        let holidays = 0;
        let totalHours = 0;

        // Check all days in the month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const attendance = getAttendanceForDate(date);
            const isSunday = date.getDay() === 0;
            const holiday = isHoliday(date);

            if (attendance) {
                const status = getAttendanceStatus(attendance);
                
                if (status === 'Present') {
                    present++;
                    if (attendance.TotalHours) {
                        totalHours += parseFloat(attendance.TotalHours);
                    }
                } else if (status === 'Late') {
                    late++;
                    present++; // Late is also counted as present
                    if (attendance.TotalHours) {
                        totalHours += parseFloat(attendance.TotalHours);
                    }
                } else if (status === 'Absent') {
                    absent++;
                } else if (status === 'Week Off') {
                    weekOff++;
                } else if (status === 'Holiday') {
                    holidays++;
                } else if (status === 'On Leave') {
                    absent++;
                }
            } else if (isSunday) {
                weekOff++;
            } else if (holiday) {
                // If it's a holiday but not in attendance data
                holidays++;
            }
        }

        return {
            totalDays: daysInMonth,
            present: present,
            late: late,
            totalHours: totalHours.toFixed(2),
            absent: absent,
            weekOff: weekOff,
            holidays: holidays
        };
    };

    // Render calendar
    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);
        const today = new Date();

        const days = [];

        // Empty cells for days before month starts
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-12"></div>);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const attendance = getAttendanceForDate(date);
            const isToday = date.toDateString() === today.toDateString();
            const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
            const isPast = date < today && date.toDateString() !== today.toDateString();
            const isSunday = date.getDay() === 0;
            const holidayName = getHolidayName(date);
            const status = attendance ? getAttendanceStatus(attendance) : null;

            // Determine background color
            let bgColor = '';
            let textColor = 'text-gray-700';

            if (attendance) {
                bgColor = getCellBackgroundColor(attendance);
                textColor = getCellTextColor(attendance);
            } else if (isSunday) {
                bgColor = 'bg-gray-200';
                textColor = 'text-gray-500';
            } else if (!isPast) {
                bgColor = 'bg-gray-50';
            }

            days.push(
                <div
                    key={day}
                    onClick={() => setSelectedDate(date)}
                    className={`h-12 p-1 cursor-pointer hover:opacity-80 transition-all duration-200 rounded-lg relative
                        ${bgColor}
                        ${isSelected ? 'ring-2 ring-[#083a6d] ring-offset-2' : ''}
                        ${isToday ? 'ring-2 ring-[#0856a3] ring-offset-2' : ''}
                    `}
                >
                    <div className="flex flex-col items-center h-full justify-between">
                        <span className={`text-xs font-medium ${textColor} ${isToday ? 'font-bold' : ''}`}>
                            {day}
                            {holidayName && (
                                <span className="text-[6px] block text-blue-600 font-bold">🎉</span>
                            )}
                            {status === 'Late' && (
                                <span className="text-[6px] block text-yellow-600 font-bold">⏰</span>
                            )}
                        </span>
                        {attendance && (
                            <div className="flex flex-col items-center">
                                <div className={`w-1.5 h-1.5 rounded-full ${getStatusColor(status)}`}></div>
                                <span className="text-[8px] font-medium text-gray-500 mt-0.5">
                                    {attendance.CheckInTime ? new Date(attendance.CheckInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        return days;
    };

    // Render selected date details
    const renderSelectedDateDetails = () => {
        if (!selectedDate) {
            return (
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 flex items-center justify-center h-48">
                    <div className="text-center">
                        <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <h3 className="text-sm font-semibold text-gray-600">Select a date</h3>
                        <p className="text-xs text-gray-400 mt-1">Click on any date to view attendance details</p>
                    </div>
                </div>
            );
        }

        const attendance = getAttendanceForDate(selectedDate);
        const logs = getLogsForDate(selectedDate);
        const checkIn = logs.find(log => log.LogType === 'CHECKIN');
        const checkOut = logs.find(log => log.LogType === 'CHECKOUT');
        const holidayName = getHolidayName(selectedDate);
        const holiday = isHoliday(selectedDate);
        const status = attendance ? getAttendanceStatus(attendance) : null;

        return (
            <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-semibold text-gray-800">
                        {selectedDate.toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </h3>
                    <button
                        onClick={() => setSelectedDate(null)}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {attendance || holiday ? (
                    <div className="space-y-3">
                        {/* Status Badge */}
                        <div className="flex items-center gap-2">
                            {attendance ? (
                                <div className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${getStatusColor(status)}`}>
                                    {getStatusText(status)}
                                </div>
                            ) : holiday ? (
                                <div className="px-3 py-1 rounded-full text-xs font-semibold text-white bg-[#083a6d]">
                                    Holiday 🎉
                                </div>
                            ) : null}
                            {holidayName && (
                                <span className="text-xs text-blue-600 font-medium">{holidayName}</span>
                            )}
                            {attendance?.ShiftName && attendance.ShiftName !== 'Holiday' && (
                                <span className="text-xs text-gray-500">{attendance.ShiftName}</span>
                            )}
                            {status === 'Late' && attendance?.LateMinutes && (
                                <span className="text-xs text-yellow-600 font-medium">
                                    Late by {attendance.LateMinutes} min
                                </span>
                            )}
                        </div>

                        {/* Show holiday message */}
                        {(status === 'Holiday' || holiday) && (
                            <div className="bg-blue-50 rounded-xl p-4 text-center border border-[#083a6d]">
                                <span className="text-2xl">🎉</span>
                                <p className="text-sm font-semibold text-blue-800 mt-1">
                                    {holiday?.HolidayName || attendance?.Remarks || 'Holiday'}
                                </p>
                                {holiday?.HolidayType && (
                                    <p className="text-xs text-blue-600">{holiday.HolidayType} Holiday</p>
                                )}
                            </div>
                        )}

                        {/* Show Late Warning */}
                        {status === 'Late' && (
                            <div className="bg-yellow-50 rounded-xl p-3 border border-yellow-200">
                                <div className="flex items-center">
                                    <span className="text-lg mr-2">⏰</span>
                                    <div>
                                        <p className="text-sm font-semibold text-yellow-800">Late Arrival</p>
                                        <p className="text-xs text-yellow-600">
                                            Checked in late by {attendance.LateMinutes} minutes
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Timings - Only show for non-holiday days with attendance */}
                        {attendance && status !== 'Holiday' && status !== 'Week Off' && (
                            <>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[10px] font-medium text-gray-500 uppercase">Check In</p>
                                        <p className="text-base font-semibold text-gray-800 mt-0.5">
                                            {checkIn ? new Date(checkIn.LogDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                        </p>
                                        {checkIn && (
                                            <p className="text-[10px] text-gray-400 mt-0.5 truncate">{checkIn.Address}</p>
                                        )}
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[10px] font-medium text-gray-500 uppercase">Check Out</p>
                                        <p className="text-base font-semibold text-gray-800 mt-0.5">
                                            {checkOut ? new Date(checkOut.LogDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                        </p>
                                        {checkOut && (
                                            <p className="text-[10px] text-gray-400 mt-0.5 truncate">{checkOut.Address}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Device Info */}
                                {logs.length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[10px] font-medium text-gray-500 uppercase">Device</p>
                                        <p className="text-xs text-gray-700 mt-0.5">{logs[0].DeviceName || 'N/A'}</p>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Additional Info */}
                        {attendance?.Remarks && status !== 'Holiday' && (
                            <div className="bg-blue-50 rounded-xl p-3">
                                <p className="text-[10px] font-medium text-gray-500 uppercase">Remarks</p>
                                <p className="text-xs text-gray-700 mt-0.5">{attendance.Remarks}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-6">
                        <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-xs text-gray-500">No attendance record</p>
                    </div>
                )}
            </div>
        );
    };

    const stats = calculateStatistics();

    if (loading) {
        return <GlobalLoader message="Loading attendance..." />;
    }

    return (
        <div className="w-full">
            {/* Summary Cards */}
            <div className="mb-4">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
                    <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                        <p className="text-2xl font-bold text-blue-600">
                            {stats.totalDays}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Total Days</p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
                        <p className="text-2xl font-bold text-green-600">
                            {stats.present}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Present</p>
                    </div>
                    <div className="bg-yellow-50 rounded-xl p-3 text-center border border-yellow-100">
                        <p className="text-2xl font-bold text-yellow-600">
                            {stats.late}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Late</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-3 text-center border border-purple-100">
                        <p className="text-2xl font-bold text-purple-600">
                            {stats.totalHours}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Total Hours</p>
                    </div>
                    <div className="bg-red-50 rounded-xl p-3 text-center border border-red-100">
                        <p className="text-2xl font-bold text-red-600">
                            {stats.absent}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Absent</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-200">
                        <p className="text-2xl font-bold text-gray-600">
                            {stats.weekOff}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Week Off</p>
                    </div>
                    <div className="bg-yellow-50 rounded-xl p-3 text-center border border-yellow-100">
                        <p className="text-2xl font-bold text-yellow-600">
                            {stats.holidays}
                        </p>
                        <p className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Holidays</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Calendar */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    {/* Calendar Header */}
                    <div className="flex items-center justify-between p-3 border-b border-gray-100">
                        <button
                            onClick={() => navigateMonth(-1)}
                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <h3 className="text-base font-semibold text-gray-800">
                            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </h3>
                        <button
                            onClick={() => navigateMonth(1)}
                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    {/* Calendar Grid */}
                    <div className="p-3">
                        {/* Weekdays */}
                        <div className="grid grid-cols-7 gap-0.5 mb-1">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <div key={day} className="text-center text-[10px] font-medium text-gray-500 py-1">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Days */}
                        <div className="grid grid-cols-7 gap-3">
                            {renderCalendar()}
                        </div>
                    </div>
                </div>

                {/* Selected Date Details */}
                <div className="lg:col-span-1">
                    {renderSelectedDateDetails()}
                </div>
            </div>
        </div>
    );
}

export default EmployeeAttendaceDetailsCalander;