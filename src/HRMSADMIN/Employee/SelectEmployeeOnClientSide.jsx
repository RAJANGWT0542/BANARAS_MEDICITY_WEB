// src/pages/.../SelectEmployeeOnClientSide.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { allowClientSideEmployeeCheckIn, getAllEmployeeListApi } from '../../../Api/hrms';
import {
  Search,
  User,
  Briefcase,
  CheckCircle,
  UserPlus,
  Mail,
} from 'lucide-react';
import { getProfileImage } from '../../utils/imgeUtils';
import { toast } from 'react-toastify';

function SelectEmployeeOnClientSide({onClose}) {
  const { user, allEmployees, setAllEmployees,refreshApp, selectedDepartmentIds, assignedDepartmentIds } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: 0,
    hospitalId: 0,
    hospitalName: '',
    fromDate: new Date().toISOString(),
    toDate: new Date().toISOString(),
    isAllowed: true,
    isActive: true,
    reason: '',
    createdBy: 0,
  });

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const isAdmin = String(user?.RoleName || '').trim().toLowerCase() === 'admin';
  const effectiveDepartmentIds =
    selectedDepartmentIds || (isAdmin ? assignedDepartmentIds : null) || null;

  useEffect(() => {
    getAllEmployeeBranchWise();
  }, [companyId, branchId, effectiveDepartmentIds]);

  const getAllEmployeeBranchWise = async () => {
    const payload = {
      companyId: companyId,
      branchIds: String(branchId),
      departmentIds: effectiveDepartmentIds,
      roleName: user?.RoleName || null,
    };
    try {
      const response = await getAllEmployeeListApi(payload);
      if (response.status === 1) {
        setAllEmployees(response?.data);
      }
    } catch (error) {
      console.log('employees get error:', error);
    }
  };

  const filteredEmployees =
    allEmployees?.filter(
      (employee) =>
        employee.EmployeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.EmployeeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.UserName?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    setFormData({
      ...formData,
      employeeId: employee.EmployeeId,
      createdBy: user?.EmployeeId || 0,
    });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await allowClientSideEmployeeCheckIn(formData);
      if (response?.status === 1) {
        toast.success(response?.message, 'success');
        refreshApp()
        onClose()
      } else {
        toast.error(response?.message, 'error');
      }
    } catch (error) {
      console.error('Check-in error:', error);
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8">
        {/* ------------------ LEFT: Employee Directory ------------------ */}
        <div className="w-full">
          <div className="p-3 sm:p-5">
            {/* Search Input */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 inputBox text-sm"
                placeholder="Search by name, code, or username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Employee List */}
            <div className="space-y-2 max-h-[400px] lg:max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee) => (
                  <div
                    key={employee.EmployeeId}
                    className={`group p-3 sm:p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                      selectedEmployee?.EmployeeId === employee.EmployeeId
                        ? 'border-[#042E41] bg-[#042E41]/10 shadow-md'
                        : 'border-slate-200 hover:border-[#042E41] hover:bg-[#042E41]/10'
                    }`}
                    onClick={() => handleEmployeeSelect(employee)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      {/* Left: avatar + info */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-[#042E41]/20 flex items-center justify-center textColor font-semibold text-sm overflow-hidden flex-shrink-0">
                          {employee?.ProfileImageBase64 ? (
                            <img
                              src={getProfileImage(employee?.ProfileImageBase64)}
                              alt={employee?.EmployeeName || 'Employee'}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            employee?.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h6 className="font-medium text-slate-800 group-hover:text-[#042E41] empName transition-colors truncate">
                            {employee.EmployeeName}
                          </h6>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1 truncate">
                              <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate">{employee.EmployeeCode}</span>
                            </span>
                            <span className="flex items-center gap-1 truncate">
                              <User className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate">{employee.DesignationName}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: status badge + check */}
                      <div className="flex items-center gap-2 self-start sm:self-auto flex-shrink-0">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                            employee.EmploymentStatus === 'Active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {employee.EmploymentStatus}
                        </span>
                        {selectedEmployee?.EmployeeId === employee.EmployeeId && (
                          <CheckCircle className="w-5 h-5 textColor flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500 font-medium">No employees found</p>
                  <p className="text-slate-400 text-sm">Try adjusting your search</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ------------------ RIGHT: Selection Form ------------------ */}
        <div className="w-full border-t lg:border-t-0 lg:border-l border-gray-200 pt-4 lg:pt-0 lg:pl-4">
          <div className="p-3 sm:p-6">
            {selectedEmployee ? (
              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                {/* Selected Employee Info */}
                <div className="bg-gradient-to-r from-[#042E41]/10 to-[#042E41]/10 rounded-xl p-4 sm:p-5 border border-[#042E41]/20">
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#042E41]/20 flex items-center justify-center textColor font-bold text-lg sm:text-xl flex-shrink-0 overflow-hidden">
                      {selectedEmployee?.ProfileImageBase64 ? (
                        <img
                          src={getProfileImage(selectedEmployee.ProfileImageBase64)}
                          alt={selectedEmployee?.EmployeeName || 'Employee'}
                          className="w-full h-full object-cover rounded-full"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <span>
                          {selectedEmployee?.EmployeeName?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-800 text-base sm:text-lg truncate">
                        {selectedEmployee.EmployeeName}
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1 text-xs sm:text-sm text-slate-600">
                        <span className="flex items-center gap-1 truncate">
                          <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{selectedEmployee.EmployeeCode}</span>
                        </span>
                        <span className="flex items-center gap-1 truncate">
                          <User className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{selectedEmployee.DesignationName}</span>
                        </span>
                        {selectedEmployee.Email && (
                          <span className="flex items-center gap-1 sm:col-span-2 truncate">
                            <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{selectedEmployee.Email}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hospital Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Hospital Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 inputBox text-sm"
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      From Date
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full px-3 sm:px-4 py-2.5 inputBox text-sm"
                      name="fromDate"
                      value={formData.fromDate.slice(0, 16)}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      To Date
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full px-3 sm:px-4 py-2.5 inputBox text-sm"
                      name="toDate"
                      value={formData.toDate.slice(0, 16)}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Reason
                  </label>
                  <textarea
                    className="w-full px-4 py-2.5 inputBox text-sm resize-none"
                    name="reason"
                    rows="3"
                    value={formData.reason}
                    onChange={handleInputChange}
                    placeholder="Enter reason for assignment..."
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 sm:py-3.5 px-4 addButton flex items-center justify-center gap-2 ${
                    isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>Submit Assignment</>
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-12 sm:py-16">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <UserPlus className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300" />
                </div>
                <h4 className="text-lg sm:text-xl font-semibold text-slate-700 mb-2">
                  No Employee Selected
                </h4>
                <p className="text-sm text-slate-400 max-w-sm mx-auto px-4">
                  Please select an employee from the directory to begin the assignment process.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SelectEmployeeOnClientSide;