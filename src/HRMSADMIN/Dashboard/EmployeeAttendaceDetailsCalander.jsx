import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  RefreshCw,
  Bell,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Palmtree,
  PartyPopper,
  Camera,
  Layers,
  CalendarDays,
  CalendarRange,
  ListOrdered,
  Sun,
  Moon,
} from 'lucide-react';
import { LuX } from 'react-icons/lu';
import {
  getEmployeeAttendanceDetailsByEmployeeIdApi,
  getHolidaysByYearApi,
} from '../../../Api/hrms';
import GlobalLoader from '../../components/GlobalLoader';
import { formatDateForDOB } from '../../utils/dateUtils';

function EmployeeAttendaceDetailsCalander({ data, onMonthChange, onClose }) {
  const [attendanceData, setAttendanceData] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [holidaysList, setHolidaysList] = useState([]);
  const [activeView, setActiveView] = useState('month'); // 'month' | 'week' | 'day' | 'agenda'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showStatsModal, setShowStatsModal] = useState(false);

  console.log('fffff', data);

  useEffect(() => {
    if (typeof onMonthChange === 'function') {
      onMonthChange(currentDate);
    }
  }, [currentDate, onMonthChange]);

  // By default: Light Mode (as requested by user)
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Status Category Checkbox visibility state
  const [visibleCategories, setVisibleCategories] = useState({
    present: true,
    holiday: true,
    late: true,
    leave: true,
    absent: true,
    weekoff: true,
  });

  const toggleCategory = (key) => {
    setVisibleCategories((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const selectedYear = currentDate.getFullYear();
  const selectedMonth = currentDate.getMonth() + 1; // 1-12

  // Dynamic payload based on active calendar month & year
  const payload = useMemo(
    () => ({
      employeeId: data?.EmployeeId || Number(data?.employeeId),
      month: selectedMonth,
      year: selectedYear,
    }),
    [data?.EmployeeId, selectedMonth, selectedYear]
  );

  // Method to format late minutes into "Xh Ym" (e.g. 82 -> "1h 22m", 45 -> "45m")
  const formatLateDuration = useCallback((minutes) => {
    if (minutes === null || minutes === undefined || minutes === '') return '';
    const totalMinutes = parseInt(minutes, 10);
    if (isNaN(totalMinutes) || totalMinutes <= 0) return '';

    const hours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    if (hours > 0 && remainingMinutes > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    if (hours > 0) {
      return `${hours}h`;
    }
    return `${remainingMinutes}m`;
  }, []);

  // Format time string to 12-hour format "hh:mm AM/PM"
  const formatTimeString = useCallback((timeStr) => {
    if (!timeStr) return '';
    try {
      const d = new Date(timeStr);
      if (isNaN(d.getTime())) return String(timeStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return String(timeStr);
    }
  }, []);

  // Fetch holidays for the year
  const getYearlyHolidays = useCallback(async () => {
    if (!data?.CompanyId && !data?.BranchId) return;
    const holidayPayload = {
      companyId: data?.CompanyId,
      branchId: data?.BranchId,
      year: selectedYear,
    };
    try {
      const response = await getHolidaysByYearApi(holidayPayload);
      if (response?.status === 1 && response?.data) {
        setHolidaysList(response.data);
      }
    } catch (error) {
      console.error('Error fetching holidays:', error);
    }
  }, [data?.CompanyId, data?.BranchId, selectedYear]);

  // Fetch attendance details for the employee and month/year
  const handleAttendanceDetails = useCallback(async () => {
    if (!data?.EmployeeId) return;
    console.log('attendance payload', Number(data?.employeeId));
    try {
      setLoading(true);
      const response = await getEmployeeAttendanceDetailsByEmployeeIdApi(payload);
      console.log('attendance response', response);
      if (response?.data) {
        setAttendanceData(response.data);
      } else {
        setAttendanceData(null);
      }
    } catch (error) {
      console.error('Error fetching attendance details:', error);
    } finally {
      setLoading(false);
    }
  }, [data?.EmployeeId, payload]);

  useEffect(() => {
    const employeeId = Number(data?.EmployeeId);
    if (employeeId > 0) {
      handleAttendanceDetails();
    }
  }, [handleAttendanceDetails, data?.EmployeeId]);

  useEffect(() => {
    if (data?.EmployeeId) {
      getYearlyHolidays();
    }
  }, [getYearlyHolidays, data?.EmployeeId]);

  // Format date helper: YYYY-MM-DD
  const formatDateToYYYYMMDD = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Check if date is a holiday
  const isHoliday = useCallback(
    (date) => {
      const dateStr = formatDateToYYYYMMDD(date);
      return holidaysList.find((h) => formatDateToYYYYMMDD(h.HolidayDate) === dateStr) || false;
    },
    [holidaysList]
  );

  // Get Holiday name
  const getHolidayName = useCallback(
    (date) => {
      const holiday = isHoliday(date);
      return holiday ? holiday.HolidayName : false;
    },
    [isHoliday]
  );

  // Attendance status resolver
  const getAttendanceForDate = useCallback(
    (date) => {
      const holiday = isHoliday(date);
      if (holiday) {
        return {
          AttendanceStatus: 'Holiday',
          AttendanceDate: date.toISOString(),
          ShiftName: 'Holiday',
          CheckInTime: null,
          CheckOutTime: null,
          Remarks: holiday.HolidayName,
          HolidayType: holiday.HolidayType,
        };
      }

      if (!attendanceData?.attendance) return null;
      const dateStr = formatDateToYYYYMMDD(date);
      return (
        attendanceData.attendance.find(
          (att) => formatDateToYYYYMMDD(att.AttendanceDate) === dateStr
        ) || null
      );
    },
    [isHoliday, attendanceData]
  );

  // Logs for date
  const getLogsForDate = useCallback(
    (date) => {
      if (!attendanceData?.attendanceLogs) return [];
      const dateStr = formatDateToYYYYMMDD(date);
      return attendanceData.attendanceLogs.filter(
        (log) => formatDateToYYYYMMDD(log.LogDateTime) === dateStr
      );
    },
    [attendanceData]
  );

  // Status classifier
  const getAttendanceStatus = useCallback((attendance) => {
    if (!attendance) return null;
    if (attendance.AttendanceStatus) {
      if (attendance.AttendanceStatus === 'Late') return 'Late';
      if (
        attendance.AttendanceStatus === 'Present' &&
        attendance.LateMinutes &&
        parseInt(attendance.LateMinutes, 10) > 0
      ) {
        return 'Late';
      }
      return attendance.AttendanceStatus;
    }
    if (attendance.AttendanceId !== null && attendance.AttendanceId !== undefined) {
      if (attendance.LateMinutes && parseInt(attendance.LateMinutes, 10) > 0) return 'Late';
      return 'Present';
    }
    return 'Absent';
  }, []);

  // Calendar Navigation
  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1);
    setCurrentDate(newDate);
  };

  const jumpToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  // Calculate monthly stats
  const stats = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let present = 0;
    let late = 0;
    let absent = 0;
    let weekOff = 0;
    let holidays = 0;
    let totalHours = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const attendance = getAttendanceForDate(date);
      const isSunday = date.getDay() === 0;
      const holiday = isHoliday(date);

      if (attendance) {
        const status = getAttendanceStatus(attendance);
        if (status === 'Present') {
          present++;
          if (attendance.TotalHours) totalHours += parseFloat(attendance.TotalHours);
        } else if (status === 'Late') {
          late++;
          present++;
          if (attendance.TotalHours) totalHours += parseFloat(attendance.TotalHours);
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
        holidays++;
      }
    }

    return {
      totalDays: daysInMonth,
      present,
      late,
      totalHours: totalHours.toFixed(2),
      absent,
      weekOff,
      holidays,
    };
  }, [currentDate, getAttendanceForDate, isHoliday, getAttendanceStatus]);

  // Selected date details
  const selectedDayAttendance = useMemo(() => {
    return selectedDate ? getAttendanceForDate(selectedDate) : null;
  }, [selectedDate, getAttendanceForDate]);

  const selectedDayLogs = useMemo(() => {
    return selectedDate ? getLogsForDate(selectedDate) : [];
  }, [selectedDate, getLogsForDate]);

  const selectedCheckIn = useMemo(
    () => selectedDayLogs.find((l) => l.LogType === 'CHECKIN'),
    [selectedDayLogs]
  );
  const selectedCheckOut = useMemo(
    () => selectedDayLogs.find((l) => l.LogType === 'CHECKOUT'),
    [selectedDayLogs]
  );

  const selectedCheckInTimeFormatted = useMemo(() => {
    const raw = selectedCheckIn?.LogDateTime || selectedDayAttendance?.CheckInTime;
    return formatTimeString(raw);
  }, [selectedCheckIn, selectedDayAttendance, formatTimeString]);

  const selectedCheckOutTimeFormatted = useMemo(() => {
    const raw = selectedCheckOut?.LogDateTime || selectedDayAttendance?.CheckOutTime;
    return formatTimeString(raw);
  }, [selectedCheckOut, selectedDayAttendance, formatTimeString]);

  const selectedLateFormatted = useMemo(() => {
    return formatLateDuration(selectedDayAttendance?.LateMinutes);
  }, [selectedDayAttendance, formatLateDuration]);

  // Month grid builder
  const monthGridDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days = [];

    // Prev month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const date = new Date(year, month - 1, d);
      days.push({
        dayNumber: d,
        date,
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const date = new Date(year, month, d);
      days.push({
        dayNumber: d,
        date,
        isCurrentMonth: true,
      });
    }

    // Next month padding to fill complete weeks (35 or 42 cells)
    const totalCells = days.length <= 35 ? 35 : 42;
    const remaining = totalCells - days.length;
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(year, month + 1, d);
      days.push({
        dayNumber: d,
        date,
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentDate]);

  if (loading && !attendanceData) {
    return (
      <div
        className={`${
          isDarkMode ? 'bg-[#0B1426]' : 'bg-slate-50'
        } rounded-2xl p-12 flex items-center justify-center min-h-[500px]`}
      >
        <GlobalLoader message="Loading attendance records..." />
      </div>
    );
  }

  const todayStr = formatDateToYYYYMMDD(new Date());
  const selectedDateStr = selectedDate ? formatDateToYYYYMMDD(selectedDate) : '';

  return (
    <div
      className={`w-full ${
        isDarkMode
          ? 'bg-[#0B1426] text-slate-100 border-[#1E2D4A]'
          : 'bg-slate-50/80 text-slate-800 border-slate-200/90'
      } rounded-3xl p-4 md:p-6 shadow-xl border font-sans transition-colors duration-200`}
    >
      <div className="flex flex-col lg:flex-row gap-5">
        {/* ========================================================= */}
        {/* LEFT SIDEBAR: Action Button, Mini Calendar, Filters, Day Info */}
        {/* ========================================================= */}
        <div className="w-full lg:w-64 xl:w-72 flex-shrink-0 flex flex-col gap-4">
          {/* Top Gradient Button */}
          {/* <button
            type="button"
            onClick={() => setShowStatsModal(true)}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-sky-200" />
            <span>Monthly Attendance Summary</span>
          </button> */}

          <div className="text-center bg-gradient-to-r from-[#042E41] to-[#0B6075] rounded-2xl px-5 py-4 shadow-md">
            <h2 className="text-md sm:text-md font-bold text-white tracking-wide">
              {data?.EmployeeName}
            </h2>

            <p className="text-sm text-cyan-100 font-medium mt-1">
              Employee Code: {data?.EmployeeCode}
            </p>

            <div className="flex flex-row items-center justify-around gap-1 mt-4">
              <span className="inline-flex items-center gap-2 bg-white/15 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm backdrop-blur-sm">
                <span>🎂</span>
                <span className="!text-white text-[10px]">DOB: {formatDateForDOB(data?.DOB)}</span>
              </span>

              <span className="inline-flex items-center gap-2 bg-white/15 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm backdrop-blur-sm">
                <span>🏢</span>
                <span className="!text-white text-[10px]">{data?.DepartmentName}</span>
              </span>
            </div>
          </div>

          {/* Mini Calendar Card */}
          <div
            className={`${
              isDarkMode
                ? 'bg-[#0F1B35] border-[#1E2D4A]'
                : 'bg-white border-slate-200/80 shadow-sm'
            } rounded-2xl p-4 border`}
          >
            {/* Mini Header */}
            <div className="flex items-center justify-between mb-3 px-1">
              <span
                className={`text-sm font-bold tracking-wide ${
                  isDarkMode ? 'text-white' : 'text-slate-800'
                }`}
              >
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => navigateMonth(-1)}
                  className={`p-1 rounded-lg transition-colors cursor-pointer ${
                    isDarkMode
                      ? 'hover:bg-[#1E2D4A] text-slate-400 hover:text-white'
                      : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateMonth(1)}
                  className={`p-1 rounded-lg transition-colors cursor-pointer ${
                    isDarkMode
                      ? 'hover:bg-[#1E2D4A] text-slate-400 hover:text-white'
                      : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Mini Weekday Headers */}
            <div
              className={`grid grid-cols-7 gap-1 mb-2 text-center text-[10px] font-bold ${
                isDarkMode ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                <div key={idx} className={idx === 0 ? 'text-rose-500' : ''}>
                  {day}
                </div>
              ))}
            </div>

            {/* Mini Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {monthGridDays.slice(0, 35).map((item, idx) => {
                const itemDateStr = formatDateToYYYYMMDD(item.date);
                const isToday = itemDateStr === todayStr;
                const isSelected = itemDateStr === selectedDateStr;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedDate(item.date);
                      if (!item.isCurrentMonth) {
                        setCurrentDate(new Date(item.date.getFullYear(), item.date.getMonth(), 1));
                      }
                    }}
                    className={`h-7 w-7 mx-auto rounded-full text-[11px] font-medium flex items-center justify-center transition-all cursor-pointer
                      ${
                        isToday
                          ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/30 ring-2 ring-blue-400'
                          : isSelected
                            ? isDarkMode
                              ? 'bg-sky-500/30 text-sky-300 ring-1 ring-sky-400 font-bold'
                              : 'bg-blue-50 text-blue-700 ring-1 ring-blue-500 font-bold'
                            : item.isCurrentMonth
                              ? isDarkMode
                                ? 'text-slate-300 hover:bg-[#1E2D4A] hover:text-white'
                                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                              : isDarkMode
                                ? 'text-slate-600 hover:text-slate-400'
                                : 'text-slate-300 hover:text-slate-500'
                      }
                    `}
                  >
                    {item.dayNumber}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Event Categories Checklist */}
          <div
            className={`${
              isDarkMode
                ? 'bg-[#0F1B35] border-[#1E2D4A]'
                : 'bg-white border-slate-200/80 shadow-sm'
            } rounded-2xl p-4 border`}
          >
            <h4
              className={`text-[11px] font-bold uppercase tracking-wider mb-3 ${
                isDarkMode ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Attendance Categories
            </h4>

            <div className="space-y-2.5 text-xs">
              {/* Present */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#042e41] shadow-sm shadow-blue-500/40" />
                  <span
                    className={`${
                      isDarkMode
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    } transition-colors`}
                  >
                    Present / Check-In
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={visibleCategories.present}
                  onChange={() => toggleCategory('present')}
                  className="w-4 h-4 rounded border-slate-300 text-[#042e41] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </label>

              {/* Company Holidays */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/40" />
                  <span
                    className={`${
                      isDarkMode
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    } transition-colors`}
                  >
                    Company Holidays
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={visibleCategories.holiday}
                  onChange={() => toggleCategory('holiday')}
                  className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </label>

              {/* Late Arrival */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/40" />
                  <span
                    className={`${
                      isDarkMode
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    } transition-colors`}
                  >
                    Late Arrival
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={visibleCategories.late}
                  onChange={() => toggleCategory('late')}
                  className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </label>

              {/* On Leave */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-sm shadow-purple-500/40" />
                  <span
                    className={`${
                      isDarkMode
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    } transition-colors`}
                  >
                    On Leave
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={visibleCategories.leave}
                  onChange={() => toggleCategory('leave')}
                  className="w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </label>

              {/* Absent */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/40" />
                  <span
                    className={`${
                      isDarkMode
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    } transition-colors`}
                  >
                    Absent
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={visibleCategories.absent}
                  onChange={() => toggleCategory('absent')}
                  className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </label>

              {/* Week Off */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400 shadow-sm shadow-slate-400/40" />
                  <span
                    className={`${
                      isDarkMode
                        ? 'text-slate-200 group-hover:text-white'
                        : 'text-slate-700 group-hover:text-slate-900'
                    } transition-colors`}
                  >
                    Week Off
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={visibleCategories.weekoff}
                  onChange={() => toggleCategory('weekoff')}
                  className="w-4 h-4 rounded border-slate-300 text-slate-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Selected Date Details / Schedule */}
          <div
            className={`${
              isDarkMode
                ? 'bg-[#0F1B35] border-[#1E2D4A]'
                : 'bg-white border-slate-200/80 shadow-sm'
            } rounded-2xl p-4 border flex-1`}
          >
            <div
              className={`flex items-center justify-between mb-3 border-b ${
                isDarkMode ? 'border-[#1E2D4A]' : 'border-slate-100'
              } pb-2`}
            >
              <h4
                className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                  isDarkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>Selected Day</span>
              </h4>
              <span className="text-[11px] font-semibold text-blue-600">
                {selectedDate
                  ? selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                  : ''}
              </span>
            </div>

            {selectedDayAttendance || isHoliday(selectedDate) ? (
              <div className="space-y-3">
                {/* Status Badge */}
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Status
                  </span>
                  {selectedDayAttendance?.AttendanceStatus === 'Holiday' ||
                  isHoliday(selectedDate) ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      🎉 Holiday: {getHolidayName(selectedDate) || selectedDayAttendance?.Remarks}
                    </span>
                  ) : selectedDayAttendance?.AttendanceStatus === 'Late' ||
                    (selectedDayAttendance?.LateMinutes &&
                      parseInt(selectedDayAttendance.LateMinutes, 10) > 0) ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      <span>
                        Late: {selectedLateFormatted || `${selectedDayAttendance.LateMinutes}m`}
                      </span>
                    </span>
                  ) : selectedDayAttendance?.AttendanceStatus === 'Present' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      ✓ Present
                    </span>
                  ) : selectedDayAttendance?.AttendanceStatus === 'On Leave' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                      🏖️ On Leave
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      ✗ Absent
                    </span>
                  )}
                </div>

                {/* Shift Details */}
                {selectedDayAttendance?.ShiftName &&
                  selectedDayAttendance.ShiftName !== 'Holiday' && (
                    <div className="flex items-center justify-between text-xs">
                      <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
                        Shift
                      </span>
                      <span
                        className={`font-medium ${
                          isDarkMode ? 'text-slate-200' : 'text-slate-700'
                        }`}
                      >
                        {selectedDayAttendance.ShiftName}
                      </span>
                    </div>
                  )}

                {/* Check In & Check Out Grid */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* Check In Box */}
                  <div
                    className={`${
                      isDarkMode
                        ? 'bg-[#0B1426] border-[#1E2D4A]'
                        : 'bg-slate-50 border-slate-200/70'
                    } p-2.5 rounded-xl border`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-[10px] font-medium uppercase ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Check In
                      </span>
                      {selectedDayAttendance?.CheckInSelfieImage && (
                        <button
                          type="button"
                          onClick={() =>
                            window.open(selectedDayAttendance.CheckInSelfieImage, '_blank')
                          }
                          title="View Check-in Selfie"
                          className="text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p
                      className={`text-xs font-bold ${
                        isDarkMode ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      {selectedCheckInTimeFormatted || '--:--'}
                    </p>
                  </div>

                  {/* Check Out Box */}
                  <div
                    className={`${
                      isDarkMode
                        ? 'bg-[#0B1426] border-[#1E2D4A]'
                        : 'bg-slate-50 border-slate-200/70'
                    } p-2.5 rounded-xl border`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-[10px] font-medium uppercase ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Check Out
                      </span>
                      {selectedDayAttendance?.CheckOutSelfieImage && (
                        <button
                          type="button"
                          onClick={() =>
                            window.open(selectedDayAttendance.CheckOutSelfieImage, '_blank')
                          }
                          title="View Check-out Selfie"
                          className="text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p
                      className={`text-xs font-bold ${
                        isDarkMode ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      {selectedCheckOutTimeFormatted || '--:--'}
                    </p>
                  </div>
                </div>

                {/* Late arrival highlight row */}
                {selectedLateFormatted && (
                  <div
                    className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
                      isDarkMode
                        ? 'bg-amber-950/30 border-amber-800/60 text-amber-300'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      Late Duration
                    </span>
                    <span className="font-bold text-amber-600">{selectedLateFormatted}</span>
                  </div>
                )}

                {/* Total Working Hours */}
                {selectedDayAttendance?.TotalHours && (
                  <div
                    className={`flex items-center justify-between text-xs pt-1 border-t ${
                      isDarkMode ? 'border-[#1E2D4A]' : 'border-slate-100'
                    }`}
                  >
                    <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
                      Total Hours
                    </span>
                    <span className="text-blue-600 font-bold">
                      {selectedDayAttendance.TotalHours} hrs
                    </span>
                  </div>
                )}

                {/* Location / Address */}
                {selectedCheckIn?.Address && (
                  <div
                    className={`pt-1 flex items-start gap-1.5 text-[10px] ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{selectedCheckIn.Address}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400">
                <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
                <p className="text-xs">No attendance recorded for this date</p>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* MAIN CALENDAR PANEL (HEADER, CONTROLS, CALENDAR GRID)     */}
        {/* ========================================================= */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Controls Bar */}
          <div
            className={`${
              isDarkMode
                ? 'bg-[#0F1B35] border-[#1E2D4A]'
                : 'bg-white border-slate-200/80 shadow-sm'
            } rounded-2xl p-3 border mb-4 flex flex-wrap items-center justify-between gap-3`}
          >
            {/* Left: Icon, Navigation & Month Title */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl addButton text-white shadow-md shadow-blue-600/20">
                <CalendarIcon className="w-5 h-5" />
              </div>

              {/* Prev / Today / Next Segmented Control */}
              <div
                className={`flex items-center rounded-xl border p-0.5 ${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-100 border-slate-200/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => navigateMonth(-1)}
                  title="Previous Month"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isDarkMode
                      ? 'hover:bg-[#1E2D4A] text-slate-300 hover:text-white'
                      : 'hover:bg-white text-slate-600 hover:text-slate-900 shadow-sm'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={jumpToToday}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    isDarkMode
                      ? 'text-slate-200 hover:text-white hover:bg-[#1E2D4A]'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-white shadow-sm'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => navigateMonth(1)}
                  title="Next Month"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isDarkMode
                      ? 'hover:bg-[#1E2D4A] text-slate-300 hover:text-white'
                      : 'hover:bg-white text-slate-600 hover:text-slate-900 shadow-sm'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Month & Year Title */}
              <h2
                className={`text-lg md:text-xl font-bold tracking-tight ml-1 ${
                  isDarkMode ? 'text-white' : 'text-slate-800'
                }`}
              >
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
            </div>

            {/* Right: Dropdown Filter, View Switcher & Action Icons */}
            <div className="flex items-center flex-wrap gap-2.5">
              {/* Filter Dropdown */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`text-xs rounded-xl px-3 py-2 outline-none cursor-pointer transition-colors border ${
                  isDarkMode
                    ? 'bg-[#0B1426] border-[#1E2D4A] text-slate-200 hover:border-slate-600'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                <option value="all">All Categories</option>
                <option value="present">Present / Checked In</option>
                <option value="holiday">Holidays Only</option>
                <option value="late">Late Only</option>
                <option value="leave">Leaves Only</option>
                <option value="absent">Absent Only</option>
              </select>

              {/* View Switcher: Month / Week / Day / Agenda */}
              <div
                className={`flex items-center rounded-xl border p-0.5 ${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-100 border-slate-200/80'
                }`}
              >
                {[
                  { id: 'month', label: 'Month', icon: CalendarDays },
                  { id: 'week', label: 'Week', icon: CalendarRange },
                  { id: 'day', label: 'Day', icon: Clock },
                  { id: 'agenda', label: 'Agenda', icon: ListOrdered },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveView(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? isDarkMode
                            ? 'bg-[#1E2D4A] text-white shadow font-semibold'
                            : 'bg-white text-blue-600 shadow-sm font-semibold'
                          : isDarkMode
                            ? 'text-slate-400 hover:text-slate-200 hover:bg-[#1E2D4A]/50'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Light / Dark Mode Toggle Button */}
              <button
                type="button"
                onClick={() => setIsDarkMode((prev) => !prev)}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  isDarkMode
                    ? 'bg-[#0B1426] hover:bg-[#1E2D4A] border-[#1E2D4A] text-amber-300 hover:text-amber-200'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>

              {/* Refresh Button */}
              <button
                type="button"
                onClick={handleAttendanceDetails}
                title="Refresh Attendance Data"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  isDarkMode
                    ? 'bg-[#0B1426] hover:bg-[#1E2D4A] border-[#1E2D4A] text-slate-300 hover:text-white'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {/* Top Right Quick Stats Button */}
              <button
                type="button"
                onClick={() => setShowStatsModal(true)}
                className="px-3.5 py-2 addButton text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Overview</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 flex items-center justify-center rounded-full
                  bg-gray-100 text-gray-600 hover:bg-red-500 hover:text-white
                  transition-all duration-200 hover:rotate-90 hover:shadow-md cursor-pointer"
              >
                <LuX size={18} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* VIEW: MONTH VIEW (WITH CHECK-IN, CHECK-OUT, FORMATTED LATE)*/}
          {/* ========================================================= */}
          {activeView === 'month' && (
            <div
              className={`${
                isDarkMode
                  ? 'bg-[#0B1426] border-[#1E2D4A]'
                  : 'bg-white border-slate-200/90 shadow-sm'
              } border rounded-2xl overflow-hidden flex-1 flex flex-col`}
            >
              {/* Weekdays Header */}
              <div
                className={`grid grid-cols-7 border-b text-center py-2.5 text-[11px] font-bold tracking-wider ${
                  isDarkMode
                    ? 'border-[#1E2D4A] bg-[#0F1B35]/70 text-slate-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <div className="text-rose-500">SUN</div>
                <div>MON</div>
                <div>TUE</div>
                <div>WED</div>
                <div>THU</div>
                <div>FRI</div>
                <div className="text-blue-600">SAT</div>
              </div>

              {/* 7-Column Days Grid */}
              <div className="grid grid-cols-7 flex-1 auto-rows-fr">
                {monthGridDays.map((item, idx) => {
                  const itemDateStr = formatDateToYYYYMMDD(item.date);
                  const isToday = itemDateStr === todayStr;
                  const isSelected = itemDateStr === selectedDateStr;
                  const isSunday = item.date.getDay() === 0;

                  const attendance = getAttendanceForDate(item.date);
                  const holiday = isHoliday(item.date);
                  const holidayName = getHolidayName(item.date);
                  const status = attendance ? getAttendanceStatus(attendance) : null;
                  const dayLogs = getLogsForDate(item.date);

                  const dayCheckInLog = dayLogs.find((l) => l.LogType === 'CHECKIN');
                  const dayCheckOutLog = dayLogs.find((l) => l.LogType === 'CHECKOUT');

                  const checkInRaw = attendance?.CheckInTime || dayCheckInLog?.LogDateTime;
                  const checkOutRaw = attendance?.CheckOutTime || dayCheckOutLog?.LogDateTime;

                  const checkInFormatted = formatTimeString(checkInRaw);
                  const checkOutFormatted = formatTimeString(checkOutRaw);

                  const isLate =
                    status === 'Late' ||
                    (attendance?.LateMinutes && parseInt(attendance.LateMinutes, 10) > 0);
                  const lateDuration = formatLateDuration(attendance?.LateMinutes);

                  // Filter visibility
                  const showHoliday =
                    holiday &&
                    visibleCategories.holiday &&
                    (categoryFilter === 'all' || categoryFilter === 'holiday');

                  const allowPresent =
                    (status === 'Present' || status === 'Late' || checkInRaw || checkOutRaw) &&
                    visibleCategories.present &&
                    (categoryFilter === 'all' || categoryFilter === 'present');

                  const allowLate =
                    isLate &&
                    visibleCategories.late &&
                    (categoryFilter === 'all' || categoryFilter === 'late');

                  const showLeave =
                    status === 'On Leave' &&
                    visibleCategories.leave &&
                    (categoryFilter === 'all' || categoryFilter === 'leave');

                  const showAbsent =
                    status === 'Absent' &&
                    !checkInRaw &&
                    visibleCategories.absent &&
                    (categoryFilter === 'all' || categoryFilter === 'absent');

                  const showWeekOff =
                    (status === 'Week Off' || isSunday) &&
                    !attendance &&
                    !holiday &&
                    visibleCategories.weekoff &&
                    categoryFilter === 'all';

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedDate(item.date)}
                      className={`min-h-[120px] lg:min-h-[128px] p-2 border-b border-r transition-all cursor-pointer flex flex-col justify-between relative group ${
                        isDarkMode ? 'border-[#1E2D4A]' : 'border-slate-200/80'
                      } ${
                        isSelected
                          ? isDarkMode
                            ? 'bg-blue-950/30 ring-1 ring-inset ring-sky-400/80'
                            : 'bg-blue-50/50 ring-1 ring-inset ring-blue-500'
                          : item.isCurrentMonth
                            ? isDarkMode
                              ? 'bg-[#0B1426] hover:bg-[#0F1B35]/80'
                              : 'bg-white hover:bg-slate-50'
                            : isDarkMode
                              ? 'bg-[#080E1C]/60 hover:bg-[#0F1B35]/40 opacity-50'
                              : 'bg-slate-50/60 hover:bg-slate-100/60 opacity-60'
                      }`}
                    >
                      {/* Top Row: Day Number & Indicators */}
                      <div className="flex items-center justify-between mb-1">
                        {isToday ? (
                          <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-md shadow-blue-500/30">
                            {item.dayNumber}
                          </div>
                        ) : (
                          <span
                            className={`text-xs font-semibold ${
                              item.isCurrentMonth
                                ? isSunday
                                  ? 'text-rose-500'
                                  : isDarkMode
                                    ? 'text-slate-300 group-hover:text-white'
                                    : 'text-slate-700 group-hover:text-slate-900'
                                : isDarkMode
                                  ? 'text-slate-600'
                                  : 'text-slate-300'
                            }`}
                          >
                            {item.dayNumber}
                          </span>
                        )}
                      </div>

                      {/* Middle Event Badges / Status Pills */}
                      <div className="space-y-1 flex-1 flex flex-col justify-start overflow-hidden">
                        {/* Holiday Badge */}
                        {showHoliday && (
                          <div
                            title={holidayName || 'Holiday'}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md shadow-sm truncate flex items-center gap-1 transition-colors"
                          >
                            <PartyPopper className="w-2.5 h-2.5 shrink-0 text-emerald-200" />
                            <span className="truncate">Holiday: {holidayName || 'Holiday'}</span>
                          </div>
                        )}

                        {/* Check In Text with Time */}
                        {allowPresent && checkInFormatted && (
                          <div
                            title={`Check In: ${checkInFormatted}`}
                            className="bg-green-500 hover:bg-green-700 text-white text-[9.5px] sm:text-[10px] 2xl:text-[11px] font-medium px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-1 transition-colors whitespace-nowrap overflow-hidden"
                          >
                            <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-blue-200" />
                            <span className="whitespace-nowrap">Check In: {checkInFormatted}</span>
                          </div>
                        )}

                        {/* Check Out Text with Time */}
                        {allowPresent && checkOutFormatted && (
                          <div
                            title={`Check Out: ${checkOutFormatted}`}
                            className="bg-red-700 hover:bg-red-800 text-white text-[9.5px] sm:text-[10px] 2xl:text-[11px] font-medium px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-1 transition-colors whitespace-nowrap overflow-hidden"
                          >
                            <Clock className="w-2.5 h-2.5 shrink-0 text-slate-300" />
                            <span className="whitespace-nowrap">
                              Check Out: {checkOutFormatted}
                            </span>
                          </div>
                        )}

                        {/* Fallback Present (if present but no punch time recorded) */}
                        {allowPresent &&
                          !checkInFormatted &&
                          !checkOutFormatted &&
                          status === 'Present' && (
                            <div className="bg-blue-600 hover:bg-blue-700 text-white text-[9.5px] sm:text-[10px] 2xl:text-[11px] font-medium px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-1 transition-colors whitespace-nowrap overflow-hidden">
                              <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-blue-200" />
                              <span className="whitespace-nowrap">Present</span>
                            </div>
                          )}

                        {/* Late Badge with Formatted Hours & Minutes (e.g. Late: 1h 22m) */}
                        {allowLate && (
                          <div
                            title={`Late: ${lateDuration || (attendance?.LateMinutes ? `${attendance.LateMinutes}m` : 'Late')}`}
                            className="bg-amber-500 hover:bg-amber-600 text-white text-[9.5px] sm:text-[10px] 2xl:text-[11px] font-medium px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-1 transition-colors whitespace-nowrap overflow-hidden"
                          >
                            <AlertTriangle className="w-2.5 h-2.5 shrink-0 text-amber-100" />
                            <span className="whitespace-nowrap">
                              Late:{' '}
                              {lateDuration ||
                                (attendance?.LateMinutes ? `${attendance.LateMinutes}m` : 'Late')}
                            </span>
                          </div>
                        )}

                        {/* On Leave Badge */}
                        {showLeave && (
                          <div className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md shadow-sm truncate flex items-center gap-1 transition-colors">
                            <Palmtree className="w-2.5 h-2.5 shrink-0 text-purple-200" />
                            <span className="truncate">On Leave</span>
                          </div>
                        )}

                        {/* Absent Badge */}
                        {showAbsent && (
                          <div className="bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md shadow-sm truncate flex items-center gap-1 transition-colors">
                            <XCircle className="w-2.5 h-2.5 shrink-0 text-rose-100" />
                            <span className="truncate">Absent</span>
                          </div>
                        )}

                        {/* Week Off */}
                        {showWeekOff && (
                          <div
                            className={`text-[10px] font-medium px-1 flex items-center gap-1 ${
                              isDarkMode ? 'text-slate-500' : 'text-slate-400'
                            }`}
                          >
                            <span>Week Off</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW: WEEK VIEW                                           */}
          {/* ========================================================= */}
          {activeView === 'week' && (
            <div
              className={`${
                isDarkMode
                  ? 'bg-[#0B1426] border-[#1E2D4A]'
                  : 'bg-white border-slate-200/90 shadow-sm'
              } border rounded-2xl p-4 flex-1`}
            >
              <h3
                className={`text-sm font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
              >
                Week of{' '}
                {selectedDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                {Array.from({ length: 7 }, (_, i) => {
                  const curr = new Date(selectedDate);
                  const first = curr.getDate() - curr.getDay() + i;
                  const dayDate = new Date(curr.setDate(first));
                  const att = getAttendanceForDate(dayDate);
                  const isSel = formatDateToYYYYMMDD(dayDate) === selectedDateStr;
                  const dayLogs = getLogsForDate(dayDate);
                  const cin =
                    dayLogs.find((l) => l.LogType === 'CHECKIN')?.LogDateTime || att?.CheckInTime;
                  const cout =
                    dayLogs.find((l) => l.LogType === 'CHECKOUT')?.LogDateTime || att?.CheckOutTime;
                  const lateText = formatLateDuration(att?.LateMinutes);

                  return (
                    <div
                      key={i}
                      onClick={() => setSelectedDate(dayDate)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isSel
                          ? isDarkMode
                            ? 'bg-[#0F1B35] border-sky-400 ring-1 ring-sky-400'
                            : 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                          : isDarkMode
                            ? 'bg-[#0F1B35]/50 border-[#1E2D4A] hover:bg-[#0F1B35]'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <p
                        className={`text-[11px] uppercase font-semibold ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {dayDate.toLocaleDateString('en-US', { weekday: 'short' })}
                      </p>
                      <p
                        className={`text-base font-bold mt-0.5 ${
                          isDarkMode ? 'text-white' : 'text-slate-800'
                        }`}
                      >
                        {dayDate.getDate()}
                      </p>
                      <div className="mt-2 space-y-1 text-xs">
                        {cin && (
                          <p className="text-[10px] text-blue-600 font-medium truncate">
                            In: {formatTimeString(cin)}
                          </p>
                        )}
                        {cout && (
                          <p className="text-[10px] text-slate-500 font-medium truncate">
                            Out: {formatTimeString(cout)}
                          </p>
                        )}
                        {lateText && (
                          <p className="text-[10px] text-amber-600 font-bold truncate">
                            Late: {lateText}
                          </p>
                        )}
                        {!cin && !cout && (
                          <p className="text-[10px] text-slate-400 truncate">
                            {att?.AttendanceStatus || 'No Record'}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW: DAY VIEW                                            */}
          {/* ========================================================= */}
          {activeView === 'day' && (
            <div
              className={`${
                isDarkMode
                  ? 'bg-[#0B1426] border-[#1E2D4A]'
                  : 'bg-white border-slate-200/90 shadow-sm'
              } border rounded-2xl p-6 flex-1`}
            >
              <div
                className={`flex items-center justify-between border-b pb-4 mb-4 ${
                  isDarkMode ? 'border-[#1E2D4A]' : 'border-slate-100'
                }`}
              >
                <div>
                  <h3
                    className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
                  >
                    {selectedDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Employee Code: {data?.EmployeeCode || 'N/A'} • {data?.DesignationName || ''}
                  </p>
                </div>
              </div>

              {selectedDayAttendance ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div
                    className={`${
                      isDarkMode
                        ? 'bg-[#0F1B35] border-[#1E2D4A]'
                        : 'bg-slate-50 border-slate-200/80'
                    } p-4 rounded-xl border`}
                  >
                    <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Check In
                    </span>
                    <p className="text-lg font-bold text-blue-600 mt-1">
                      {selectedCheckInTimeFormatted || '--:--'}
                    </p>
                  </div>
                  <div
                    className={`${
                      isDarkMode
                        ? 'bg-[#0F1B35] border-[#1E2D4A]'
                        : 'bg-slate-50 border-slate-200/80'
                    } p-4 rounded-xl border`}
                  >
                    <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Check Out
                    </span>
                    <p
                      className={`text-lg font-bold mt-1 ${
                        isDarkMode ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      {selectedCheckOutTimeFormatted || '--:--'}
                    </p>
                  </div>
                  <div
                    className={`${
                      isDarkMode
                        ? 'bg-[#0F1B35] border-[#1E2D4A]'
                        : 'bg-slate-50 border-slate-200/80'
                    } p-4 rounded-xl border`}
                  >
                    <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Late Status
                    </span>
                    <p className="text-lg font-bold text-amber-500 mt-1">
                      {selectedLateFormatted ? `Late: ${selectedLateFormatted}` : 'On Time'}
                    </p>
                  </div>
                  <div
                    className={`${
                      isDarkMode
                        ? 'bg-[#0F1B35] border-[#1E2D4A]'
                        : 'bg-slate-50 border-slate-200/80'
                    } p-4 rounded-xl border`}
                  >
                    <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Total Hours
                    </span>
                    <p
                      className={`text-lg font-bold mt-1 ${
                        isDarkMode ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      {selectedDayAttendance.TotalHours || '0'} hrs
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-sm">No attendance records for this date.</p>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW: AGENDA VIEW                                         */}
          {/* ========================================================= */}
          {activeView === 'agenda' && (
            <div
              className={`${
                isDarkMode
                  ? 'bg-[#0B1426] border-[#1E2D4A]'
                  : 'bg-white border-slate-200/90 shadow-sm'
              } border rounded-2xl p-4 flex-1 overflow-y-auto max-h-[500px]`}
            >
              <h3
                className={`text-sm font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
              >
                Monthly Agenda ({stats.totalDays} Days)
              </h3>
              <div className="space-y-2">
                {monthGridDays
                  .filter((d) => d.isCurrentMonth)
                  .map((item, idx) => {
                    const att = getAttendanceForDate(item.date);
                    const holiday = isHoliday(item.date);
                    const dayLogs = getLogsForDate(item.date);
                    const cin =
                      dayLogs.find((l) => l.LogType === 'CHECKIN')?.LogDateTime || att?.CheckInTime;
                    const cout =
                      dayLogs.find((l) => l.LogType === 'CHECKOUT')?.LogDateTime ||
                      att?.CheckOutTime;
                    const lateText = formatLateDuration(att?.LateMinutes);

                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedDate(item.date)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-colors cursor-pointer ${
                          isDarkMode
                            ? 'bg-[#0F1B35] hover:bg-[#1E2D4A] border-[#1E2D4A]'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200/70'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center ${
                              isDarkMode
                                ? 'bg-[#0B1426] text-white'
                                : 'bg-white text-slate-700 shadow-sm border border-slate-200'
                            }`}
                          >
                            {item.dayNumber}
                          </span>
                          <div>
                            <p
                              className={`text-xs font-semibold ${
                                isDarkMode ? 'text-white' : 'text-slate-800'
                              }`}
                            >
                              {item.date.toLocaleDateString('en-US', { weekday: 'long' })}
                            </p>
                            <p
                              className={`text-[11px] ${
                                isDarkMode ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {holiday?.HolidayName
                                ? `Holiday: ${holiday.HolidayName}`
                                : cin
                                  ? `Check In: ${formatTimeString(cin)}${cout ? ` • Check Out: ${formatTimeString(cout)}` : ''}`
                                  : att?.ShiftName || 'Standard Day'}
                            </p>
                          </div>
                        </div>

                        <div>
                          {holiday ? (
                            <span className="text-xs font-semibold text-emerald-600">Holiday</span>
                          ) : lateText ? (
                            <span className="text-xs font-semibold text-amber-600">
                              Late: {lateText}
                            </span>
                          ) : cin ? (
                            <span className="text-xs font-semibold text-blue-600">Present</span>
                          ) : (
                            <span className="text-xs text-slate-400">--</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* SUMMARY STATS MODAL / OVERVIEW DRAWER                      */}
      {/* ========================================================= */}
      {showStatsModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div
            className={`${
              isDarkMode
                ? 'bg-[#0F1B35] border-[#1E2D4A] text-white'
                : 'bg-white border-slate-200 text-slate-800'
            } border rounded-3xl p-6 w-full max-w-2xl shadow-2xl`}
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center`}
              >
                <p className="text-2xl font-bold text-blue-600">{stats.totalDays}</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Total Days
                </p>
              </div>
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center`}
              >
                <p className="text-2xl font-bold text-emerald-600">{stats.present}</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Present
                </p>
              </div>
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center`}
              >
                <p className="text-2xl font-bold text-amber-500">{stats.late}</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Late Days
                </p>
              </div>
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center`}
              >
                <p className="text-2xl font-bold text-rose-500">{stats.absent}</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Absent
                </p>
              </div>
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center`}
              >
                <p className="text-2xl font-bold text-purple-600">{stats.weekOff}</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Week Off
                </p>
              </div>
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center`}
              >
                <p className="text-2xl font-bold text-teal-600">{stats.holidays}</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Holidays
                </p>
              </div>
              <div
                className={`${
                  isDarkMode ? 'bg-[#0B1426] border-[#1E2D4A]' : 'bg-slate-50 border-slate-200/80'
                } p-3 rounded-xl border text-center col-span-2`}
              >
                <p className="text-2xl font-bold text-indigo-600">{stats.totalHours} hrs</p>
                <p
                  className={`text-[10px] font-semibold uppercase mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Total Working Hours
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowStatsModal(false)}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md transition-colors cursor-pointer"
              >
                Close Overview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeAttendaceDetailsCalander;
