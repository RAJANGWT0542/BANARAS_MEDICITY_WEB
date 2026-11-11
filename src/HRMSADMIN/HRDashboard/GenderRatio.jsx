import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, RefreshCw } from 'lucide-react';
import { getGenderEmployeeTypeApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import EmployeeStatus from './EmployeeStatus';
import EmploymentType from './EmploymentType';

const GENDER_CONFIG = [
  { name: 'Male', color: '#3B82F6' },
  { name: 'Female', color: '#EC4899' },
  { name: 'Other', color: '#F59E0B' },
];

const GenderRatio = ({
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
  const branchIds = user?.BranchId ? String(user.BranchId) : null;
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
    data,
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: [
      'genderEmploymentSummary',
      companyId,
      branchIds,
      departmentIds,
      roleName,
      refreshKey,
    ],
    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;
      const response = await getGenderEmployeeTypeApi(companyId, branchIds, targetDeptIds);
      if (
        !(response?.status === 1 || response?.status === true) ||
        !response?.data?.genderSummary
      ) {
        throw new Error(response?.message || 'Unable to fetch gender summary.');
      }
      return response.data;
    },
    enabled: isQueryEnabled,
  });

  const genderSummary = data?.genderSummary
    ? {
        Male: Number(data.genderSummary.Male) || 0,
        Female: Number(data.genderSummary.Female) || 0,
        Other: Number(data.genderSummary.Other) || 0,
        Total: Number(data.genderSummary.Total) || 0,
      }
    : {
        Male: 0,
        Female: 0,
        Other: 0,
        Total: 0,
      };

  const error = queryError
    ? queryError.response?.data?.message ||
      queryError.message ||
      'Failed to load gender summary. Please try again.'
    : '';

  const fetchGenderSummary = () => {
    refetch();
  };

  const total = genderSummary.Total;

  const categories = GENDER_CONFIG.map((item) => {
    const count = genderSummary[item.name];

    const percentage = total > 0 ? (count / total) * 100 : 0;

    return {
      ...item,
      count,
      percentage,
    };
  });

  // Build the donut chart dynamically from API values.
  let accumulatedPercentage = 0;

  const gradientParts = categories.map((item) => {
    const start = accumulatedPercentage;
    accumulatedPercentage += item.percentage;

    return `${item.color} ${start}% ${accumulatedPercentage}%`;
  });

  const chartBackground = total > 0 ? `conic-gradient(${gradientParts.join(', ')})` : '#E2E8F0';

  return (
    <>
      <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-sky-600" />

            <h3 className="text-sm font-bold text-slate-800">Gender Ratio</h3>
          </div>

          <button
            type="button"
            onClick={() => fetchGenderSummary()}
            disabled={loading}
            aria-label="Refresh gender summary"
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-sky-600 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[140px] items-center justify-center gap-2 text-xs text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            Loading gender summary...
          </div>
        ) : error ? (
          /* Error */
          <div className="flex min-h-[140px] flex-col items-center justify-center text-center">
            <p className="text-xs text-rose-600">{error}</p>

            <button
              type="button"
              onClick={() => fetchGenderSummary()}
              className="mt-2 text-xs font-semibold text-sky-600 hover:underline"
            >
              Try Again
            </button>
          </div>
        ) : (
          /* Chart and Legend */
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            {/* Donut Chart */}
            <div
              className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
              style={{ background: chartBackground }}
              role="img"
              aria-label={`Gender distribution: ${categories
                .map((item) => `${item.name} ${item.count}, ${item.percentage.toFixed(1)} percent`)
                .join(', ')}. Total employees: ${total}.`}
            >
              <div className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full bg-white">
                <span className="text-xl font-bold text-slate-800">{total}</span>

                <span className="text-[10px] text-slate-500">Total</span>
              </div>
            </div>

            {/* Gender Legend */}
            <div className="space-y-3">
              {categories.map((item) => (
                <div key={item.name} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <div>
                    <p className="text-xs font-medium text-slate-700">{item.name}</p>

                    <p className="text-[10px] text-slate-500">
                      {item.percentage.toFixed(1)}% ({item.count})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      {/* <EmploymentType EmployeeStatusData={data} departmentId={''} branchIds={''} assignedDeptsLoaded={assignedDeptsLoaded} /> */}
    </>
  );
};

export default GenderRatio;
