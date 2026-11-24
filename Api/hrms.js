import axiosInstance from '../interceptor/axiosInstance';

const normalizeIdList = (val) => {
  if (val == null) return null;
  const str = Array.isArray(val)
    ? val
        .map((v) => String(v).trim())
        .filter(Boolean)
        .join(',')
    : String(val).trim();
  if (
    !str ||
    str.toLowerCase() === 'null' ||
    str.toLowerCase() === 'all' ||
    str.toLowerCase() === 'undefined'
  ) {
    return null;
  }
  return str;
};

// login api
export const loginApi = async (payload) => {
  try {
    const response = await axiosInstance.post('Auth/Login', payload);
    return response.data;
  } catch (error) {
    console.error('Login API Error:', error.response?.data || error.message);
    throw error;
  }
};

// logout api

export const logoutApi = async (payload) => {
  try {
    const response = await axiosInstance.post('Auth/Logout', payload);
    return response.data;
  } catch (error) {
    console.error('Logout API Error:', error.response?.data || error.message);
    throw error;
  }
};

// get employee details with photo

export const getEmployeeDeatilsByEmployeeId = async (employeeId) => {
  try {
    const response = await axiosInstance.get(
      `Employee/GetEmployeeDetails?employeeId=${employeeId}`
    );
    return response.data;
  } catch (error) {
    console.error('fetch employee API Error:', error.response?.data || error.message);
    throw error;
  }
};

// api employee details

export const getTodayEmployeeDetailsApi = async (payload) => {
  try {
    const resolvedBranchIds =
      normalizeIdList(payload?.branchIds) ??
      normalizeIdList(payload?.BranchIds) ??
      normalizeIdList(payload?.branchId) ??
      normalizeIdList(payload?.BranchId) ??
      null;

    const resolvedDeptIds =
      normalizeIdList(payload?.departmentIds) ??
      normalizeIdList(payload?.DepartmentIds) ??
      normalizeIdList(payload?.departmentId) ??
      normalizeIdList(payload?.DepartmentId) ??
      null;

    const cleanPayload = {
      ...payload,
      branchIds: resolvedBranchIds,
      departmentIds: resolvedDeptIds,
      departmentId: payload?.departmentId != null ? normalizeIdList(payload.departmentId) : null,
    };

    const response = await axiosInstance.post('AdminHr/GetAttendanceDashboard', cleanPayload);
    return response.data;
  } catch (error) {
    console.error('Get Today Employee Details API Error:', error.response?.data || error.message);
    throw error;
  }
};

// get all employee in dashbaord
export const getAllEmployeeDetailsApi = async (payload) => {
  try {
    const response = await axiosInstance.post(`AdminHr/GetTodayEmployeesByStatus`, payload);
    return response.data;
  } catch (error) {
    console.error('Get All Employee Details API Error:', error.response?.data || error.message);
    throw error;
  }
};

// employee Attendance detials

export const getEmployeeAttendanceDetailsByEmployeeIdApi = async (payload) => {
  try {
    const response = await axiosInstance.post(`Employee/GetEmployeeAttendanceDetails`, payload);
    return response.data;
  } catch (error) {
    console.error(
      'Get Employee Attendance Details API Error:',
      error.response?.data || error.message
    );
    throw error;
  }
};

// get hlidays yearly

export const getHolidaysByYearApi = async (payload) => {
  try {
    const response = await axiosInstance.post(`Holiday/GetHolidays`, payload);
    return response.data;
  } catch (error) {
    console.error('Get Holidays By Year API Error:', error.response?.data || error.message);
    throw error;
  }
};

// employee birthday

export const getEmployeeBirthdayByYearApi = async (companyId, branchId, departmentId, roleName) => {
  try {
    const response = await axiosInstance.get(
      `AdminHr/GetEmployeeBirthdays?CompanyId=${companyId}&BranchId=${branchId}&DepartmentId=${departmentId}&RoleName=${roleName}`
    );
    return response.data;
  } catch (error) {
    console.error(
      'Get Employee Birthday By Year API Error:',
      error.response?.data || error.message
    );
    throw error;
  }
};

// get all employee by compy and branch id

export const getAllEmployeeListApi = async (payload) => {
  try {
    // Convert any incoming departmentId / departmentIds into departmentIds
    const resolvedDeptIds =
      normalizeIdList(payload?.departmentIds) ??
      normalizeIdList(payload?.DepartmentIds) ??
      normalizeIdList(payload?.departmentId) ??
      normalizeIdList(payload?.DepartmentId) ??
      null;

    const isPaginationDisabled =
      payload?.pageNumber === null ||
      payload?.pageSize === null ||
      payload?.pageSize === 'All' ||
      payload?.pageSize === 'all' ||
      payload?.applyPagination === false ||
      payload?.pagination === false;

    const cleanPayload = {
      ...payload,
      companyId: payload?.companyId ?? payload?.CompanyId,
      branchId: payload?.branchId ?? payload?.BranchId,
      branchIds:
        payload?.branchIds ?? (payload?.branchId != null ? String(payload.branchId) : null),
      pageNumber: isPaginationDisabled
        ? null
        : payload?.pageNumber != null && Number(payload.pageNumber) > 0
          ? Number(payload.pageNumber)
          : 1,
      pageSize: isPaginationDisabled
        ? null
        : payload?.pageSize != null && Number(payload.pageSize) > 0
          ? Number(payload.pageSize)
          : 50,
      fromDate: payload?.fromDate ?? payload?.FromDate ?? null,
      toDate: payload?.toDate ?? payload?.ToDate ?? null,
      isActive: payload?.isActive ?? payload?.IsActive ?? null,
      departmentIds: resolvedDeptIds,
    };

    // Only send departmentIds, never single departmentId
    delete cleanPayload.departmentId;
    delete cleanPayload.DepartmentId;
    delete cleanPayload.DepartmentIds;

    const response = await axiosInstance.post(`AdminHr/GetEmployeesBranchWise`, cleanPayload);
    return response.data;
  } catch (error) {
    console.error('Get All Employee List API Error:', error.response?.data || error.message);
    throw error;
  }
};

// get branch by companyId

export const getAllBranchbyconpanyId = async (payload) => {
  try {
    const response = await axiosInstance.post(`AdminHr/GetBranchesByCompany`, payload);
    return response.data;
  } catch (error) {
    console.error('Get All Branch by companyId API Error:', error.response?.data || error.message);
    throw error;
  }
};

// alias for allBranches
export const allBranches = async (payload) => {
  const body = typeof payload === 'object' && payload !== null ? payload : { companyId: payload };
  return await getAllBranchbyconpanyId(body);
};

// get departments

export const getDepartments = async (companyId, branchId) => {
  try {
    const response = await axiosInstance.get(
      `AdminHr/GetDepartments?CompanyId=${companyId}&BranchId=${branchId}`
    );

    return response.data;
  } catch (error) {
    console.error('Get Departments API Error:', error.response?.data || error.message);
    throw error;
  }
};

