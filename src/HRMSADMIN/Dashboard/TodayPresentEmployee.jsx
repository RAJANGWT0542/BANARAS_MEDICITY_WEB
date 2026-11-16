import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllEmployeeDetailsApi, adminCheckOutApi } from '../../../Api/hrms';
import GlobalLoader from '../../components/GlobalLoader';
import EmployeeAttendaceDetailsCalander from './EmployeeAttendaceDetailsCalander';
import Modal from '../../components/Modal';
import { useAuth } from '../../../hook/AuthContext';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  RefreshCw,
  Download,
  X,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Users,
  ArrowLeft,
  LayoutGrid,
  List,
  Building2,
  Mail,
  Briefcase,
  Calendar,
  Image as ImageIcon,
} from 'lucide-react';
import { formatDateTime } from '../../utils/dateUtils';
import { useSelector, useDispatch } from 'react-redux';
import { getAllDepartmentsApi } from '../../app/features/adminHrSlice';

/* ============================================================
   MAIN COMPONENT
============================================================ */
function TodayPresentEmployee() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { globalSearch, user, selectedDepartmentIds, assignedDepartmentIds, refreshKey } =
    useAuth();
  const allDepartments = useSelector((state) => state.adminHr.allDepartments) || [];
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterDepartment, setFilterDepartment] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
  const [visible, setVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Check-Out Modal state
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);
  const [checkOutEmployee, setCheckOutEmployee] = useState(null);
  const [checkOutForm, setCheckOutForm] = useState({
    checkOutTime: '',
    remarks: 'admin checkout',
  });
  const [checkOutSubmitting, setCheckOutSubmitting] = useState(false);
  const [checkOutError, setCheckOutError] = useState('');
  const [checkOutSuccess, setCheckOutSuccess] = useState('');

  // Image Modal state
  const [imageModal, setImageModal] = useState({
    isOpen: false,
    src: '',
    title: '',
    fileName: '',
  });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);

  const roleName = user?.RoleName ?? user?.roleName ?? '';
  const roleLower = String(roleName).trim().toLowerCase();
  const isSuperAdmin = roleLower === 'super admin';

  // Get departmentIds selected from TopNav (comma-separated string like "1,2", or null for All)
  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) return selectedDepartmentIds;
    if (isSuperAdmin) return null;
    if (assignedDepartmentIds) return assignedDepartmentIds;
    return user?.DepartmentId != null ? String(user.DepartmentId) : null;
  }, [selectedDepartmentIds, isSuperAdmin, assignedDepartmentIds, user?.DepartmentId]);

  /* ---------- Fetch ---------- */
  useEffect(() => {
    getEmployeeDetails();
    const cId = user?.CompanyId ?? user?.companyId;
    const bId = user?.BranchId ?? user?.branchId;
    if (allDepartments.length === 0 && cId && bId) {
      dispatch(getAllDepartmentsApi({ companyId: cId, branchId: bId }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departmentIds, refreshKey]);

  const getEmployeeDetails = async () => {
    try {
      setLoading(true);
      const payload = {
        status: 'PresentToday',
        departmentIds: departmentIds || null,
      };
      const response = await getAllEmployeeDetailsApi(payload);
      if (response?.data) setDashboardData(response.data);
      else setDashboardData([]);
    } catch (error) {
      console.error('Error fetching employee details:', error);
      setDashboardData([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Check-Out ---------- */
  const handleOpenCheckOutModal = (e, employee) => {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    setCheckOutEmployee(employee);

    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localISO = new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);

    setCheckOutForm({ checkOutTime: localISO, remarks: 'admin checkout' });
    setCheckOutError('');
    setCheckOutSuccess('');
    setCheckOutModalOpen(true);
  };

  const handleCloseCheckOutModal = () => {
    if (checkOutSubmitting) return;
    setCheckOutModalOpen(false);
    setCheckOutEmployee(null);
    setCheckOutError('');
    setCheckOutSuccess('');
  };

  const handleConfirmCheckOut = async () => {
    if (!checkOutEmployee) return;

    try {
      setCheckOutSubmitting(true);
      setCheckOutError('');
      setCheckOutSuccess('');

      const employeeId = Number(checkOutEmployee?.EmployeeId ?? checkOutEmployee?.employeeId ?? 0);
      const modifiedBy = Number(user?.UserId ?? user?.userId ?? user?.EmployeeId ?? 0);

      const lat =
        checkOutEmployee?.CheckInLatitude != null ? Number(checkOutEmployee.CheckInLatitude) : 0;
      const lng =
        checkOutEmployee?.CheckInLongitude != null ? Number(checkOutEmployee.CheckInLongitude) : 0;

      const deviceName =
        checkOutEmployee?.CheckOutDeviceName ||
        checkOutEmployee?.CheckInDeviceName ||
        user?.deviceName ||
        user?.DeviceName ||
        (typeof navigator !== 'undefined' ? navigator.userAgent : null) ||
        'Web Admin';

      const deviceIP =
        checkOutEmployee?.CheckOutDeviceIP ||
        checkOutEmployee?.CheckInDeviceIP ||
        user?.deviceIP ||
        user?.DeviceIP ||
        user?.ip ||
        '127.0.0.1';

      const address =
        checkOutEmployee?.CheckInAddress ||
        checkOutEmployee?.Address ||
        checkOutEmployee?.address ||
        'admin checkout';

      const selfieImage = checkOutEmployee?.CheckInSelfieImage || null;

      const checkOutPayload = {
        employeeId,
        checkOutTime: null,
        remarks: checkOutForm.remarks || 'admin checkout',
        modifiedBy,
        currentLatitude: lat,
        currentLongitude: lng,
        deviceName,
        deviceIP,
        address,
        selfieImage,
      };

      const response = await adminCheckOutApi(checkOutPayload);

      const isSuccess =
        response?.Status === 1 ||
        response?.status === 1 ||
        response?.Status === 200 ||
        response?.status === 200 ||
        response?.status === true ||
        response?.success === true;

      if (isSuccess) {
        setCheckOutSuccess(
          response?.Message || response?.message || 'Employee checked out successfully!'
        );
        getEmployeeDetails();
        setTimeout(() => {
          setCheckOutModalOpen(false);
          setCheckOutEmployee(null);
        }, 1200);
      } else {
        setCheckOutError(response?.Message || response?.message || 'Failed to check out employee.');
      }
    } catch (error) {
      setCheckOutError(
        error?.response?.data?.Message ||
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong while checking out.'
      );
    } finally {
      setCheckOutSubmitting(false);
    }
  };

  /* ---------- Image helpers ---------- */
  const getSelfieSrc = (imageStr, contentType) => {
    if (!imageStr) return '';
    let image = String(imageStr).trim();

    if (
      image.length >= 2 &&
      ((image.startsWith('"') && image.endsWith('"')) ||
        (image.startsWith("'") && image.endsWith("'")))
    ) {
      image = image.slice(1, -1).trim();
    }
    if (!image) return '';
    if (image.startsWith('data:image/')) return image;

    image = image.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');

    let mime = contentType;
    if (mime && !mime.startsWith('image/')) mime = `image/${mime}`;
    if (!mime) {
      if (image.startsWith('/9j/')) mime = 'image/jpeg';
      else if (image.startsWith('iVBORw0KGgo')) mime = 'image/png';
      else if (image.startsWith('UklGR')) mime = 'image/webp';
      else if (image.startsWith('R0lGOD')) mime = 'image/gif';
      else mime = 'image/jpeg';
    }
    return `data:${mime};base64,${image}`;
  };

  const handleOpenImageModal = (e, src, title, fileName) => {
    if (e) e.stopPropagation();
    setImageModal({ isOpen: true, src, title, fileName });
    setZoomLevel(1);
    setRotation(0);
  };

  const handleCloseImageModal = () => {
    setImageModal({ isOpen: false, src: '', title: '', fileName: '' });
    setZoomLevel(1);
    setRotation(0);
  };

  const handleZoomIn = () => setZoomLevel((p) => Math.min(p + 0.25, 4));
  const handleZoomOut = () => setZoomLevel((p) => Math.max(p - 0.25, 0.5));
  const handleRotate = () => setRotation((p) => (p + 90) % 360);
  const handleReset = () => {
    setZoomLevel(1);
    setRotation(0);
  };
  const handleDownloadImage = () => {
    if (!imageModal.src) return;
    const link = document.createElement('a');
    link.href = imageModal.src;
    link.download = imageModal.fileName || 'selfie_image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!imageModal.isOpen) return;
      if (e.key === 'Escape') handleCloseImageModal();
      else if (e.key === '+' || e.key === '=') handleZoomIn();
      else if (e.key === '-') handleZoomOut();
      else if (e.key === 'r' || e.key === 'R') handleRotate();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [imageModal.isOpen]);

  /* ---------- Derived data ---------- */
  const departments = dashboardData
    ? [...new Set(dashboardData.map((e) => e.DepartmentName))].filter(Boolean)
    : [];

  const filteredEmployees = (dashboardData || []).filter((emp) => {
    const q = (localSearch || globalSearch || '').trim().toLowerCase();
    const matchesSearch =
      !q ||
      emp.EmployeeName?.toLowerCase().includes(q) ||
      emp.EmployeeCode?.toLowerCase().includes(q) ||
      emp.Email?.toLowerCase().includes(q) ||
      emp.DesignationName?.toLowerCase().includes(q);

    const empDeptName = emp.DepartmentName || emp.departmentName || '';
    const empDeptId = String(emp.DepartmentId ?? emp.departmentId ?? '');
    const matchesDept =
      filterDepartment === 'All' ||
      empDeptName === filterDepartment ||
      empDeptId === filterDepartment;
    return matchesSearch && matchesDept;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Absent':
        return 'bg-rose-50 text-rose-700 border border-rose-200';
      case 'On Leave':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      default:
        return 'bg-slate-50 text-slate-600 border border-slate-200';
    }
  };

  const getAttendanceStatus = (employee) => {
    if (employee.TodayStatus === 'Present') return 'Present';
    if (employee.TodayStatus === 'Absent') return 'Absent';
    if (employee.TodayStatus === 'On Leave') return 'On Leave';
    return 'Present';
  };

  if (loading) {
    return <GlobalLoader fullScreen message="Loading employees..." />;
  }

  return (
    <div className="mx-auto ">
      {/* ================= HEADER ================= */}
      <header className="mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition shadow-sm"
            title="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#042e41]" />
              Today Present Employees
              <span className="ml-1 inline-flex items-center rounded-full bg-[#042e41]/10 text-[#042e41] text-xs font-semibold px-2.5 py-0.5">
                {filteredEmployees.length}
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Track, review and manage today's attendance in real-time
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          {/* Department filter */}
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 outline-none focus:border-[#042e41] shadow-sm cursor-pointer"
          >
            <option value="All">All Departments</option>
            {allDepartments && allDepartments.length > 0
              ? allDepartments.map((dept, i) => {
                  const deptName =
                    typeof dept === 'string'
                      ? dept
                      : (dept?.DepartmentName ?? dept?.departmentName ?? '');
                  const deptId =
                    typeof dept === 'string'
                      ? dept
                      : (dept?.DepartmentId ?? dept?.departmentId ?? i);

                  if (!deptName) return null;

                  return (
                    <option key={deptId} value={deptName}>
                      {deptName}
                    </option>
                  );
                })
              : departments.map((dept, i) => (
                  <option key={i} value={dept}>
                    {dept}
                  </option>
                ))}
          </select>

          {/* View toggle */}
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'table'
                  ? 'bg-[#042e41] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              aria-label="Table view"
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'grid'
                  ? 'bg-[#042e41] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              aria-label="Card view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cards
            </button>
          </div>
        </div>
      </header>

      {/* ================= TABLE VIEW ================= */}
      {viewMode === 'table' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-auto max-h-[calc(100vh-220px)]">
            <table className="min-w-full text-left text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Designation</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Check-In / Out</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Work Mode</th>
                  <th className="px-4 py-3 font-semibold text-center">In Selfie</th>
                  <th className="px-4 py-3 font-semibold text-center">Out Selfie</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee.EmployeeId}
                    onClick={() => {
                      setVisible(true);
                      setSelectedEmployee(employee);
                    }}
                    className="border-t border-slate-100 hover:bg-slate-50/70 transition cursor-pointer"
                  >
                    {/* Employee */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#042e41]/10 text-xs font-bold text-[#042e41] ring-1 ring-slate-200">
                            {employee.ProfileImageBase64 ? (
                              <img
                                src={`data:${employee.ProfileImageContentType};base64,${employee.ProfileImageBase64}`}
                                alt={employee.EmployeeName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span>
                                {employee.FirstName?.charAt(0) ||
                                  employee.EmployeeName?.charAt(0) ||
                                  'E'}
                              </span>
                            )}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">
                            {employee.EmployeeName ||
                              `${employee.FirstName || ''} ${employee.LastName || ''}`}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {employee.Email || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {employee.EmployeeCode}
                    </td>

                    <td className="px-4 py-3 text-slate-700">
                      {employee.DesignationName || 'N/A'}
                    </td>

                    <td className="px-4 py-3 text-slate-700">{employee.DepartmentName || 'N/A'}</td>

                    {/* Check-In / Out */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1 whitespace-nowrap text-[11px]">
                        {employee.CheckInTime && (
                          <span className="text-slate-600">
                            IN:{' '}
                            <span className="text-emerald-600 font-medium">
                              {formatDateTime(employee.CheckInTime)}
                            </span>
                          </span>
                        )}
                        {employee.CheckOutTime && (
                          <span className="text-slate-600">
                            OUT:{' '}
                            <span className="text-rose-600 font-medium">
                              {formatDateTime(employee.CheckOutTime)}
                            </span>
                          </span>
                        )}
                        {!employee.CheckInTime && !employee.CheckOutTime && (
                          <span className="text-slate-400">—</span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusColor(
                          getAttendanceStatus(employee)
                        )}`}
                      >
                        {getAttendanceStatus(employee)}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-slate-700">{employee.WorkMode || '—'}</td>

                    {/* In Selfie */}
                    <td className="px-4 py-3">
                      <SelfieThumb
                        src={getSelfieSrc(
                          employee?.CheckInSelfieImage,
                          employee?.CheckInSelfieImageContentType
                        )}
                        alt={employee.EmployeeName}
                        onClick={(e, src) =>
                          handleOpenImageModal(
                            e,
                            src,
                            `${employee.EmployeeName || 'Employee'} - Check-In Selfie`,
                            `${employee.EmployeeName || 'Employee'}_CheckIn.png`
                          )
                        }
                      />
                    </td>

                    {/* Out Selfie */}
                    <td className="px-4 py-3">
                      <SelfieThumb
                        src={getSelfieSrc(
                          employee?.CheckOutSelfieImage,
                          employee?.CheckOutSelfieImageContentType
                        )}
                        alt={employee.EmployeeName}
                        onClick={(e, src) =>
                          handleOpenImageModal(
                            e,
                            src,
                            `${employee.EmployeeName || 'Employee'} - Check-Out Selfie`,
                            `${employee.EmployeeName || 'Employee'}_CheckOut.png`
                          )
                        }
                      />
                    </td>

                    {/* Action */}
                    {employee?.CheckOutTime == null && (
                      <td
                        className="px-4 py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => handleOpenCheckOutModal(e, employee)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 transition shadow-sm"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Check-Out
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEmployees.length === 0 && <EmptyRow />}
        </div>
      )}

      {/* ================= GRID / CARD VIEW ================= */}
      {viewMode === 'grid' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredEmployees.map((employee) => (
              <article
                key={employee.EmployeeId}
                onClick={() => {
                  setVisible(true);
                  setSelectedEmployee(employee);
                }}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-[#042e41]/30 transition-all duration-200 overflow-hidden group cursor-pointer"
              >
                {/* Header band */}
                <div className="bg-gradient-to-r from-[#042e41] to-[#09437c] px-5 py-4 text-white">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30 overflow-hidden">
                        {employee.ProfileImageBase64 ? (
                          <img
                            src={`data:${employee.ProfileImageContentType};base64,${employee.ProfileImageBase64}`}
                            alt={employee.EmployeeName}
                            className="w-14 h-14 rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-xl font-bold">
                            {employee.FirstName?.charAt(0) ||
                              employee.EmployeeName?.charAt(0) ||
                              'E'}
                          </span>
                        )}
                      </div>
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white bg-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold text-base truncate">
                        {employee.EmployeeName ||
                          `${employee.FirstName || ''} ${employee.LastName || ''}`}
                      </h3>
                      <p className="text-blue-100 text-xs font-mono">{employee.EmployeeCode}</p>
                      <p className="text-blue-100/80 text-[11px] truncate mt-0.5">
                        {employee.Email || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">
                  {/* Status chips */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-full ${getStatusColor(
                        getAttendanceStatus(employee)
                      )}`}
                    >
                      {getAttendanceStatus(employee)}
                    </span>
                    {employee.WorkMode && (
                      <span className="px-2.5 py-1 text-[11px] font-semibold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                        {employee.WorkMode}
                      </span>
                    )}
                    {employee.EmployeeType && (
                      <span className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                        {employee.EmployeeType}
                      </span>
                    )}
                  </div>

                  {/* Info rows */}
                  <dl className="space-y-2 text-xs">
                    <InfoRow
                      icon={<Briefcase className="w-3.5 h-3.5" />}
                      label="Designation"
                      value={employee.DesignationName || 'N/A'}
                    />
                    <InfoRow
                      icon={<Building2 className="w-3.5 h-3.5" />}
                      label="Department"
                      value={employee.DepartmentName || 'N/A'}
                    />
                    <InfoRow
                      icon={<Clock className="w-3.5 h-3.5" />}
                      label="Check-In"
                      value={
                        employee.CheckInTime
                          ? formatDateTime(employee.CheckInTime)
                          : 'Not checked in'
                      }
                    />
                    {employee.MobileNo && (
                      <InfoRow
                        icon={<Mail className="w-3.5 h-3.5" />}
                        label="Mobile"
                        value={employee.MobileNo}
                      />
                    )}
                  </dl>

                  {/* Footer */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        Joined:{' '}
                        <span className="font-medium text-slate-700">
                          {employee.JoiningDate
                            ? new Date(employee.JoiningDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </span>
                      </span>
                    </div>

                    {employee?.CheckOutTime == null && (
                      <button
                        type="button"
                        onClick={(e) => handleOpenCheckOutModal(e, employee)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 transition shadow-sm"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Check-Out
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredEmployees.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <EmptyRow />
            </div>
          )}
        </>
      )}

      {/* ================= EMPLOYEE DETAIL MODAL ================= */}
      {visible && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setVisible(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-[#042e41] to-[#09437c] flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30 overflow-hidden">
                  {selectedEmployee?.ProfileImageBase64 ? (
                    <img
                      src={`data:${selectedEmployee?.ProfileImageContentType};base64,${selectedEmployee?.ProfileImageBase64}`}
                      alt={selectedEmployee?.EmployeeName}
                      className="w-11 h-11 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-base font-bold">
                      {selectedEmployee?.FirstName?.charAt(0) ||
                        selectedEmployee?.EmployeeName?.charAt(0) ||
                        'E'}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {selectedEmployee?.EmployeeName ||
                      `${selectedEmployee?.FirstName || ''} ${selectedEmployee?.LastName || ''}`}
                  </h3>
                  <p className="text-blue-100 text-xs">
                    {selectedEmployee?.EmployeeCode} • {selectedEmployee?.DesignationName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setVisible(false)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <EmployeeAttendaceDetailsCalander data={selectedEmployee} />
            </div>
          </div>
        </div>
      )}

      {/* ================= MARK-AS-CHECK-OUT MODAL ================= */}
      <Modal
        isOpen={checkOutModalOpen}
        onClose={handleCloseCheckOutModal}
        title="Mark as Check-Out"
        subtitle="Confirm employee check-out time and administrative remarks"
        maxWidth="max-w-2xl"
      >
        {checkOutEmployee && (
          <div className="space-y-4 p-1">
            {/* Employee summary card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#042e41]/10 text-[#042e41] flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden ring-1 ring-slate-200">
                  {checkOutEmployee.ProfileImageBase64 ? (
                    <img
                      src={`data:${checkOutEmployee.ProfileImageContentType};base64,${checkOutEmployee.ProfileImageBase64}`}
                      alt={checkOutEmployee.EmployeeName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>
                      {checkOutEmployee.FirstName?.charAt(0) ||
                        checkOutEmployee.EmployeeName?.charAt(0) ||
                        'E'}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-800 truncate">
                      {checkOutEmployee.EmployeeName ||
                        `${checkOutEmployee.FirstName || ''} ${checkOutEmployee.LastName || ''}`}
                    </h4>
                    {checkOutEmployee.EmployeeCode && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono">
                        {checkOutEmployee.EmployeeCode}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {checkOutEmployee.DepartmentName}
                    {checkOutEmployee.DepartmentName && checkOutEmployee.DesignationName
                      ? ' • '
                      : ''}
                    {checkOutEmployee.DesignationName}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="text-[11px] text-slate-500 block">Check-In Time</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1 mt-0.5">
                  <Clock size={12} />
                  {checkOutEmployee.CheckInTime
                    ? new Date(checkOutEmployee.CheckInTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'N/A'}
                </span>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Clock size={13} className="text-[#042e41]" />
                  Check-Out Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={checkOutForm.checkOutTime}
                  onChange={(e) =>
                    setCheckOutForm((prev) => ({ ...prev, checkOutTime: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Defaults to current date &amp; time. Adjust if checkout occurred earlier.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Remarks <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={checkOutForm.remarks}
                  onChange={(e) =>
                    setCheckOutForm((prev) => ({ ...prev, remarks: e.target.value }))
                  }
                  placeholder="Enter remarks (defaults to admin checkout)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                />
              </div>

              {/* Audit card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs space-y-2">
                <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <MapPin size={13} className="text-slate-500" />
                  <span>Audit &amp; Location Parameters</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400">Coordinates: </span>
                    <span className="font-mono font-medium">
                      {checkOutEmployee.CheckInLatitude ?? 0},{' '}
                      {checkOutEmployee.CheckInLongitude ?? 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Device: </span>
                    <span className="font-medium truncate">
                      {checkOutEmployee.CheckOutDeviceName ||
                        user?.deviceName ||
                        user?.DeviceName ||
                        'Web Admin'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">IP: </span>
                    <span className="font-mono font-medium">
                      {checkOutEmployee.CheckOutDeviceIP ||
                        user?.deviceIP ||
                        user?.DeviceIP ||
                        '127.0.0.1'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Selfie: </span>
                    <span className="font-medium">
                      {checkOutEmployee.CheckInSelfieImage ? 'Using Check-In Selfie' : 'None'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            {checkOutError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-600 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{checkOutError}</span>
              </div>
            )}
            {checkOutSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{checkOutSuccess}</span>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCloseCheckOutModal}
                disabled={checkOutSubmitting}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCheckOut}
                disabled={checkOutSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition"
              >
                {checkOutSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Checking Out…
                  </>
                ) : (
                  <>
                    <LogOut size={13} />
                    Confirm Check-Out
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= IMAGE VIEWER MODAL ================= */}
      {imageModal.isOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={handleCloseImageModal}
        >
          <div
            className="relative flex flex-col max-w-5xl w-full max-h-[90vh] bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-900/95 border-b border-slate-800 text-white">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-100 truncate flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  {imageModal.title}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Zoom: {Math.round(zoomLevel * 100)}% · Rotation: {rotation}°
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <ToolbarButton onClick={handleZoomIn} title="Zoom In (+)">
                  <ZoomIn className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton onClick={handleZoomOut} title="Zoom Out (-)">
                  <ZoomOut className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton onClick={handleRotate} title="Rotate 90° (R)">
                  <RotateCw className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton onClick={handleReset} title="Reset">
                  <RefreshCw className="w-4 h-4" />
                </ToolbarButton>
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={handleCloseImageModal}
                  className="p-2 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white transition"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Viewport */}
            <div className="relative flex-1 min-h-[380px] max-h-[calc(90vh-70px)] flex items-center justify-center overflow-auto p-6 bg-black/70 select-none">
              {imageModal.src ? (
                <img
                  src={imageModal.src}
                  alt={imageModal.title}
                  style={{
                    transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                    transition: 'transform 0.2s ease-out',
                  }}
                  className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-2xl"
                />
              ) : (
                <div className="text-slate-400 text-sm font-medium">No image available</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TodayPresentEmployee;

/* ============================================================
   SUB-COMPONENTS
============================================================ */

/** Compact selfie thumbnail with hover overlay */
function SelfieThumb({ src, alt, onClick }) {
  if (!src) {
    return <span className="text-slate-400 text-[11px]">—</span>;
  }
  return (
    <div
      className="relative group flex items-center justify-center h-16 w-16 rounded-lg overflow-hidden border border-slate-200 shadow-sm cursor-pointer hover:border-[#042e41] transition-all mx-auto"
      onClick={(e) => onClick(e, src)}
      title="Click to view"
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <span className="text-white text-[10px] font-semibold bg-black/60 px-2 py-0.5 rounded">
          View
        </span>
      </div>
    </div>
  );
}

/** Icon button for the image viewer toolbar */
function ToolbarButton({ children, onClick, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition"
    >
      {children}
    </button>
  );
}

/** Grid info row */
function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2 rounded-md hover:bg-slate-50 transition-colors p-1.5 -m-1.5">
      <span className="text-[#042e41]">{icon}</span>
      <dt className="text-slate-500">{label}:</dt>
      <dd className="text-slate-700 font-medium truncate flex-1">{value}</dd>
    </div>
  );
}

/** Empty state */
function EmptyRow() {
  return (
    <div className="text-center py-14">
      <svg
        className="mx-auto h-12 w-12 text-slate-300"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <h3 className="mt-3 text-sm font-semibold text-slate-700">No employees found</h3>
      <p className="mt-1 text-xs text-slate-500">Try adjusting your search or department filter.</p>
    </div>
  );
}
