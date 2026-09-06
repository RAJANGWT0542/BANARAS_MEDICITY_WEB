import { 
  FiMail, 
  FiPhone, 
  FiBriefcase, 
  FiClock 
} from 'react-icons/fi';
import { FaBuilding } from 'react-icons/fa';

const EmployeeCard = ({ item }) => {
  const isActive = item?.IsActive;

  const formatTime = (timeString) => {
    if (!timeString) return '';
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return timeString;
    }
  };

  return (
    <div
      onClick={() => handleCardClick(item)}
      className="bg-white rounded-2xl shadow-md overflow-hidden cursor-pointer mb-4 hover:shadow-lg transition-all duration-200"
    >
      {/* Dark Blue Header Section */}
      <div className="bg-[#0b4d8c] p-4 text-white flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/50 bg-white/20 flex items-center justify-center">
            {item?.ProfileImageBase64 ? (
              <img
                src={`data:${item?.ProfileImageContentType || 'image/jpeg'};base64,${item?.ProfileImageBase64}`}
                alt={item?.EmployeeName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-bold text-xl text-white">
                {item?.EmployeeName?.charAt(0) || '?'}
              </span>
            )}
          </div>
          {/* Active Status Badge Indicator */}
          <span
            className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-[#0b4d8c] ${
              isActive ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg leading-tight truncate">
            {item?.EmployeeName || 'N/A'}
          </h3>
          <p className="text-xs text-blue-100 font-medium tracking-wide mt-0.5">
            {item?.EmployeeCode || 'N/A'}
          </p>
          <p className="text-xs text-blue-100/90 truncate mt-0.5">
            {item?.Email || 'N/A'}
          </p>
        </div>
      </div>

      {/* Card Content Section */}
      <div className="p-4 space-y-3">
        {/* Chips / Badges */}
        <div className="flex items-center gap-2 mb-2">
          {item?.AttendanceStatus && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">
              {item.AttendanceStatus}
            </span>
          )}
          {item?.WorkLocation && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600 flex items-center gap-1">
              🏢 {item.WorkLocation}
            </span>
          )}
        </div>

        {/* Info Rows */}
        <div className="space-y-2 text-sm text-gray-700">
          {/* Designation */}
          <div className="flex items-center gap-3">
            <FiBriefcase className="text-[#0b4d8c] shrink-0" size={18} />
            <span className="font-medium">{item?.DesignationName || 'N/A'}</span>
          </div>

          {/* Department */}
          <div className="flex items-center gap-3">
            <FaBuilding className="text-[#0b4d8c] shrink-0" size={18} />
            <span className="font-medium">{item?.DepartmentName || 'N/A'}</span>
          </div>

          {/* Time */}
          {item?.CheckInTime && (
            <div className="flex items-center gap-3">
              <FiClock className="text-[#0b4d8c] shrink-0" size={18} />
              <span className="font-medium">{formatTime(item.CheckInTime)}</span>
            </div>
          )}

          {/* Mobile Number */}
          <div className="flex items-center gap-3">
            <FiPhone className="text-[#0b4d8c] shrink-0" size={18} />
            <span className="font-medium">{item?.MobileNo || 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};