// alias for allDepartments
export const allDepartments = getDepartments;

// designations by department id

export const getDesignations = async (departmentId) => {
  try {
    let url = `AdminHr/GetDesignations`;

    if (departmentId !== null && departmentId !== undefined && departmentId !== '') {
      url += `?DepartmentId=${departmentId}`;
    }
    const response = await axiosInstance.get(url);
    return response.data;
  } catch (error) {
    console.error('Get Designations API Error:', error.response?.data || error.message);
    throw error;
  }
};

// add employee api
export const addemployeeApi = async (payload) => {
  try {
    const response = await axiosInstance.post(`AdminHr/AddEmployee`, payload);
    return response.data;
  } catch (error) {
    console.error('AddEmployee API Error:', error.response?.data || error.message);
    throw error;
  }
};

// get roles

export const getAllRoles = async () => {
  try {
    const response = await axiosInstance.get(`Common/GetAllRoles`);
    return response.data;
  } catch (error) {
    console.error('Get All Roles API Error:', error.response?.data || error.message);
    throw error;
  }
};

// get leave appliaction

export const getEmployeeLeaveApplications = async ({
  employeeId = null,
  companyId,
  branchIds = null,
  departmentIds = null,
  fromDate = null,
  toDate = null,
  pageNumber = 1,
  pageSize = 50,
} = {}) => {
  try {
    const resolvedBranchIds = normalizeIdList(branchIds);
    const resolvedDeptIds = normalizeIdList(departmentIds);

    const response = await axiosInstance.get('AdminHr/GetEmployeeLeaveApplications', {
      params: {
        employeeId,
        companyId,
        branchIds: resolvedBranchIds,
        departmentIds: resolvedDeptIds,
        fromDate,
        toDate,
        pageNumber,
        pageSize,
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      'Get Employee Leave Applications API Error:',
      error.response?.data || error.message
    );

    throw error;
  }
};

// admin approved and reject leave

export const handleLeaveApplicationStatusApi = async (payload) => {
  try {
    const response = await axiosInstance.post(`AdminHr/ApproveRejectLeave`, payload);
    return response.data;
  } catch (error) {
    console.error(
      'Handle Leave Application Status API Error:',
      error.response?.data || error.message
    );
    throw error;
  }
};

// read leave application

export const markLeaveApplicationAsReadApi = async (leaveApplicationId) => {
  try {
    const response = await axiosInstance.post('AdminHr/MarkLeaveApplicationAsRead', {
      leaveApplicationId,
    });
    return response.data;
  } catch (error) {
    console.error('Mark Leave Application As Read Error:', error.response?.data || error.message);
    throw error;
  }
};

// insert emplyee structure

export const addNewEmployeeStructureApi = async (payload) => {
  try {
    const response = axiosInstance.post(`AdminHr/InsertEmployeeSalaryStructure`, payload);
    return response;
  } catch (error) {
    console.error('add salary structure employee error:', error.response?.data || error.message);
    throw error;
  }
};

// get salary structure employee


export const getEmployeeSalaryStructureBranchWise = async (
  companyId,
  branchIds,
  employeeId = null,
  departmentIds = null,
) => {
  const response = await axiosInstance.get(
    'AdminHr/employee-salary-structure',
    {
      params: {
        CompanyId: companyId,
        BranchIds: branchIds,
        EmployeeId: employeeId,
        DepartmentIds: departmentIds,
      },
    },
  );

  return response.data;
};


// get employee for allocate leave

export const allemployeesForAllocateLeaveApi = async (
  branchIds,
  departmentIds,
  pageNumber = 1,
  pageSize = 50,
  year = new Date().getFullYear(),
  roleName = null
) => {
  let actualBranchIds = branchIds;
  let actualDeptIds = departmentIds;
  let actualPageNumber;
  let actualPageSize;
  let actualYear;
  let actualRoleName;

  if (typeof branchIds === 'object' && branchIds !== null && !Array.isArray(branchIds)) {
    actualBranchIds = branchIds.branchIds ?? branchIds.branchId;
    actualDeptIds = branchIds.departmentIds ?? branchIds.departmentId;
    actualPageNumber = branchIds.pageNumber ?? 1;
    actualPageSize = branchIds.pageSize ?? 50;
    actualYear = branchIds.year ?? new Date().getFullYear();
    actualRoleName = branchIds.roleName ?? branchIds.role;
  } else {
    // If 3rd argument is not a number (e.g. roleName passed like 'Admin' or 'Super Admin')
    const isPageNum =
      pageNumber !== null &&
      pageNumber !== undefined &&
      pageNumber !== '' &&
      !isNaN(Number(pageNumber));

    if (isPageNum) {
      actualPageNumber = Number(pageNumber);
      actualPageSize = typeof pageSize === 'number' && pageSize > 0 ? pageSize : 50;
      actualYear = typeof year === 'number' && year > 0 ? year : new Date().getFullYear();
      actualRoleName = roleName;
    } else {
      // 3rd arg was roleName (e.g. 'Admin')
      actualRoleName = pageNumber || roleName;
      actualPageNumber = typeof pageSize === 'number' && pageSize > 0 ? pageSize : 1;
      actualPageSize = typeof year === 'number' && year > 0 ? year : 50;
      actualYear = new Date().getFullYear();
    }
  }

  const safePageNumber =
    !isNaN(Number(actualPageNumber)) && Number(actualPageNumber) > 0
      ? Number(actualPageNumber)
      : 1;

  const safePageSize =
    !isNaN(Number(actualPageSize)) && Number(actualPageSize) > 0
      ? Number(actualPageSize)
      : 50;

  const safeYear =
    !isNaN(Number(actualYear)) && Number(actualYear) > 0
      ? Number(actualYear)
      : new Date().getFullYear();

  const params = new URLSearchParams();

  if (actualBranchIds != null && String(actualBranchIds).trim() !== '') {
    params.append('BranchIds', String(actualBranchIds));
  }

  if (actualDeptIds != null && String(actualDeptIds).trim() !== '') {
    params.append('DepartmentIds', String(actualDeptIds));
  }

  if (safeYear != null) {
    params.append('Year', String(safeYear));
  }

  params.append('PageNumber', String(safePageNumber));
  params.append('PageSize', String(safePageSize));

  if (
    actualRoleName != null &&
    String(actualRoleName).trim() !== '' &&
    String(actualRoleName).trim().toLowerCase() !== 'all' &&
    String(actualRoleName).trim().toLowerCase() !== 'all roles'
  ) {
    params.append('RoleName', String(actualRoleName));
  }

  const response = await axiosInstance.get(`AdminHr/GetEmployeesByBranchIds?${params.toString()}`);

  return response.data;
};

// get all leave types

export const getAllLeaveTypesApi = async () => {
  const response = await axiosInstance.get(`Common/GetLeaveTypes`);
  return response.data;
};

// leave allocate for employee

export const allocateLeaveApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/AllocateEmployeeLeave`, payload);
  return response.data;
};

/// employee update permission api
export const employeeUpdatePermissionApi = async (employeeId) => {
  const response = await axiosInstance.get(
    `Employee/GetEmployeeUpdatePermissions?employeeId=${employeeId}`
  );
  return response.data;
};

export const employeeUpdatePermissionAllowApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/UpdateEmployeeUpdatePermission`, payload);
  return response.data;
};

