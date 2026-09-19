import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  X,
  User,
  Home,
  CreditCard,
  FileText,
  UserCircle,
  Shield,
  Lock,
  Search,
} from 'lucide-react';
import {
  employeeUpdatePermissionApi,
  employeeUpdatePermissionAllowApi,
  updatePersionalInformationEnableDisable,
} from '../../../Api/hrms';
import { toast } from 'react-toastify';

function EmployeeAllowPermission() {
  const { user, allEmployees } = useAuth();

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [imageError, setImageError] = useState({});
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Permissions state
  const [permissions, setPermissions] = useState({
    address: false,
    bank: false,
    document: false,
    personalInformation: false,
  });

  // Permission types
  const PERMISSION_TYPES = {
    Address: 0,
    Bank: 1,
    Document: 2,
    PersonalInformation: 3,
  };

  console.log(allEmployees);

  // Filter employees based on search term
  const filteredEmployees = React.useMemo(() => {
    if (!allEmployees) return [];
    if (!searchTerm.trim()) return allEmployees;

    const searchLower = searchTerm.toLowerCase().trim();

    return allEmployees.filter((employee) => {
      const employeeName = (employee?.EmployeeName || employee?.employeeName || '').toLowerCase();
      const employeeCode = (employee?.EmployeeCode || employee?.employeeCode || '').toLowerCase();
      const department = (employee?.DepartmentName || employee?.departmentName || '').toLowerCase();
      const email = (
        employee?.Email ||
        employee?.email ||
        employee?.officialEmail ||
        ''
      ).toLowerCase();
      const designation = (
        employee?.DesignationName ||
        employee?.designationName ||
        ''
      ).toLowerCase();

      return (
        employeeName.includes(searchLower) ||
        employeeCode.includes(searchLower) ||
        department.includes(searchLower) ||
        email.includes(searchLower) ||
        designation.includes(searchLower)
      );
    });
  }, [allEmployees, searchTerm]);

  // Handle employee click - open modal
  const handleEmployeeClick = (employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
    fetchEmployeePermissions(employee?.EmployeeId || employee?.employeeId);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
    setPermissions({
      address: false,
      bank: false,
      document: false,
      personalInformation: false,
    });
  };

  // Toggle expand row
  const toggleExpand = (employeeId) => {
    setExpandedId((prev) => (prev === employeeId ? null : employeeId));
  };

  // Get profile image source
  const getProfileImage = (employee) => {
    const image =
      employee?.ProfileImageBase64 ||
      employee?.profileImageBase64 ||
      employee?.profilePhoto ||
      null;

    if (!image) {
      return null;
    }
    if (image.startsWith('data:image')) {
      return image;
    }
    if (image.startsWith('/9j/') || image.startsWith('iVBORw0KGgo') === false) {
      return `data:image/jpeg;base64,${image}`;
    }

    // PNG Base64
    if (image.startsWith('iVBORw0KGgo')) {
      return `data:image/png;base64,${image}`;
    }

    return image;
  };

  // Get employee initials
  const getInitials = (employee) => {
    if (employee?.EmployeeName) {
      return employee.EmployeeName.charAt(0).toUpperCase();
    }
    if (employee?.employeeName) {
      return employee.employeeName.charAt(0).toUpperCase();
    }
    if (employee?.firstName) {
      return employee.firstName.charAt(0).toUpperCase();
    }
    return 'E';
  };

  // Get status color
  const getStatusColor = (isActive) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  // Fetch employee permissions
  const fetchEmployeePermissions = async (employeeId) => {
    setLoading(true);
    try {
      const response = await employeeUpdatePermissionApi(employeeId);
      console.log('Permissions response:', response);

      if (response?.data) {
        setPermissions({
          address: response.data.AddressDetailsUpdate || false,
          bank: response.data.BankDetailsUpdate || false,
          document: response.data.DocumentDetailsUpdate || false,
          personalInformation: response.data.PersonalInformationUpdate || false,
        });
      }
    } catch (error) {
      console.log('Error fetching permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update permission
  const updatePermission = async (type, isAllowed) => {
    if (!selectedEmployee) return;
    setUpdating(true);

    // Handle Personal Information separately
    if (type === PERMISSION_TYPES.PersonalInformation) {
      await updatePersonalInformation(isAllowed);
      setUpdating(false);
      return;
    }

    try {
      const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
      const payload = {
        employeeId: employeeId,
        type: type,
        isEmployeeUpdateAllowed: isAllowed,
      };
      console.log('Update Permission Payload:', JSON.stringify(payload, null, 2));
      const response = await employeeUpdatePermissionAllowApi(payload);
      console.log('Update Permission Response:', response);

      if (response?.status === 1 || response?.success) {
        updateLocalPermission(type, isAllowed);
        toast.success(response?.message || 'Permission updated successfully!');
      } else {
        toast.warning(response?.message || 'Failed to update permission');
        fetchEmployeePermissions(employeeId);
      }
    } catch (error) {
      console.log('Error updating permission:', error);
      toast.error('Error updating permission');
      const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
      fetchEmployeePermissions(employeeId);
    } finally {
      setUpdating(false);
    }
  };

  // Update Personal Information permission
  const updatePersonalInformation = async (isAllowed) => {
    try {
      const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
      const payload = {
        employeeId: employeeId,
        modifyAllowed: isAllowed,
      };
      console.log('Personal Info Update Payload:', payload);
      const response = await updatePersionalInformationEnableDisable(payload);
      console.log('Personal Info Update Response:', response);

      if (response?.status === 1 || response?.success) {
        setPermissions((prev) => ({
          ...prev,
          personalInformation: isAllowed,
        }));
        toast.success(response?.message || 'Personal Information permission updated!');
      } else {
        toast.warning(response?.message || 'Failed to update personal information permission');
        const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
        fetchEmployeePermissions(employeeId);
      }
    } catch (error) {
      console.log('Error updating personal information:', error);
      toast.error('Error updating personal information permission');
      const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
      fetchEmployeePermissions(employeeId);
    }
  };

  // Update local permission state
  const updateLocalPermission = (type, value) => {
    const permissionMap = {
      [PERMISSION_TYPES.Address]: 'address',
      [PERMISSION_TYPES.Bank]: 'bank',
      [PERMISSION_TYPES.Document]: 'document',
    };

    const key = permissionMap[type];
    if (key) {
      setPermissions((prev) => ({
        ...prev,
        [key]: value,
      }));
    }
  };

  // Toggle permission switch
  const handleToggle = (type, key) => {
    const newValue = !permissions[key];
    setPermissions((prev) => ({
      ...prev,
      [key]: newValue,
    }));
    updatePermission(type, newValue);
  };

  // Toggle all permissions
  const toggleAllPermissions = async (value) => {
    if (!selectedEmployee) return;

    setUpdating(true);
    try {
      const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;

      // Update all permissions including Personal Information
      const updatePromises = [
        employeeUpdatePermissionAllowApi({
          employeeId: employeeId,
          type: PERMISSION_TYPES.Address,
          isEmployeeUpdateAllowed: value,
        }),
        employeeUpdatePermissionAllowApi({
          employeeId: employeeId,
          type: PERMISSION_TYPES.Bank,
          isEmployeeUpdateAllowed: value,
        }),
        employeeUpdatePermissionAllowApi({
          employeeId: employeeId,
          type: PERMISSION_TYPES.Document,
          isEmployeeUpdateAllowed: value,
        }),
        updatePersionalInformationEnableDisable({
          employeeId: employeeId,
          modifyAllowed: value,
        }),
      ];

      const responses = await Promise.all(updatePromises);
      const allSuccessful = responses.every((res) => res?.status === 1 || res?.success);

      if (allSuccessful) {
        setPermissions({
          address: value,
          bank: value,
          document: value,
          personalInformation: value,
        });
        toast.success('All permissions updated successfully!');
      } else {
        toast.error('Some permissions failed to update');
        fetchEmployeePermissions(employeeId);
      }
    } catch (error) {
      console.log('Error updating all permissions:', error);
      toast.error('Failed to update permissions');
      const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
      fetchEmployeePermissions(employeeId);
    } finally {
      setUpdating(false);
    }
  };

  // Check if any permission is enabled
  const hasAnyPermission = Object.values(permissions).some((val) => val === true);

  // Permission list for rendering
  const permissionList = [
    {
      key: 'address',
      type: PERMISSION_TYPES.Address,
      label: 'Address',
      icon: Home,
      description: 'Allow employee to update address details',
    },
    {
      key: 'bank',
      type: PERMISSION_TYPES.Bank,
      label: 'Bank Details',
      icon: CreditCard,
      description: 'Allow employee to update bank account information',
    },
    {
      key: 'document',
      type: PERMISSION_TYPES.Document,
      label: 'Documents',
      icon: FileText,
      description: 'Allow employee to update document information',
    },
    {
      key: 'personalInformation',
      type: PERMISSION_TYPES.PersonalInformation,
      label: 'Personal Information',
      icon: UserCircle,
      description: 'Allow employee to update personal information',
    },
  ];

  // Clear search
  const clearSearch = () => {
    setSearchTerm('');
  };

  // Modal Component
  const Modal = ({ isOpen, onClose, employee }) => {
    if (!isOpen || !employee) return null;

    const profileImage = getProfileImage(employee);
    const employeeId = employee?.EmployeeId || employee?.employeeId;

    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        {/* Modal */}
        <div
          className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border-2 border-blue-200">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={employee?.EmployeeName || employee?.employeeName || 'Employee'}
                    className="h-full w-full object-cover"
                    onError={() => setImageError((prev) => ({ ...prev, [employeeId]: true }))}
                  />
                ) : (
                  <span className="text-white font-bold text-sm  h-full w-full flex items-center justify-center">
                    {employee?.employeeName?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 capitalize">
                  {employee?.EmployeeName || employee?.employeeName || 'Employee'}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {/* Employee Code */}
                  <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-100 font-medium">
                    {employee?.EmployeeCode || employee?.employeeCode || 'N/A'}
                  </span>

                  {/* Department */}
                  <span className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 border border-purple-100 font-medium">
                    {employee?.DepartmentName || employee?.departmentName || 'N/A'}
                  </span>

                  {/* Designation */}
                  <span className="px-2.5 py-1 rounded-md bg-green-50 text-green-700 border border-green-100 font-medium">
                    {employee?.DesignationName || employee?.designationName || 'N/A'}
                  </span>

                  {/* Employee Type */}
                  <span className="px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 border border-orange-100 font-medium">
                    {employee?.EmployeeType || employee?.employeeType || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center pointer rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto flex-1">
            {/* Loading State */}
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#042E41] mx-auto"></div>
                  <p className="text-gray-400 text-sm mt-2">Loading permissions...</p>
                </div>
              </div>
            ) : (
              <>
                {/* Permissions Section */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Lock size={20} className="textColor" />
                    <h3 className="text-md font-semibold text-gray-900">Manage Permissions</h3>
                    <span className="text-xs text-gray-400 ml-2">
                      ({Object.values(permissions).filter((v) => v).length} selected)
                    </span>
                  </div>

                  {/* Toggle All Button */}
                  <button
                    type="button"
                    onClick={() => toggleAllPermissions(!hasAnyPermission)}
                    disabled={updating}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between mb-4 transition-colors ${
                      hasAnyPermission
                        ? 'bg-green-50 border-green-200 hover:bg-green-100'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    } ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <Shield
                        size={20}
                        className={hasAnyPermission ? 'text-green-600' : 'text-gray-400'}
                      />
                      <span
                        className={`text-sm font-medium ${hasAnyPermission ? 'text-green-700' : 'text-gray-700'}`}
                      >
                        {hasAnyPermission ? 'Disable All Permissions' : 'Enable All Permissions'}
                      </span>
                    </div>
                    <span
                      className={`text-sm ${hasAnyPermission ? 'text-green-600' : 'text-gray-400'}`}
                    >
                      {hasAnyPermission ? '✓' : '○'}
                    </span>
                  </button>

                  {/* Permission Switches */}
                  <div className="space-y-3">
                    {permissionList.map((item) => {
                      const Icon = item.icon;
                      const isEnabled = permissions[item.key] || false;

                      return (
                        <div
                          key={item.key}
                          className={`p-4 rounded-xl border flex items-center justify-between transition-colors ${
                            isEnabled
                              ? 'bg-[#042E41]/20 border-[#042E41]/10'
                              : 'bg-gray-50 border-gray-200'
                          } ${updating ? 'opacity-50' : ''}`}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <div
                              className={`h-9 w-9 rounded-full flex items-center justify-center ${
                                isEnabled ? 'bg-[#042E41]/20' : 'bg-gray-300/20'
                              }`}
                            >
                              <Icon
                                size={18}
                                className={isEnabled ? 'textColor' : 'text-gray-400'}
                              />
                            </div>
                            <div className="flex-1">
                              <p
                                className={`text-sm font-medium ${isEnabled ? 'text-gray-900' : 'text-gray-600'}`}
                              >
                                {item.label}
                              </p>
                              <p className="text-xs text-gray-400">{item.description}</p>
                            </div>
                          </div>

                          {/* Custom Switch */}
                          <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0">
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={isEnabled}
                              onChange={() => handleToggle(item.type, item.key)}
                              disabled={updating}
                            />
                            <div
                              className={`w-11 h-6 rounded-full transition-colors ${
                                isEnabled ? 'bg-[#033047ff]' : 'bg-gray-300'
                              } peer-focus:ring-4 peer-focus:ring-blue-300 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                                isEnabled
                                  ? 'after:translate-x-full after:border-white'
                                  : 'after:border-gray-300'
                              }`}
                            ></div>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen ">
      <div className=" mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-md font-bold text-gray-900">Employee Allow Permission</h1>
          <p className="text-gray-500 text-xs mt-1">Total Employees: {allEmployees?.length || 0}</p>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by Name, Employee Code, Department, Designation, or Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 inputBox text-sm"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Search Results Count */}
          {searchTerm && (
            <div className="mt-2 text-sm text-gray-500">
              Found {filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''}
              {filteredEmployees.length === 0 && ' matching your search'}
            </div>
          )}
        </div>

        {/* Employee Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              {/* Table Header */}
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Dep/Des
                  </th>
                  {/* <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Designation
                  </th> */}
                  {/* <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Branch
                  </th> */}
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Action
                  </th>
                  {/* <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Expand
                  </th> */}
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-gray-200">
                {filteredEmployees?.map((employee, index) => {
                  const employeeId = employee?.EmployeeId || employee?.employeeId || index;
                  const isExpanded = expandedId === employeeId;
                  const profileImage = getProfileImage(employee);
                  const hasImageError = imageError[employeeId];

                  return (
                    <React.Fragment key={employeeId}>
                      {/* Main Row */}
                      <tr
                        onClick={() => toggleExpand(employeeId)}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        {/* Employee */}
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <div className="h-14 w-14 rounded-full flex items-center justify-center bg-[#042E41] border-2 border-[#042E41]/10 mr-3 flex-shrink-0 overflow-hidden">
                              {profileImage && !hasImageError ? (
                                <img
                                  src={profileImage}
                                  alt={
                                    employee?.EmployeeName || employee?.employeeName || 'Employee'
                                  }
                                  className="h-full w-full rounded-full object-cover"
                                  onError={() =>
                                    setImageError((prev) => ({ ...prev, [employeeId]: true }))
                                  }
                                />
                              ) : (
                                <span className="text-white font-bold text-xs">
                                  {getInitials(employee)}
                                </span>
                              )}
                            </div>

                            <div>
                              <div className="font-medium text-gray-900 capitalize">
                                {employee?.EmployeeName || employee?.employeeName || 'N/A'}
                              </div>
                              <div className="text-gray-500 text-xs">
                                {employee?.EmployeeCode || employee?.employeeCode || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td className="px-4 py-3 text-gray-700">
                          <span>
                            {employee?.DepartmentName || employee?.departmentName || 'N/A'}
                          </span>{' '}
                          <br />
                          <span>
                            {' '}
                            {employee?.DesignationName || employee?.designationName || 'N/A'}
                          </span>
                        </td>

                        {/* Designation */}
                        {/* <td className="px-4 py-3 text-gray-700">
                          {employee?.DesignationName || employee?.designationName || 'N/A'}
                        </td> */}

                        {/* Branch */}
                        {/* <td className="px-4 py-3 text-gray-700">
                          {employee?.BranchName || employee?.branchName || 'N/A'}
                        </td> */}

                        {/* Email */}
                        <td className="px-4 py-3 text-gray-700 max-w-xs truncate">
                          {employee?.Email || employee?.email || employee?.officialEmail || 'N/A'}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee?.IsActive || employee?.employeeIsActive)}`}
                          >
                            {employee?.IsActive || employee?.employeeIsActive
                              ? 'Active'
                              : 'Inactive'}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleEmployeeClick(employee)}
                            className="px-3 py-1.5 addButton flex items-center justify-center gap-1 transition-colors duration-200 mx-auto text-xs"
                          >
                            <Shield size={14} />
                            <span>Permission</span>
                          </button>
                        </td>

                        {/* Expand */}
                        {/* <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleExpand(employeeId)}
                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            {isExpanded ? (
                              <ChevronUp size={18} className="text-gray-500" />
                            ) : (
                              <ChevronDown size={18} className="text-gray-500" />
                            )}
                          </button>
                        </td> */}
                      </tr>

                      {/* Expanded Row */}
                      {isExpanded && (
                        <tr>
                          <td colSpan="8" className="px-4 py-3 bg-gray-50">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-gray-400 text-xs">Joining Date</p>
                                <p className="text-gray-900">
                                  {employee?.JoiningDate
                                    ? new Date(employee.JoiningDate).toLocaleDateString()
                                    : 'N/A'}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Employee Type</p>
                                <p className="text-gray-900">
                                  {employee?.EmployeeType || employee?.employeeType || 'N/A'}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Mobile</p>
                                <p className="text-gray-900">
                                  {employee?.MobileNo || employee?.mobileNo || 'N/A'}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Employment Status</p>
                                <p className="text-gray-900">
                                  {employee?.EmploymentStatus || 'N/A'}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Company</p>
                                <p className="text-gray-900">{employee?.CompanyName || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Role</p>
                                <p className="text-gray-900">{employee?.RoleName || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Shift</p>
                                <p className="text-gray-900">{employee?.ShiftName || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs">Username</p>
                                <p className="text-gray-900">{employee?.UserName || 'N/A'}</p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* No Employees Found */}
        {(!allEmployees || allEmployees.length === 0) && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <User size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Employees Found</h3>
            <p className="text-sm text-gray-500">No employees are available in the system.</p>
          </div>
        )}

        {/* No Search Results */}
        {allEmployees &&
          allEmployees.length > 0 &&
          filteredEmployees.length === 0 &&
          searchTerm && (
            <div className="bg-white rounded-xl shadow-md p-12 text-center mt-4">
              <Search size={48} className="text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Found</h3>
              <p className="text-sm text-gray-500">
                No employees match your search: "{searchTerm}"
              </p>
              <button
                type="button"
                onClick={clearSearch}
                className="mt-4 text-sm text-[#042E41] font-medium hover:underline"
              >
                Clear Search
              </button>
            </div>
          )}
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} employee={selectedEmployee} />
    </div>
  );
}

export default EmployeeAllowPermission;
