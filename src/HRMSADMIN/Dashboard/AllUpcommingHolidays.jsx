import React, { useEffect, useState } from 'react';
import { getHolidays } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import GlobalLoader from '../../components/GlobalLoader';

function AllUpcommingHolidays() {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const yearOptions = [];
  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    yearOptions.push(y);
  }

  const payload = {
    companyId: companyId,
    branchId: branchId,
    year: year,
  };

  useEffect(() => {
    if (!companyId || !branchId) return;
    fetchHoliday();
  }, [year, branchId, companyId]);

  const fetchHoliday = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getHolidays(payload);
      console.log('all holidays', response);
      if (response && response.data) {
        setHolidays(response.data);
      } else {
        setHolidays([]);
      }
    } catch (error) {
      console.error('all holidays error:', error);
      setError('Failed to load holidays. Please try again.');
      setHolidays([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getTypeBadge = (type) => {
    const map = {
      Public: 'bg-red-100 text-red-800 border-red-200',
      Optional: 'bg-blue-100 text-blue-800 border-blue-200',
      Restricted: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };
    return map[type] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  return (
    <div className="mx-auto">
      {/* Header with year dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h2 className="text-md font-bold text-gray-800">Upcoming Holidays</h2>
        <div className="mt-2 sm:mt-0 flex items-center space-x-2">
          <label htmlFor="year-select" className="text-sm font-medium text-gray-600">
            Year:
          </label>
          <select
            id="year-select"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <GlobalLoader/>
      )}

      {/* Error state */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* No holidays */}
      {!loading && !error && holidays.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No holidays</h3>
          <p className="mt-1 text-sm text-gray-500">
            No holidays found for the year {year}.
          </p>
        </div>
      )}

      {/* Holiday Table */}
      {!loading && !error && holidays.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  #
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Holiday Name
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Date
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Day
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Type
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {holidays.map((holiday, index) => (
                <tr key={holiday.HolidayId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {holiday.HolidayName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                    {formatDate(holiday.HolidayDate)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                    {holiday.DayName || '—'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTypeBadge(
                        holiday.HolidayType
                      )}`}
                    >
                      {holiday.HolidayType || 'General'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AllUpcommingHolidays;