export const updatePersionalInformationEnableDisable = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/update-modify-allowed`, payload);
  return response.data;
};

// api for get all employee attandance report

export const getAllEmployeeAttandanceReportApi = async (
  employeeId,
  FromDate,
  ToDate,
  PageNumber,
  PageSize
) => {
  const params = new URLSearchParams();

  if (employeeId != null) {
    params.append('EmployeeId', employeeId);
  }

  if (FromDate) {
    params.append('FromDate', FromDate);
  }

  if (ToDate) {
    params.append('ToDate', ToDate);
  }

  if (PageNumber != null) {
    params.append('PageNumber', PageNumber);
  }

  if (PageSize != null) {
    params.append('PageSize', PageSize);
  }

  const response = await axiosInstance.get(`AdminHr/GetAttendanceLogs?${params.toString()}`);

  return response.data;
};

// get all work from home application

export const getEmployeeWorkFromHomeApplication = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/get-all-work-from-home-requests`, payload);
  return response.data;
};

// aprove 1 , reject 2 WFH application

export const approveWorkFromHomes = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/approve-work-from-home`, payload);
  return response.data;
};

// read wfh aplication

export const readWFHapplication = async (payload) => {
  try {
    const response = await axiosInstance.post(`AdminHr/MarkWorkFromHomeAsRead`, payload);
    return response.data;
  } catch (error) {
    return error;
  }
};

// employee list on client side

export const getAllEmployeeClientSide = async (params = {}) => {
  const response = await axiosInstance.get(`AdminHr/client-side-employees-allowed`, {
    params,
  });
  return response.data;
};

// extennd date clientside check in

export const extendDateClientSideCheckIn = async (payload) => {
  const response = await axiosInstance.post(
    `AdminHr/update-client-side-employee-allowed-to-date`,
    payload
  );
  return response.data;
};

// upcomming holidays

export const getUpcomingHolidays = async (payload) => {
  const response = await axiosInstance.post('Holiday/GetUpcomingHolidays', payload);
  return response.data;
};

// get latest 5 employee leave
export const getLatestRecentAppliedLeave = async (companyId, branchId) => {
  const response = await axiosInstance.get(
    `AdminHr/recent-leave-applications?CompanyId=${companyId}&BranchId=${branchId}`
  );
  return response.data;
};

// login with otp

export const sendOtpAPI = async (mobileNumber) => {
  const response = await axiosInstance.post(`Auth/SendOtp?contactNo=${mobileNumber}`);
  return response.data;
};

// verify otp

export const verifyOtpApi = async (payload) => {
  const response = await axiosInstance.post(`Auth/VerifyOtp`, payload);
  return response?.data;
};

// get hludyas by years

export const getHolidays = async (payload) => {
  const response = await axiosInstance.post(`Holiday/GetUpcomingHolidays`, payload);
  return response.data;
};

export const allowClientSideEmployeeCheckIn = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/client-side-employee-allowed`, payload);
  return response.data;
};

