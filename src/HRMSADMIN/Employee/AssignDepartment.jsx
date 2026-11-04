
import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  assignDepartmentApi,
  getAssignedDepartmentListApi,
} from '../../../Api/hrms';

function AssignDepartment({ employee, onClose, allemployeeData }) {
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [isLoadingDepts, setIsLoadingDepts] = useState(false);

  const [selectedDeptIds, setSelectedDeptIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // ---------------------------------------
  // Normalize API response
  // ---------------------------------------

  const normalizeResponse = (response) => {
    let result = response?.data ?? response;

    // Handle API response wrapped inside another data property
    if (result && !Array.isArray(result) && result.data) {
      result = result.data;
    }

    return result;
  };

  // ---------------------------------------
  // Fetch all departments with assignment status
  // ---------------------------------------

  const fetchAssignedDepartment = async () => {
    if (!employee?.EmployeeId) return;

    setIsLoadingDepts(true);

    try {
      const response = await getAssignedDepartmentListApi(
        employee.EmployeeId
      );

      console.log('Assigned Department List:', response);

      const result = normalizeResponse(response);

      // Handle API result
      if (!Array.isArray(result)) {
        if (result?.status === 0) {
          throw new Error(result.message || 'Failed to load departments.');
        }

        throw new Error('Invalid department response.');
      }

      setDepartments(result);

      // Preselect already assigned departments
      const preselected = result
        .filter(
          (d) =>
            d.IsAssigned === true ||
            d.IsAssigned === 1 ||
            d.IsAssigned === 'true' ||
            d.IsAssigned === '1'
        )
        .map((d) => Number(d.DepartmentId));

      setSelectedDeptIds(preselected);

    } catch (error) {
      console.log('Error fetching departments:', error);

      setMessage({
        type: 'error',
        text:
          error?.response?.data?.message ||
          error?.message ||
          'Failed to load departments.',
      });

    } finally {
      setIsLoadingDepts(false);
    }
  };

  // ---------------------------------------
  // Initial department fetch
  // ---------------------------------------

  useEffect(() => {
    fetchAssignedDepartment();
  }, [employee?.EmployeeId]);

  // ---------------------------------------
  // Assigned department IDs
  // ---------------------------------------

  const assignedDeptIds = useMemo(() => {
    return departments
      .filter(
        (d) =>
          d.IsAssigned === true ||
          d.IsAssigned === 1 ||
          d.IsAssigned === 'true' ||
          d.IsAssigned === '1'
      )
      .map((d) => Number(d.DepartmentId));
  }, [departments]);

  // ---------------------------------------
  // Search filter
  // ---------------------------------------

  const filteredDepartments = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    if (!term) return departments;

    return departments.filter((dep) => {
      const name = (dep?.DepartmentName || '').toLowerCase();

      const code = (
        dep?.DepartmentCode ||
        dep?.DeptCode ||
        ''
      ).toLowerCase();

      return name.includes(term) || code.includes(term);
    });
  }, [departments, searchTerm]);

  // ---------------------------------------
  // Select All states
  // ---------------------------------------

  const allSelected =
    filteredDepartments.length > 0 &&
    filteredDepartments.every((d) =>
      selectedDeptIds.includes(Number(d.DepartmentId))
    );

  const someSelected =
    filteredDepartments.some((d) =>
      selectedDeptIds.includes(Number(d.DepartmentId))
    ) && !allSelected;

  // ---------------------------------------
  // Toggle single department
  // ---------------------------------------

  const handleToggleDepartment = (deptId) => {
    const id = Number(deptId);

    setMessage({ type: '', text: '' });

    setSelectedDeptIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // ---------------------------------------
  // Select All / Unselect All
  // ---------------------------------------

  const handleSelectAll = () => {
    setMessage({ type: '', text: '' });

    const visibleIds = filteredDepartments.map((d) =>
      Number(d.DepartmentId)
    );

    if (allSelected) {
      setSelectedDeptIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedDeptIds((prev) =>
        Array.from(new Set([...prev, ...visibleIds]))
      );
    }
  };

  // ---------------------------------------
  // Submit department assignments
  // ---------------------------------------

  const handleSubmit = async () => {
    if (!employee?.EmployeeId) {
      setMessage({
        type: 'error',
        text: 'Employee not found.',
      });
      return;
    }

    if (!user?.UserId) {
      setMessage({
        type: 'error',
        text: 'User information not found.',
      });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    // Send complete selected department list
    const payload = {
      employeeId: employee.EmployeeId,
      departmentIds: selectedDeptIds.join(','),
      modifiedBy: user.UserId,
    };

    console.log('Assign Department Payload:', payload);

    try {
      const response = await assignDepartmentApi(payload);

      console.log('Assign Department Response:', response);

      const result = normalizeResponse(response);

      // Handle stored procedure error response
      const responseItem = Array.isArray(result)
        ? result[0]
        : result;

      if (
        responseItem?.status === 0 ||
        responseItem?.Status === 0
      ) {
        throw new Error(
          responseItem?.message ||
          responseItem?.Message ||
          'Failed to update departments.'
        );
      }

      setMessage({
        type: 'success',
        text:
          responseItem?.message ||
          responseItem?.Message ||
          'Employee departments updated successfully.',
      });

      // Refresh department assignment status
      await fetchAssignedDepartment();

      // Close after successful update
      setTimeout(() => {
        onClose?.();
      }, 1000);

    } catch (error) {
      console.log('Assign Department Error:', error);

      setMessage({
        type: 'error',
        text:
          error?.response?.data?.message ||
          error?.response?.data?.Message ||
          error?.message ||
          'Failed to update departments. Please try again.',
      });

    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------
  // UI
  // ---------------------------------------

  return (
    <div className="w-full">

      {/* Employee Information */}
      <div className="mb-3">
        <p
          className="text-sm font-semibold"
          style={{ color: '#042e41' }}
        >
          Employee: {employee?.FirstName} {employee?.LastName}
        </p>

        <p className="text-xs text-gray-500">
          Employee Code: {employee?.EmployeeCode}
        </p>
      </div>

      {/* Search + Select All */}
      <div className="flex flex-row justify-between items-center gap-2 pb-3 mb-2">

        <label
          className="flex items-center gap-2 font-semibold cursor-pointer text-sm"
          style={{ color: '#042e41' }}
        >
          <input
            type="checkbox"
            checked={allSelected}
            ref={(el) => {
              if (el) el.indeterminate = someSelected;
            }}
            onChange={handleSelectAll}
            disabled={isLoadingDepts || isSubmitting}
            className="w-4 h-4 cursor-pointer"
            style={{ accentColor: '#042e41' }}
          />

          Select All ({selectedDeptIds.length}/{departments.length})
        </label>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by department name or code..."
          disabled={isLoadingDepts || isSubmitting}
          className="w-2/3 inputBox px-3 py-2 text-sm focus:outline-none focus:ring-2"
        />
      </div>

      {/* Department List */}
      <div
        className="flex flex-col border rounded max-h-96 overflow-y-auto"
        style={{ borderColor: '#042e41' }}
      >

        {isLoadingDepts && (
          <p className="p-4 text-gray-500 text-center">
            Loading departments...
          </p>
        )}

        {!isLoadingDepts && filteredDepartments.length === 0 && (
          <p className="p-4 text-gray-500 text-center">
            {searchTerm
              ? 'No matching departments found.'
              : 'No departments found.'}
          </p>
        )}

        {!isLoadingDepts &&
          filteredDepartments.map((dep, index) => {
            const deptId = Number(dep.DepartmentId);

            const isChecked = selectedDeptIds.includes(deptId);

            const isAlreadyAssigned = assignedDeptIds.includes(deptId);

            return (
              <label
                key={deptId}
                className="flex flex-row justify-between items-center gap-2 px-3 py-2 border-b last:border-b-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: isChecked
                    ? '#e6eef1'
                    : 'transparent',
                  borderColor: '#042e41',
                }}
              >
                <div className="flex items-center gap-2">

                  <span className="text-gray-500">
                    {index + 1}.
                  </span>

                  <div className="flex flex-col">

                    <p
                      className="font-medium"
                      style={{ color: '#042e41' }}
                    >
                      {dep?.DepartmentName}
                    </p>

                    {(dep?.DepartmentCode || dep?.DeptCode) && (
                      <span className="text-xs text-gray-500">
                        Code: {dep.DepartmentCode || dep.DeptCode}
                      </span>
                    )}

                    {isAlreadyAssigned && (
                      <span className="text-xs text-green-600">
                        Already Assigned
                      </span>
                    )}

                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleToggleDepartment(deptId)}
                  disabled={isSubmitting}
                  className="w-4 h-4 cursor-pointer"
                  style={{ accentColor: '#042e41' }}
                />

              </label>
            );
          })}
      </div>

      {/* Selected / Assigned Counts */}
      <div className="flex justify-between items-center mt-2">

        <p className="text-xs text-gray-500">
          Selected Departments: {selectedDeptIds.length}
        </p>

        <p className="text-xs text-gray-500">
          Already Assigned: {assignedDeptIds.length}
        </p>

      </div>

      {/* Status Message */}
      {message.text && (
        <p
          className={`text-sm mt-3 ${
            message.type === 'success'
              ? 'text-green-600'
              : 'text-red-600'
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Footer Buttons */}
      <div className="flex justify-end gap-2 mt-4">

        <button
          className="px-4 py-2 border rounded transition-colors"
          onClick={onClose}
          disabled={isSubmitting}
          style={{
            borderColor: '#042e41',
            color: '#042e41',
          }}
        >
          Cancel
        </button>

        <button
          className="px-4 py-2 text-white rounded disabled:opacity-50 transition-colors"
          style={{ backgroundColor: '#042e41' }}
          disabled={isSubmitting || isLoadingDepts}
          onClick={handleSubmit}
        >
          {isSubmitting ? 'Updating...' : 'Update Departments'}
        </button>

      </div>
    </div>
  );
}

export default AssignDepartment;
