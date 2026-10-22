import { useEffect } from 'react';
import { useAuth } from '../../../../hook/AuthContext';
import logo from '../../../assets/logotrsp.png';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const AttendanceHeader = ({
  title = 'Employee Attendance Sheet',
  subtitle = '(Department Wise)',
  month = null,
  year = null,
}) => {
  const monthName = MONTH_NAMES[(Number(month) || 9) - 1] || 'September';
  const displaySubtitle = `${subtitle} - ${monthName} ${year || 2026}`;
  const { withoutTime } = useAuth();

  useEffect(() => {
    console.log(withoutTime);
  }, [withoutTime]);

  return (
    <header className="w-full bg-white py-2">
      <div className="grid grid-cols-1 items-center px-3 gap-2 lg:grid-cols-[285px_1fr_285px] lg:px-4">
        <div className="flex items-center justify-center lg:justify-start">
          <img
            src={logo}
            alt="Gravity Web Technologies"
            className="h-16 max-h-20 w-auto object-contain"
          />{' '}
        </div>

        {/* ================= CENTER : TITLE ================= */}
        <div className="flex justify-center text-center">
          <div>
            <h1 className="text-base sm:text-xl font-bold leading-tight text-[#063b67]">{title}</h1>
            <p className="mt-0.5 text-xs sm:text-sm font-semibold leading-tight text-[#063b67]">
              {displaySubtitle}
            </p>
          </div>
        </div>

        {/* ================= RIGHT : LEGEND ================= */}
        <div className="flex justify-center lg:justify-end">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#16a765] text-[8px] font-bold text-white">
                P
              </span>
              <span className="text-[10px] font-medium text-slate-700">Present</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#2196d2] text-[8px] font-bold text-white">
                H
              </span>
              <span className="text-[10px] font-medium text-slate-700">Half Day</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#ef2024] text-[8px] font-bold text-white">
                A
              </span>
              <span className="text-[10px] font-medium text-slate-700">Absent</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#766f6f] text-[8px] font-bold text-white">
                R
              </span>
              <span className="text-[10px] font-medium text-slate-700">Weekly Off</span>
            </div>

            <div className="flex items-center gap-1.5 col-span-2">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#174bd1] text-[8px] font-bold text-white">
                L
              </span>
              <span className="text-[10px] font-medium text-[#c58a22]">Leave</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AttendanceHeader;