// edit clientside employee
export const updateClientSideEmployeeApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/update`, payload);
  return response.data;
};

// update employee

export const updateEmployeeByEmployeeId = async (payload) => {
  const response = await axiosInstance.post(`Employee/update-employee`, payload);
  return response.data;
};

// get all shifts

export const getAllShifts = async () => {
  const response = await axiosInstance.get(`Company/get-all-shift`);
  return response.data;
};

// update shift

export const updateShiftByshiftId = async (payload) => {
  const response = await axiosInstance.post(`Company/UpdateShift`, payload);
  return response.data;
};

// get monthly attendance report

export const getMonthlyAttendanceReportApi = async (payload) => {
  const resolvedBranchIds =
    normalizeIdList(payload?.branchIds) ??
    normalizeIdList(payload?.BranchIds) ??
    normalizeIdList(payload?.branchId) ??
    normalizeIdList(payload?.BranchId);

  const resolvedDeptIds =
    normalizeIdList(payload?.departmentIds) ??
    normalizeIdList(payload?.DepartmentIds) ??
    normalizeIdList(payload?.departmentId) ??
    normalizeIdList(payload?.DepartmentId);

  const cleanParams = {
    companyId: payload?.companyId ?? payload?.CompanyId,
    branchIds: resolvedBranchIds ?? undefined,
    month: payload?.month ?? payload?.Month,
    year: payload?.year ?? payload?.Year,
    departmentIds: resolvedDeptIds ?? undefined,
  };

  const response = await axiosInstance.get('Common/monthly-all', {
    params: cleanParams,
  });
  return response?.data; // full axios response with .data, .status, etc.
};

// get duty roaster
// duty-roster/duty-roster?companyId=5&branchId=1&year=2026&month=9

export const getDutyRoasterApi = async (payload) => {
  const response = await axiosInstance.get('duty-roster/duty-roster', {
    params: payload,
  });
  return response?.data; // full axios response with .data, .status, etc.
};

// get duty roaster by filters
// duty-roster/GetDutyRosterByFilters?CompanyId=6&BranchIds=2&DepartmentIds=12&FromDate=2026-11-01&ToDate=2026-11-03&ShiftId=1
export const getDutyRosterByFiltersApi = async (payload) => {
  try {
    const queryParams = {
      CompanyId: payload?.CompanyId ?? payload?.companyId,
      BranchIds: payload?.BranchIds ?? payload?.branchIds ?? payload?.BranchId ?? payload?.branchId,
      DepartmentIds:
        payload?.DepartmentIds ??
        payload?.departmentIds ??
        payload?.DepartmentId ??
        payload?.departmentId,
      FromDate: payload?.FromDate ?? payload?.fromDate,
      ToDate: payload?.ToDate ?? payload?.toDate,
      ShiftId: payload?.ShiftId ?? payload?.shiftId,
    };

    Object.keys(queryParams).forEach(
      (key) =>
        (queryParams[key] == null || String(queryParams[key]).trim() === '') &&
        delete queryParams[key]
    );

    const response = await axiosInstance.get('duty-roster/GetDutyRosterByFilters', {
      params: queryParams,
    });
    return response?.data;
  } catch (error) {
    console.error('Get Duty Roster By Filters API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const getDutyRosterByFilters = getDutyRosterByFiltersApi;

// get all company

export const getAllCompanyApi = async () => {
  const response = await axiosInstance.get(`Company/get-all-company`);
  return response.data;
};

// add company

export const addCompanyApi = async (payload) => {
  const response = await axiosInstance.post(`Company/AddCompany`, payload);
  return response.data;
};

// add branch
export const addNewBranchApi = async (payload) => {
  const response = await axiosInstance.post(`Company/AddBranch`, payload);
  return response.data;
};

// update branch
export const updateBranchApi = async (payload) => {
  const response = await axiosInstance.post(`Company/UpdateBranch`, payload);
  return response.data;
};

// update geo location service
export const updateGeoLocationServiceApi = async (payload) => {
  const response = await axiosInstance.post(`Company/update-geo-location-service`, payload);
  return response.data;
};

// get totalhead count

export const getTotalHeadCount = async (companyId, branchIds, departmentIds) => {
  const params = new URLSearchParams();

  params.append('companyId', companyId);

  if (branchIds) {
    params.append('branchIds', branchIds);
  }

  if (departmentIds) {
    params.append('departmentIds', departmentIds);
  }

  const response = await axiosInstance.get(
    `duty-roster/department-employee-head-count?${params.toString()}`
  );

  return response.data;
};

// add department
export const addDepartmentApi = async (payload) => {
  const response = await axiosInstance.post(`Company/AddDepartment`, payload);
  return response.data;
};

// update department
export const updateDepartmentApi = async (payload) => {
  const response = await axiosInstance.post(`Company/UpdateDepartment`, payload);
  return response.data;
};

// add designation
export const addDesignationApi = async (payload) => {
  const response = await axiosInstance.post(`Company/AddDesignation`, payload);
  return response.data;
};

// add role
export const addRoleApi = async (payload) => {
  const response = await axiosInstance.post(`Company/AddRole`, payload);
  return response.data;
};

// upadte role by roleID

export const updateRoleByRoleId = async (payload) => {
  const response = await axiosInstance.post(`Common/UpdateRole`, payload);
  return response.data;
};

// update role
export const updateRoleApi = async (payload) => {
  const response = await axiosInstance.post(`Company/UpdateRole`, payload);
  return response.data;
};

// add shift
export const addShiftApi = async (payload) => {
  const response = await axiosInstance.post(`Company/AddShift`, payload);
  return response.data;
};

// update shift
export const updateShiftApi = async (payload) => {
  const response = await axiosInstance.post(`Company/UpdateShift`, payload);
  return response.data;
};

// update designation
export const updateDesignationApi = async (payload) => {
  const response = await axiosInstance.post(`Company/UpdateDesignation`, payload);
  return response.data;
};

// get gender and eployeetype stats

export const getGenderEmployeeTypeApi = async (companyId, branchIds, departmentIds) => {
  const params = new URLSearchParams();
  if (companyId != null && companyId !== '') {
    params.append('companyId', companyId);
  }
  const normalizedBranches = normalizeIdList(branchIds);
  if (normalizedBranches) {
    params.append('branchId', normalizedBranches);
  }
  const normalizedDepts = normalizeIdList(departmentIds);
  if (normalizedDepts) {
    params.append('departmentIds', normalizedDepts);
  }
  const response = await axiosInstance.get(
    `Employee/gender-employment-summary?${params.toString()}`
  );
  return response.data;
};

export const getEmployementTypeApi = async (companyId, branchIds, departmentIds) => {
  const params = new URLSearchParams();
  if (companyId != null && companyId !== '') {
    params.append('CompanyId', companyId);
  }
  const normalizedBranches = normalizeIdList(branchIds);
  if (normalizedBranches) {
    params.append('BranchIds', normalizedBranches);
  }
  const normalizedDepts = normalizeIdList(departmentIds);
  if (normalizedDepts) {
    params.append('DepartmentIds', normalizedDepts);
  }
  const response = await axiosInstance.get(`AdminHr/employee-type-count?${params.toString()}`);
  return response.data;
};

// get employee stats

export const getEmployeeStatsApi = async (companyId, branchIds, departmentIds) => {
  const params = new URLSearchParams();
  if (companyId != null && companyId !== '') {
    params.append('companyId', companyId);
  }
  const normalizedBranches = normalizeIdList(branchIds);
  if (normalizedBranches) {
    params.append('branchIds', normalizedBranches);
  }
  const normalizedDepts = normalizeIdList(departmentIds);
  if (normalizedDepts) {
    params.append('departmentIds', normalizedDepts);
  }
  const response = await axiosInstance.get(`AdminHr/employee-status-summary?${params.toString()}`);
  return response.data;
};

// get recent jioning

export const getRecetJionlast30DaysApi = async (companyId, branchIds, departmentIds) => {
  const params = new URLSearchParams();
  if (companyId != null && companyId !== '') {
    params.append('CompanyId', companyId);
  }
  const normalizedBranches = normalizeIdList(branchIds);
  if (normalizedBranches) {
    params.append('BranchIds', normalizedBranches);
  }
  const normalizedDepts = normalizeIdList(departmentIds);
  if (normalizedDepts) {
    params.append('DepartmentIds', normalizedDepts);
  }
  const resposne = await axiosInstance.get(
    `AdminHr/GetEmployeesJoinedLast30Days?${params.toString()}`
  );
  return resposne.data;
};

// get resignation last 30 days

export const getResinationLast30daysApi = async (
  companyId,
  branchIds,
  fromDate,
  toDate,
  departmentIds
) => {
  const params = new URLSearchParams();
  if (companyId != null && companyId !== '') {
    params.append('companyId', companyId);
  }
  const normalizedBranches = normalizeIdList(branchIds);
  if (normalizedBranches) {
    params.append('branchIds', normalizedBranches);
  }
  if (fromDate) params.append('fromDate', fromDate);
  if (toDate) params.append('toDate', toDate);
  const normalizedDepts = normalizeIdList(departmentIds);
  if (normalizedDepts) {
    params.append('departmentIds', normalizedDepts);
  }
  const response = await axiosInstance.get(`AdminHr/resignations?${params.toString()}`);
  return response.data;
};

// get monthly salary distribution

export const getMonthlySalaryDistributionApi = async (payload) => {
  const cleanPayload = {
    ...payload,
    branchIds:
      normalizeIdList(payload?.branchIds) ??
      normalizeIdList(payload?.BranchIds) ??
      normalizeIdList(payload?.branchId) ??
      normalizeIdList(payload?.BranchId) ??
      null,
    departmentIds:
      normalizeIdList(payload?.departmentIds) ??
      normalizeIdList(payload?.DepartmentIds) ??
      normalizeIdList(payload?.departmentId) ??
      normalizeIdList(payload?.DepartmentId) ??
      null,
  };
  const response = await axiosInstance.post(`AdminHr/generate-monthly-payroll`, cleanPayload);
  return response.data;
};

// get Salary Distribution by (CTC)

export const getSalaryDistributionByCtcApi = async (companyId, branchIds, departmentIds) => {
  const params = new URLSearchParams();
  if (companyId != null && companyId !== '') {
    params.append('companyId', companyId);
  }
  const normalizedBranches = normalizeIdList(branchIds);
  if (normalizedBranches) {
    params.append('branchIds', normalizedBranches);
  }
  const normalizedDepts = normalizeIdList(departmentIds);
  if (normalizedDepts) {
    params.append('departmentIds', normalizedDepts);
  }
  const response = await axiosInstance.get(`AdminHr/salary-distribution-ctc?${params.toString()}`);
  return response.data;
};

// get leave summay overall

export const getLeaveTotalSummaryApi = async (
  companyId,
  branchId,
  fromDate,
  toDate,
  departmentId,
  roleName
) => {
  const response = await axiosInstance.get(
    `AdminHr/leave-summary?companyId=${companyId}&branchId=${branchId}&fromDate=${fromDate}&toDate=${toDate}&departmentId=${departmentId}&roleName=${roleName}`
  );
  return response.data;
};

// get top eraner in admin dashboard

export const getTopErnerApi = async (
  companyId,
  branchId,
  fromDate,
  toDate,
  departmentId,
  roleName
) => {
  const response = await axiosInstance.get(
    `AdminHr/top-earners?companyId=${companyId}&branchId=${branchId}&fromDate=${fromDate}&toDate=${toDate}&departmentId=${departmentId}&roleName=${roleName}`
  );
  return response.data;
};

// get unread resign application

export const getUnreadResignApplicationApi = async (companyId, branchId) => {
  const response = await axiosInstance.get(
    `AdminHr/unread-resignations?companyId=${companyId}&branchId=${branchId}`
  );
  return response.data;
};

// read resignation appliaction

export const readResignationApplicationApi = async (resignationId) => {
  const response = await axiosInstance.post(`AdminHr/mark-resignation-as-read/${resignationId}`);
  return response.data;
};

// admin check-in api
export const adminCheckInApi = async (payload) => {
  const response = await axiosInstance.post(`Employee/CheckInAttendance`, payload);
  return response.data;
};

// get today attenddance
export const getTodayAttendanceDetailsApi = async (EmployeeId, CompanyId, BranchId) => {
  const response = await axiosInstance.get(
    `EmployeeAttednece/GetTodayAttendance?EmployeeId=${EmployeeId}&CompanyId=${CompanyId}&BranchId=${BranchId}`
  );
  return response.data;
};

// admin check-out api
export const adminCheckOutApi = async (payload) => {
  const response = await axiosInstance.post(`Employee/CheckOutAttendance`, payload);
  return response.data;
};

// deactive employee

export const deactiveEmployeeApi = async (employeeId, modifyBy) => {
  const response = await axiosInstance.post(
    `AdminHr/DisableEmployeeByEmployeeId?employeeId=${employeeId}&modifiedBy=${modifyBy}`
  );
  return response.data;
};

// active employee
export const activeEmployeeApi = async (employeeId, modifyBy) => {
  const response = await axiosInstance.post(
    `AdminHr/EnableEmployeeByEmployeeId?employeeId=${employeeId}&modifiedBy=${modifyBy}`
  );
  return response.data;
};

// get annoucement

export const getAnnouncementApi = async (companyId, branchId, fromDate, toDate, AnnouncementId) => {
  const params = new URLSearchParams();

  if (companyId !== null && companyId !== undefined && companyId !== '') {
    params.append('CompanyId', companyId);
  }
  if (branchId !== null && branchId !== undefined && branchId !== '') {
    params.append('BranchId', branchId);
  }
  if (fromDate !== null && fromDate !== undefined && fromDate !== '') {
    params.append('fromDate', fromDate);
  }
  if (toDate !== null && toDate !== undefined && toDate !== '') {
    params.append('toDate', toDate);
  }
  if (AnnouncementId !== null && AnnouncementId !== undefined && AnnouncementId !== '') {
    params.append('AnnouncementId', AnnouncementId);
  }

  const query = params.toString();
  const url = query ? `Announcement/get?${query}` : `Announcement/get?`;

  const response = await axiosInstance.get(url);
  return response.data;
};

export const createUpdateAnnouncemntApi = async (payload) => {
  const response = await axiosInstance.post(`Announcement/save`, payload);
  return response.data;
};

// get interview documents

export const getCandidateDocumentsApi = async () => {
  const response = await axiosInstance.get(`CandidateInterview/list-document`);
  return response.data;
};

// save new interview

export const saveCandidateInterviewApi = async (payload) => {
  const response = await axiosInstance.post(`CandidateInterview/final-save`, payload);
  return response.data;
};

// get interview data

export const getInterviewCandidateApi = async (companyId, branchId) => {
  const response = await axiosInstance.get(`CandidateInterview/get-interview-candidate`, {
    params: {
      companyId,
      branchId,
    },
  });

  return response.data;
};

// update interview status

export const updateInterViewStatusApi = async (payload) => {
  const response = await axiosInstance.post(`CandidateInterview/update-status`, payload);
  return response.data;
};

// candidate convert in to employees

export const convertCandidateToEmployeeApi = async (payload) => {
  const response = await axiosInstance.post(
    `CandidateInterview/convert-selected-to-employee`,
    payload
  );
  return response.data;
};

// candidate deactive

export const candidateDeactiveApi = async (candidateInterviewId, modifiedBy) => {
  const response = await axiosInstance.post(
    `CandidateInterview/deactivate-candidate-interview?candidateInterviewId=${candidateInterviewId}&modifiedBy=${modifiedBy}`
  );
  return response.data;
};

// get candidate details

export const getCandidatedetailsApi = async ({
  companyId,
  branchId,
  fromDate,
  toDate,
  candidateInterviewId,
} = {}) => {
  const response = await axiosInstance.get(`CandidateInterview/get-interview-candidate`, {
    params: {
      ...(companyId && { companyId }),
      ...(branchId && { branchId }),
      ...(fromDate && { fromDate }),
      ...(toDate && { toDate }),
      ...(candidateInterviewId && { candidateInterviewId }),
    },
  });

  return response.data;
};

// get app current version

export const getAppVersionApi = async (platform) => {
  const response = await axiosInstance.get(`Employee/latest-app-version?platform=${platform}`);
  return response.data;
};

// create upadte app version

export const createUpdateAppVersionApi = async (payload) => {
  const response = await axiosInstance.post(`Employee/add-app-version`, payload);
  return response.data;
};

// get employee by departmentId wisse

export const getEmployeeByDepartmentWiseApi = async (departmentId) => {
  const response = await axiosInstance.get(
    `AdminHr/employees-by-departmentId?departmentId=${departmentId}`
  );
  return response.data;
};

// get employee 360 data

export const getEmployee360DataApi = async (employeeId, month, year) => {
  const response = await axiosInstance.get(
    `Employee/employee-360?employeeId=${employeeId}&month=${month}&year=${year}`
  );
  return response.data;
};

// get 360 stats card data

export const getEmployee360StatsCardApi = async (companyId, branchId, employeeId, month, year) => {
  const response = await axiosInstance.get(
    `Employee360/monthly-attendance-summary?companyId=${companyId}&branchId=${branchId}&employeeId=${employeeId}&month=${month}&year=${year}`
  );
  return response.data;
};

export const getEmployee360AttendanceApi = async (companyId, branchId, employeeId, month, year) => {
  const response = await axiosInstance.get(
    `Employee360/monthly?companyId=${companyId}&branchId=${branchId}&employeeId=${employeeId}&month=${month}&year=${year}`
  );
  return response.data;
};

// 360 leave balance employee

export const getEmployee360LeaveBalanceApi = async (companyId, branchId, employeeId, year) => {
  const response = await axiosInstance.get(
    `Employee360/leave-balance-dashboard?companyId=${companyId}&branchId=${branchId}&year=${year}&employeeId=${employeeId}`
  );
  return response.data;
};

// get employee salary structure by employeeId

export const getEmployeeStructureByEmployeeIdApi = async (companyId, branchIds, employeeId) => {
  const response = await axiosInstance.get(
    `AdminHr/employee-salary-structure?CompanyId=${companyId}&BranchIds=${branchIds}&EmployeeId=${employeeId}`
  );
  return response.data;
};

// admin marked attendance

export const EmployeeMarkedAttendanceByAdmin = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/mark-attendance`, payload);
  return response.data;
};

