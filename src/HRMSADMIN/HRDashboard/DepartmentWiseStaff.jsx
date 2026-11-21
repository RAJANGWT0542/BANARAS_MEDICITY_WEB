import { useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTotalHeadCount } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

const DepartmentWiseStaff = ({
  departmentIds: propDepartmentIds,
  assignedDeptsLoaded: propAssignedDeptsLoaded,
}) => {
  const {
    user,
    refreshKey,
    assignedDepartments,
    allAssignedDepartmentData,
    assignedDeptsLoaded: authAssignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
  } = useAuth();

  const companyId = user?.CompanyId;
  const branchIds = user?.BranchId;
  const roleName = user?.RoleName;
  const isAdmin =
    String(roleName || '')
      .trim()
      .toLowerCase() === 'admin';

  const assignedDeptsLoaded =
    propAssignedDeptsLoaded !== undefined ? propAssignedDeptsLoaded : authAssignedDeptsLoaded;

  // Use TopNav selected departmentIds if set, otherwise passed prop or Admin assigned departments (null for Super Admin)
  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) {
      return selectedDepartmentIds;
    }
    if (propDepartmentIds !== undefined) {
      return propDepartmentIds;
    }
    if (!isAdmin) return null;

    const list =
      Array.isArray(assignedDepartments) && assignedDepartments.length > 0
        ? assignedDepartments
        : Array.isArray(allAssignedDepartmentData)
          ? allAssignedDepartmentData.filter(
              (item) =>
                item.IsAssigned === true ||
                item.IsAssigned === 1 ||
                item.IsAssigned === 'true' ||
                item.IsAssigned === '1'
            )
          : [];

    const ids = list
      .map((item) => item.DepartmentId)
      .filter(Boolean)
      .join(',');

    return ids || null;
  }, [
    selectedDepartmentIds,
    propDepartmentIds,
    isAdmin,
    assignedDepartments,
    allAssignedDepartmentData,
  ]);

  // Ensure assigned departments are fetched for Admin if loaded directly
  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded && fetchAssignDepartmentApi) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  const isQueryEnabled = !!(companyId && branchIds) && (!isAdmin || assignedDeptsLoaded);

  const {
    data: departments = [],
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: ['departmentWiseStaff', companyId, branchIds, departmentIds, roleName, refreshKey],

    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;

      const response = await getTotalHeadCount(
        companyId,
        branchIds ? String(branchIds) : null,
        targetDeptIds
      );

      console.log('Department head count API:', response);

      if (response?.status === 1) {
        return (response?.data || []).map((dept) => ({
          id: dept.DepartmentId,
          name: dept.DepartmentName,
          shortName: dept.DepartmentShortName,
          code: dept.DepartmentCode,
          branchId: dept.BranchId,
          employees: Number(dept.EmployeeCount) || 0,
        }));
      }

      return [];
    },

    enabled: isQueryEnabled,
  });
  const error = queryError ? 'Failed to load department data.' : null;

  // Max employees from API data
  const maxEmployees = Math.max(...departments.map((d) => d.employees), 1);

  // Dynamic axis max — adapts to data size
  const roundTo = maxEmployees <= 20 ? 5 : maxEmployees <= 100 ? 10 : 50;
  const axisMax = Math.max(roundTo, Math.ceil(maxEmployees / roundTo) * roundTo);
  const axisSteps = 5;
  const axisLabels = Array.from({ length: axisSteps + 1 }, (_, i) =>
    Math.round((axisMax / axisSteps) * i)
  );

  const barColors = [
    'bg-sky-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-violet-500',
    'bg-cyan-500',
    'bg-rose-400',
    'bg-orange-400',
    'bg-indigo-400',
    'bg-teal-500',
    'bg-blue-400',
  ];

  // Bar container fixed width (in px) — change 180 to whatever you prefer
  const BAR_WIDTH = 180;

  return (
    <section
      id="people"
      className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm max-h-[25vh] overflow-y-auto"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">Department-wise Staff</h3>
        {/* <button
          type="button"
          className="shrink-0 text-xs font-medium text-sky-600 hover:text-sky-800"
        >
          View Details
        </button> */}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8 text-xs text-slate-500">
          <div className="w-5 h-5 border-2 border-slate-200 border-t-sky-500 rounded-full animate-spin mr-2" />
          Loading...
        </div>
      )}

      {/* Error */}
      {!loading && error && <div className="py-6 text-center text-xs text-red-600">{error}</div>}

      {/* Empty */}
      {!loading && !error && departments.length === 0 && (
        <div className="py-6 text-center text-xs text-slate-400">No department data found.</div>
      )}

      {/* Data */}
      {!loading && !error && departments.length > 0 && (
        <>
          <div className="space-y-2">
            {departments.map((department, index) => (
              <div
                key={`${department.id}-${department.branchId ?? index}`}
                className="grid grid-cols-[90px_minmax(0,1fr)_30px] items-center gap-2"
              >
                <span
                  className="truncate text-right text-[10px] text-slate-600"
                  title={department.name}
                >
                  {department.name}
                </span>

                <div className="flex justify-start">
                  <div
                    className="h-3.5 overflow-hidden rounded-sm bg-slate-100"
                    style={{ width: `${BAR_WIDTH}px` }}
                  >
                    <div
                      className={`h-full rounded-sm ${
                        barColors[index % barColors.length]
                      } transition-all duration-500`}
                      style={{
                        width: `${(department.employees / axisMax) * 100}%`,
                      }}
                      title={`${department.employees} employees`}
                    />
                  </div>
                </div>

                <span className="text-[10px] font-semibold tabular-nums text-slate-700">
                  {department.employees}
                </span>
              </div>
            ))}
          </div>

          {/* Axis labels — aligned under the fixed-width bar area */}
          <div className="mt-3 flex border-t border-slate-100 pt-2 pl-[98px] text-[9px] text-slate-400">
            <div className="flex justify-between" style={{ width: `${BAR_WIDTH}px` }}>
              {axisLabels.map((number) => (
                <span key={number}>{number}</span>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default DepartmentWiseStaff;
