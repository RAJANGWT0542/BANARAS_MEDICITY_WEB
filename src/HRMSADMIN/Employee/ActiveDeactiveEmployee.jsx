import React, { useState } from 'react';
import { activeEmployeeApi, deactiveEmployeeApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';

function ActiveDeactiveEmployee({ selectedEmployee, onStatusChange, onClose }) {
  const { user } = useAuth();
  const modifyBy = user?.UserId;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!selectedEmployee) return null;

  const {
    EmployeeName,
    EmployeeCode,
    UserName,
    UserEmail,
    MobileNo,
    DepartmentName,
    DesignationName,
    BranchName,
    CompanyName,
    RoleName,
    ShiftName,
    EmployeeType,
    EmploymentStatus,
    JoiningDate,
    ConfirmationDate,
    ProfileImageBase64,
    ProfileImageContentType,
    IsActive
  } = selectedEmployee;

  const isActive = IsActive === true;

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const updateStatus = async (nextIsActive) => {
    setError('');
    setLoading(true);
    try {
      const api = nextIsActive ? activeEmployeeApi : deactiveEmployeeApi;
      const response = await api(selectedEmployee.EmployeeId, modifyBy);
      console.log('response', response);
      if(response.status === 1){
        toast.success(`${selectedEmployee?.EmployeeName} - ${response?.message}` || "Status Updated Successfully")
        onStatusChange(nextIsActive)
        onClose()
      } else{
        toast.error(response?.message || "Failed to Update Status")
      }
    } catch (err) {
      console.error('Failed to update employee status:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header: avatar + name + status */}
      <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
        {ProfileImageBase64 ? (
          <img
            src={`data:${ProfileImageContentType || 'image/png'};base64,${ProfileImageBase64}`}
            alt={EmployeeName}
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#042E41] text-2xl font-semibold text-white">
            {EmployeeName?.charAt(0)?.toUpperCase() || '?'}
          </div>
        )}

        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900">{EmployeeName}</h3>
          <p className="mt-1 mb-2 text-sm text-gray-500">
            {EmployeeCode} {UserName ? `• @${UserName}` : ''}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Current Status:</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                isActive
                  ? 'bg-green-100 text-green-800 border border-green-200'
                  : 'bg-red-100 text-red-700 border border-red-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
              {isActive ? 'Active' : 'Deactive'}
            </span>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Designation" value={DesignationName} />
        <Detail label="Department" value={DepartmentName} />
        <Detail label="Role" value={RoleName} />
        <Detail label="Shift" value={ShiftName} />
        <Detail label="Branch" value={BranchName} />
        <Detail label="Company" value={CompanyName} />
        <Detail label="Employee Type" value={EmployeeType} />
        <Detail label="Joining Date" value={formatDate(JoiningDate)} />
        <Detail label="Confirmation Date" value={formatDate(ConfirmationDate)} />
        <Detail label="Email" value={UserEmail} />
        <Detail label="Mobile" value={MobileNo} />
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {/* Actions */}
      <div className="mt-5 flex justify-end gap-3 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition disabled:opacity-50"
        >
          Cancel
        </button>

        {isActive ? (
          <button
            type="button"
            onClick={() => updateStatus(false)}
            disabled={loading}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Deactivating…' : 'Deactivate'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => updateStatus(true)}
            disabled={loading}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Activating…' : 'Activate'}
          </button>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex flex-col">
      <span className="text-[11px] uppercase tracking-wide text-gray-400">
        {label}
      </span>
      <span className="mt-0.5 text-sm text-gray-800 break-words">
        {value || '—'}
      </span>
    </div>
  );
}

export default ActiveDeactiveEmployee;