// upadte insert leave

export const saveUpdateLeaveApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/save-update-leave`, payload);
  return response.data;
};

// get All OT employees

export const getAllOTEmployeesApi = async (fromDate, toDate, employeeId, pageNumber, pageSize) => {
  const params = new URLSearchParams({
    FromDate: fromDate,
    ToDate: toDate,
  });
  if (employeeId !== null && employeeId !== undefined && employeeId !== '') {
    params.append('EmployeeId', employeeId);
  }
  if (pageNumber !== null && pageNumber !== undefined && pageNumber !== '') {
    params.append('PageNumber', pageNumber);
  }
  if (pageSize !== null && pageSize !== undefined && pageSize !== '') {
    params.append('PageSize', pageSize);
  }
  const response = await axiosInstance.get(`AdminHr/GetEmployeeOvertime?${params.toString()}`);
  return response.data;
};

// approved ot
export const updateOtStatusApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/UpdateAttendanceOTApproval`, payload);
  return response.data;
};

// get OT rule setting

export const getOTRuleSettingApi = async () => {
  const response = await axiosInstance.get(`AdminHr/GetEmployeeOvertimeSettings`);
  return response.data;
};

// save / update OT rule setting
export const saveUpdateOTRuleSettingApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/SaveUpadteEmployeeOvertimeSettings`, payload);
  return response.data;
};

// get monthly trend

export const getMonthlyTrendApi = async (months, employeeId) => {
  const response = await axiosInstance.get('AdminHr/GetMonthlyOTTrend', {
    params: {
      months,
      ...(employeeId ? { employeeId } : {}),
    },
  });
  return response.data;
};

// post advance request form

export const saveUpdateAdvanceRequestApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/save/update-advance-request`, payload);

  return response.data;
};

// get advance requests

// export const getAdvanceRequestsApi = async () => {

//     const response = await axiosInstance.get(
//       `AdminHr/get-advance-requests`
//     );

//     return response.data;
// };

export const getAdvanceRequestsApi = async (params = {}) => {
  const response = await axiosInstance.get(`AdminHr/get-advance-requests`, {
    params,
  });

  return response.data;
};

export const updateAdvanceStatusApi = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/update-advance-status`, payload);
  return response.data;
};

// get Advance Dashboard

export const getAdvanceDashboardApi = async (
  financialYearStart = null,
  employeeId = null,
  departmentId = null
) => {
  const params = new URLSearchParams();

  if (financialYearStart) params.append('FinancialYearStart', financialYearStart);
  if (employeeId) params.append('EmployeeId', employeeId);
  if (departmentId) params.append('DepartmentId', departmentId);

  const response = await axiosInstance.get(
    `EmployeeAdvance/get-advance-dashboard?${params.toString()}`
  );

  return response.data;
};

export const recordRepaymentApi = async (payload) => {
  const response = await axiosInstance.post('EmployeeAdvance/record-repayment', payload);

  return response.data;
};

// Salary Summary API service

export const getEmployeeSalarySummaryApi = async (employeeId) => {
  const response = await axiosInstance.get(`EmployeeAdvance/salary-summary/${employeeId}`);

  return response.data;
};

// get advance payment pending requst summary card

export const getAdvancePaymentPendingRequestApi = async (
  financialYearStart,
  employeeId,
  departmentId
) => {
  const params = new URLSearchParams();

  if (financialYearStart) params.append('FinancialYearStart', financialYearStart);
  if (employeeId) params.append('EmployeeId', employeeId);
  if (departmentId) params.append('DepartmentId', departmentId);

  const response = await axiosInstance.get(`EmployeeAdvance/pending-requests?${params.toString()}`);
  return response.data;
};

export const getAdvancePaymentApprovedRequestApi = async (
  financialYearStart,
  employeeId,
  departmentId
) => {
  const params = new URLSearchParams();

  if (financialYearStart) params.append('FinancialYearStart', financialYearStart);
  if (employeeId) params.append('EmployeeId', employeeId);
  if (departmentId) params.append('DepartmentId', departmentId);

  const response = await axiosInstance.get(
    `EmployeeAdvance/approved-requests?${params.toString()}`
  );
  return response.data;
};

// Get employee monthly salary details for salary slip

export const getEmployeeSalarySlipMonthWiseApi = async (salaryMonth, salaryYear, employeeId) => {
  const response = await axiosInstance.get(`AdminHr/GetEmployeeSalaryMonthWise`, {
    params: {
      SalaryMonth: salaryMonth,
      SalaryYear: salaryYear,
      EmployeeId: employeeId,
    },
  });

  return response.data;
};

// validate password for downlad salary slip

export const validatePasswordForSalarySlipApi = async (employeeId, password) => {
  const response = await axiosInstance.post(
    `EmployeeSalarySlipPassword/validate-password?employeeId=${employeeId}&password=${password}`
  );
  return response.data;
};

// downlaod salary slip in pdf formate

// export const downloadEmployeeSalarySlipApi=async(employeeId,month,year)=>{
//   const response=await axiosInstance.get(`AdminHr/DownloadEmployeeSalaryMonthWisePdf?SalaryMonth=${month}&SalaryYear=${year}&EmployeeId=${employeeId}&format=pdf`)
//   return response.data;
// }

export const downloadEmployeeSalarySlipApi = async (employeeId, month, year) => {
  const response = await axiosInstance.get(
    `AdminHr/DownloadEmployeeSalaryMonthWisePdf?SalaryMonth=${month}&SalaryYear=${year}&EmployeeId=${employeeId}&format=pdf`,
    {
      responseType: 'blob',
    }
  );

  return response.data;
};

// save master password

export const saveUpadteMasterPasswordApi = async (payload) => {
  const response = await axiosInstance.post(
    `EmployeeSalarySlipPassword/save-update-master`,
    payload
  );
  return response.data;
};

// save passowd employees for salary slip
export const saveEmployeePasswordApi = async (payload) => {
  const response = await axiosInstance.post(`EmployeeSalarySlipPassword/save-update`, payload);
  return response.data;
};

// check eleigbility by employee id

export const checkEligbilityByEmployeeIdApi = async (employeeId) => {
  const response = await axiosInstance.get(`Employee/eligibility/${employeeId}`);
  return response.data;
};

// get all vacine

export const getAllVaccinesApi = async () => {
  const response = await axiosInstance.get('Employee/get-vaccines');
  return response.data;
};

// save /update vacine
export const saveUpdateVaccineApi = async (payload) => {
  const response = await axiosInstance.post('Employee/save-update-vaccine', payload);
  return response.data;
};

// vacinated new employee and update also

export const createUpdateNewVaccineEmployee = async (payload) => {
  const response = await axiosInstance.post(`Employee/save-employee-vaccinated`, payload);
  return response.data;
};

export const saveVaccineApi = async (payload) => {
  const response = await axiosInstance.post('Employee/save-vaccine', payload);

  return response.data;
};

export const TrainingModel = async (payload) => {
  const response = await axiosInstance.post(
    'TrainingContentModule/SaveUpdateTrainingPlan',
    payload
  );

  return response.data;
};

export const getTrainingTileMasterApi = async () => {
  const response = await axiosInstance.get('TrainingContentModule/GetTrainingTileMaster', {
    params: {
      CompanyId: 5,
      BranchId: 1,
    },
  });

  return response.data;
};

export const GetTrainingContentModulesApi = async (companyId, branchId) => {
  const response = await axiosInstance.get('TrainingContentModule/GetTrainingContentModules', {
    params: {
      CompanyId: companyId,
      BranchId: branchId,
    },
  });

  return response.data;
};

export const getTrainingPlansApi = async (payload) => {
  try {
    const response = await axiosInstance.get(`TrainingContentModule/GetTrainingPlans`, {
      params: payload,
    });

    return response.data;
  } catch (error) {
    console.error('Get Training Plans API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const updateTrainingPlanApprovalApi = async (payload) => {
  try {
    const response = await axiosInstance.post(
      `TrainingContentModule/UpdateTrainingPlanApproval`,
      payload
    );

    return response.data;
  } catch (error) {
    console.error('Update Training Approval API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const AddTrainingContentModuleApi = async (payload) => {
  try {
    const response = await axiosInstance.post(
      `TrainingContentModule/SaveTrainingContentModule`,
      payload
    );

    return response.data;
  } catch (error) {
    console.error('Update Training Approval API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const InsertUpdateTrainingTileMasterAPi = async (payload) => {
  try {
    const response = await axiosInstance.post(
      `TrainingContentModule/InsertUpdateTrainingTileMaster`,
      payload
    );

    return response.data;
  } catch (error) {
    console.error('Update Training Approval API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const handleSignaturesApi = async (companyId, branchId) => {
  try {
    const response = await axiosInstance.get(
      `SignaturesMaster/GetSignatures?CompanyId=${companyId}&BranchId=${branchId}`
    );
    return response.data;
  } catch (error) {
    console.error('Signatures API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const allowSelfieApi = async (payload) => {
  const response = await axiosInstance.post(`Employee/UpdateEmployeeAllowSelfie`, payload);
  return response.data;
};

// training master dashboard

export const getTraingMasterDashboardData = async (companyId, branchId) => {
  const response = await axiosInstance.get(
    `TrainingContentModule/GetTrainingDashboard?CompanyId=${companyId}&BranchId=${branchId}`
  );
  return response.data;
};

export const saveSignatureApi = async (payload) => {
  const response = await axiosInstance.post(`SignaturesMaster/SaveSignature`, payload);
  return response.data;
};

export const getEmployeeExpenseSummary = async (fromDate, toDate) => {
  const response = await axiosInstance.get('/EmployeeExpense/summary', {
    params: {
      FromDate: fromDate,
      ToDate: toDate,
    },
  });

  return response.data;
};

export const saveEmployeeExpense = async (payload) => {
  const response = await axiosInstance.post('EmployeeExpense/save_update_expense', payload);
  return response.data;
};

export const getAllEmployeeExpenses = async ({ employeeId, fromDate, toDate } = {}) => {
  const params = {};
  if (employeeId !== undefined && employeeId !== null && employeeId !== '') {
    params.EmployeeId = employeeId;
  }
  if (fromDate) params.FromDate = fromDate;
  if (toDate) params.ToDate = toDate;

  const response = await axiosInstance.get('/EmployeeExpense/get-all-expenses', { params });

  return response.data;
};

export const updateEmployeeExpenseStatus = async (payload) => {
  const response = await axiosInstance.post('/EmployeeExpense/update-status', payload);

  return response.data;
};

// get all assets

export const getAllAssets = async (filters = {}) => {
  let isActiveParam = undefined;
  if (filters.isActive === true || filters.isActive === 'true') {
    isActiveParam = true;
  } else if (filters.isActive === false || filters.isActive === 'false') {
    isActiveParam = false;
  }

  const response = await axiosInstance.get('Asset/assets_get', {
    params: {
      AssetId: filters.assetId || undefined,
      AssetName: filters.assetName || undefined,
      CategoryId: filters.categoryId || undefined,
      Brand: filters.brand || undefined,
      Model: filters.model || undefined,
      SerialNumber: filters.serialNumber || undefined,
      PurchaseDate: filters.purchaseDate || undefined,
      PurchaseCost: filters.purchaseCost ?? undefined,
      WarrantyExpiryDate: filters.warrantyExpiryDate || undefined,
      VendorName: filters.vendorName || undefined,
      BranchId: filters.branchId || undefined,
      Location: filters.location || undefined,
      AssetStatus: filters.assetStatus || undefined,
      ConditionStatus: filters.conditionStatus || undefined,
      Description: filters.description || undefined,
      IsActive: isActiveParam,
      FromDate: filters.fromDate || undefined,
      ToDate: filters.toDate || undefined,
    },
  });

  return response.data;
};

// allocate asset

export const manageAssetAllocationApi = async (payload) => {
  const response = await axiosInstance.post('Asset/assets_allocation_manage', {
    action: payload.action,
    allocationId: payload.allocationId ?? null,
    assetId: payload.assetId ?? null,
    employeeId: payload.employeeId ?? null,
    allocationDate: payload.allocationDate ?? null,
    expectedReturnDate: payload.expectedReturnDate ?? null,
    actualReturnDate: payload.actualReturnDate ?? null,
    allocationStatus: payload.allocationStatus ?? null,
    remarks: payload.remarks ?? null,
    allocatedBy: payload.allocatedBy ?? null,
    fromDate: payload.fromDate ?? null,
    toDate: payload.toDate ?? null,
    qty: payload.qty ?? 1,
  });

  return response.data;
};

// get assets dashboard summary

export const getAssetDashboardSummaryApi = async (branchIds, fromDate, toDate) => {
  const response = await axiosInstance.get('Asset/assets_dashboard_summary', {
    params: {
      branchIds: branchIds ? String(branchIds) : undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
    },
  });
  return response.data;
};

// get all category for expense

export const GetAssetCategoryListApi = async () => {
  const response = await axiosInstance.get('Asset/category_get');
  return response.data;
};

// create asstes

export const createAsstesApi = async (payload) => {
  const response = await axiosInstance.post('Asset/assets_create', payload);
  return response.data;
};

// upadte assets

export const updateAsstesApi = async (payload) => {
  const response = await axiosInstance.post('Asset/assets_update', payload);
  return response.data;
};

// active / inactive asset category

export const activeInactiveAssetCategoryApi = async (payload) => {
  const response = await axiosInstance.post('Asset/active_inactive_assets_category', payload);
  return response.data;
};

// active / inactive asset

export const activeInactiveAssetApi = async (payload) => {
  const response = await axiosInstance.post('Asset/active_inactive_assets', payload);
  return response.data;
};

// add new assets category

export const addNewAssetsCategoryApi = async (payload) => {
  const response = await axiosInstance.post('Asset/category_create', payload);
  return response?.data;
};

// update assets category

export const updateAssetsCategoryApi = async (payload) => {
  const response = await axiosInstance.post('Asset/category_update', payload);
  return response?.data;
};

// get allowed manu in sidebar

export const getSideBarMenuApi = async (userId) => {
  const response = await axiosInstance.get(
    `UserMenuPermission/get-user-menu-permissions/${userId}`
  );
  return response?.data;
};

// save or update menu master
export const saveMenuMasterApi = async (payload) => {
  const response = await axiosInstance.post(
    'UserMenuPermission/create/update-menu-master',
    payload
  );
  return response?.data;
};

// delete menu master
export const deleteMenuMasterApi = async (menuId) => {
  const response = await axiosInstance.post(`UserMenuPermission/delete-menu-master/${menuId}`);
  return response?.data;
};

//allow sidebar menu
export const setAllowSidebarMenuApi = async (payload) => {
  const response = await axiosInstance.post(
    `UserMenuPermission/set-user-menu-permissions`,
    payload
  );
  return response?.data;
};

export const UpdateUserRoleByEmployeeId = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/UpdateUserRoleByEmployeeId`, payload);
  return response?.data;
};
export const UpdateEmployeeRoleByEmployeeId = async (payload) => {
  const response = await axiosInstance.post(`AdminHr/UpdateEmployeeRole`, payload);
  return response?.data;
};

// slary structure upload excel

export const uploadEmployeeSalaryStructureExcelApi = async (payload) => {
  const formData = new FormData();

  formData.append('file', payload.file);
  formData.append('createdBy', payload.createdBy);

  const response = await axiosInstance.post('EmployeeSalaryStructure/upload-excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

// employee salary

export const getSalaryListApi = async (params) => {
  const response = await axiosInstance.get(`EmployeeSalary/employee-salary-list`, { params });
  return response.data;
};

// upload employee salary excel
export const uploadEmployeeSalaryExcelApi = async (formDataOrPayload) => {
  let formData = formDataOrPayload;
  if (!(formDataOrPayload instanceof FormData)) {
    formData = new FormData();
    formData.append('File', formDataOrPayload.file || formDataOrPayload.File);
    formData.append(
      'CreatedBy',
      String(formDataOrPayload.createdBy || formDataOrPayload.CreatedBy || 1)
    );
    formData.append(
      'ModifiedBy',
      String(formDataOrPayload.modifiedBy || formDataOrPayload.ModifiedBy || 0)
    );
  }

  const response = await axiosInstance.post('EmployeeSalary/upload-salary-excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const uploadSalaryExcelApi = uploadEmployeeSalaryExcelApi;

export const getAssignedDepartmentListApi = async (employeeId) => {
  const response = await axiosInstance.get(
    `AdminHr/check-department-assigned?EmployeeId=${employeeId}`
  );
  return response?.data;
};

export const assignDepartmentApi = async (payload) => {
  const response = await axiosInstance.post('AdminHr/assign-departments', payload);
  return response?.data;
};

export const getDepartmentByEmployeeIdApi = async (employeeId) => {
  try {
    const response = await axiosInstance.get(
      `duty-roster/GetDepartmentsByEmployeeId?EmployeeId=${employeeId}`
    );
    return response?.data;
  } catch (error) {
    console.error('GetDepartmentsByEmployeeId API Error:', error.response?.data || error.message);
    throw error;
  }
};

// update duty roster shift
export const updateDutyRosterShiftApi = async (payload) => {
  try {
    const rawDetailIds =
      payload?.dutyRosterDetailIds ??
      payload?.DutyRosterDetailIds ??
      payload?.dutyRosterDetailId ??
      payload?.DutyRosterDetailId;

    const rawAttendanceDates =
      payload?.attendanceDates ??
      payload?.AttendanceDates ??
      payload?.attendanceDate ??
      payload?.AttendanceDate;

    const cleanDetailIds = (
      Array.isArray(rawDetailIds)
        ? rawDetailIds.map((v) => String(v ?? '').trim())
        : String(rawDetailIds ?? '')
            .split(',')
            .map((v) => v.trim())
    )
      .filter(Boolean)
      .join(',');

    const cleanAttendanceDates = (
      Array.isArray(rawAttendanceDates)
        ? rawAttendanceDates.map((d) =>
            String(d ?? '')
              .split('T')[0]
              .trim()
          )
        : String(rawAttendanceDates ?? '')
            .split(',')
            .map((d) => d.split('T')[0].trim())
    )
      .filter(Boolean)
      .join(',');

    const cleanPayload = {
      dutyRosterDetailIds: cleanDetailIds,
      attendanceDates: cleanAttendanceDates,
      shiftId: Number(payload?.shiftId ?? payload?.ShiftId),
      modifiedBy: Number(payload?.modifiedBy ?? payload?.ModifiedBy),
    };

    const response = await axiosInstance.post(`duty-roster/UpdateDutyRosterShift`, cleanPayload);
    return response?.data;
  } catch (error) {
    console.error('UpdateDutyRosterShift API Error:', error.response?.data || error.message);
    throw error;
  }
};

// create duty roster
export const createDutyRosterApi = async (payload) => {
  try {
    const response = await axiosInstance.post(`duty-roster/AssignDutyRoster`, payload);
    return response?.data;
  } catch (error) {
    console.error('CreateDutyRoster API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const createDutyRoster = createDutyRosterApi;

// verify master password
export const verifyMasterPasswordApi = async (password, employeeId = 0) => {
  try {
    const empId = employeeId || 0;
    const response = await axiosInstance.post(
      `EmployeeSalarySlipPassword/validate-password?employeeId=${empId}&password=${encodeURIComponent(password)}`
    );
    return response?.data;
  } catch (error) {
    console.error('Verify Master Password API Error:', error.response?.data || error.message);
    throw error;
  }
};

// upadte leave appliaction HR/Admin

export const upadteLeaveStatusApiByAdmin_HR = async (payload) => {
  const response = await axiosInstance.post('AdminHr/HRApproval', payload);
  return response?.data;
};
