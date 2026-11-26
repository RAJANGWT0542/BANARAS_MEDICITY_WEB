import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Moon,
  Sun,
  Calendar,
  X,
  Search,
  CheckSquare,
  Square,
  Layers,
} from 'lucide-react';
import { toast } from 'react-toastify';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';

import RosterHeader from './RosterHeader';
import RosterTable from './RosterTable';
import RosterFooter from './RosterFooter';
import VerifyMasterPasswordModal from './VerifyMasterPasswordModal';
import UpdateRosterShiftModal from './UpdateRosterShiftModal';
import { useAuth } from '../../../../hook/AuthContext';
import { getDutyRosterByFiltersApi, getAllShifts } from '../../../../Api/hrms';
import { downloadDutyRosterExcel } from './rosterExcel';

const formatShiftTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = String(timeStr).trim().split(':');
  if (parts.length < 2) return timeStr;

  let hours = parseInt(parts[0], 10);
  const mins = parts[1];
  if (isNaN(hours)) return timeStr;

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
};

const parseYearMonth = (dateStr, fallbackYear, fallbackMonth) => {
  if (dateStr) {
    const parts = String(dateStr).split('T')[0].split('-');
    if (parts.length >= 2) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (!isNaN(y) && !isNaN(m) && y > 1900 && m >= 1 && m <= 12) {
        return { year: y, month: m };
      }
    }
  }
  return { year: fallbackYear || 2026, month: fallbackMonth || 11 };
};

const recordMatchesShift = (record, selectedShift) => {
  if (!selectedShift) return true;
  if (!record || typeof record !== 'object') return false;

  const targetShiftId = String(selectedShift.ShiftId ?? selectedShift.shiftId ?? '').trim();
  const recordShiftId = record.ShiftId ?? record.shiftId;
  if (recordShiftId != null && String(recordShiftId).trim() !== '' && targetShiftId !== '') {
    return String(recordShiftId).trim() === targetShiftId;
  }

  const targetCode = String(selectedShift.ShiftCode ?? selectedShift.shiftCode ?? '')
    .trim()
    .toUpperCase();
  const targetName = String(selectedShift.ShiftName ?? selectedShift.shiftName ?? '')
    .trim()
    .toLowerCase();
  const recordCode = String(record.ShiftCode ?? record.shiftCode ?? '')
    .trim()
    .toUpperCase();
  const recordName = String(record.ShiftName ?? record.shiftName ?? '')
    .trim()
    .toLowerCase();

  if (targetCode && recordCode && recordCode === targetCode) {
    return true;
  }
  if (targetName && recordName && (recordName === targetName || recordName.includes(targetName))) {
    return true;
  }
  return false;
};

const filterEmployeesByShift = (employeeList, selectedShift) => {
  if (!selectedShift || !Array.isArray(employeeList)) return employeeList || [];
  if (employeeList.length === 0) return [];

  const isPreGrouped =
    employeeList[0]['1'] !== undefined ||
    employeeList[0]['Day1'] !== undefined ||
    Boolean(employeeList[0]?.dutyRecords);

  if (!isPreGrouped) {
    return employeeList.filter((record) => recordMatchesShift(record, selectedShift));
  }

  return employeeList.reduce((acc, emp) => {
    if (emp?.dutyRecords && typeof emp.dutyRecords === 'object') {
      const filteredDutyRecords = {};
      let hasMatch = false;

      Object.entries(emp.dutyRecords).forEach(([key, rec]) => {
        if (recordMatchesShift(rec, selectedShift)) {
          filteredDutyRecords[key] = rec;
          hasMatch = true;
        }
      });

      if (!hasMatch) return acc;

      const updatedEmp = { ...emp, dutyRecords: filteredDutyRecords };
      for (let d = 1; d <= 31; d += 1) {
        const dayKey = String(d);
        const dayPrefixed = `Day${d}`;
        const rec = emp.dutyRecords[dayKey] || emp.dutyRecords[dayPrefixed];
        if (!rec || !recordMatchesShift(rec, selectedShift)) {
          if (dayKey in updatedEmp) updatedEmp[dayKey] = '';
          if (dayPrefixed in updatedEmp) updatedEmp[dayPrefixed] = '';
        }
      }
      acc.push(updatedEmp);
      return acc;
    }

    if (recordMatchesShift(emp, selectedShift)) {
      acc.push(emp);
    }
    return acc;
  }, []);
};

const getEmployeeKey = (rec) => {
  const key = rec?.EmployeeId ?? rec?.EmployeeCode;
  return key != null ? String(key).trim() : '';
};

const buildEmployeeRosterMap = (employeeList) => {
  const map = new Map();
  if (!Array.isArray(employeeList)) return map;

  employeeList.forEach((rec) => {
    const empKey = getEmployeeKey(rec);
    if (!empKey) return;

    if (!map.has(empKey)) {
      map.set(empKey, {
        key: empKey,
        EmployeeId: rec?.EmployeeId,
        EmployeeCode: rec?.EmployeeCode,
        EmployeeName: rec?.EmployeeName || rec?.FullName || '',
        DesignationName: rec?.DesignationName || rec?.Designation || '',
        DepartmentName: rec?.DepartmentName || '',
        records: [],
      });
    }

    const entry = map.get(empKey);
    if (!entry.EmployeeName && (rec?.EmployeeName || rec?.FullName)) {
      entry.EmployeeName = rec?.EmployeeName || rec?.FullName;
    }
    if (!entry.DesignationName && (rec?.DesignationName || rec?.Designation)) {
      entry.DesignationName = rec?.DesignationName || rec?.Designation;
    }

    if (rec?.dutyRecords && typeof rec.dutyRecords === 'object') {
      Object.values(rec.dutyRecords).forEach((dRec) => {
        if (dRec) entry.records.push(dRec);
      });
    } else {
      entry.records.push(rec);
    }
  });

  return map;
};

const DutyRoaster = () => {
  const {
    user,
    attendanceMonth,
    attendanceYear,
    setAttendanceMonth,
    setAttendanceYear,
    selectedDepartment,
    fromDate: authFromDate,
    toDate: authToDate,
    setDateRange,
    download,
    setDownload,
    downloadExcel,
    setDownloadExcel,
    setIsDownloading: setIsDownloadingContext,
    hospitalName,
  } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [shifts, setShifts] = useState([]);
  const [loadingShifts, setLoadingShifts] = useState(false);
  const [selectedShiftId, setSelectedShiftId] = useState('');
  const [shiftDropdownOpen, setShiftDropdownOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedEmployeeKeys, setSelectedEmployeeKeys] = useState([]);
  const [bulkSearchInput, setBulkSearchInput] = useState('');
  const [bulkSearchQuery, setBulkSearchQuery] = useState('');
  const [bulkPasswordModalOpen, setBulkPasswordModalOpen] = useState(false);
  const [bulkShiftModalOpen, setBulkShiftModalOpen] = useState(false);

  const rosterRef = useRef(null);
  const shiftDropdownRef = useRef(null);
  const companyId = user?.CompanyId || 6;
  const branchId = user?.BranchId || 2;

  const fromDate = authFromDate || '2026-11-01';
  const toDate = authToDate || '2026-11-05';

  const [filterFromDate, setFilterFromDate] = useState(fromDate);
  const [filterToDate, setFilterToDate] = useState(toDate);
  const [dateRangeError, setDateRangeError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, []);

  // Close shift dropdown on outside click or Escape
  useEffect(() => {
    if (!shiftDropdownOpen) return;

    const handleClickOutside = (event) => {
      if (shiftDropdownRef.current && !shiftDropdownRef.current.contains(event.target)) {
        setShiftDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShiftDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shiftDropdownOpen]);

  // Fetch all shifts for dropdown filter
  useEffect(() => {
    let isMounted = true;
    const fetchShifts = async () => {
      try {
        setLoadingShifts(true);
        const response = await getAllShifts();
        const list = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];
        if (isMounted) {
          setShifts(list);
        }
      } catch (err) {
        console.error('Failed to fetch shifts:', err);
        if (isMounted) {
          setShifts([]);
        }
      } finally {
        if (isMounted) {
          setLoadingShifts(false);
        }
      }
    };

    fetchShifts();
    return () => {
      isMounted = false;
    };
  }, []);

  const selectedShift = useMemo(
    () => shifts.find((s) => String(s.ShiftId ?? s.shiftId) === String(selectedShiftId)) || null,
    [shifts, selectedShiftId]
  );

  // Derive active month and year from selected fromDate
  const { year: activeYear, month: activeMonth } = parseYearMonth(
    fromDate,
    attendanceYear,
    attendanceMonth
  );

  const roleName = user?.RoleName || user?.roleName;
  const isAdmin = roleName?.trim().toLowerCase() === 'admin';
  const departmentId =
    selectedDepartment?.DepartmentId || (isAdmin ? user?.DepartmentId || 12 : 12);

  console.log('all department ', selectedDepartment);

  const MONTH_NAMES = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const monthName = MONTH_NAMES[(Number(activeMonth) || 11) - 1] || 'November';
  const locationName = user?.BranchName || user?.LocationName || user?.Location || 'Head Office';

  const updateDownloadingState = useCallback(
    (val) => {
      setDownloading(val);
      if (typeof setIsDownloadingContext === 'function') {
        setIsDownloadingContext(val);
      }
    },
    [setIsDownloadingContext]
  );

  const fetchDutyRoster = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadDutyRoster = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await getDutyRosterByFiltersApi({
          CompanyId: companyId,
          BranchIds: branchId,
          DepartmentIds: departmentId,
          FromDate: fromDate,
          ToDate: toDate,
          ...(selectedShiftId ? { ShiftId: Number(selectedShiftId) || selectedShiftId } : {}),
        });

        if (!isMounted) return;

        console.log('FULL DUTY ROSTER RESPONSE:', response);

        // ---- Normalize the response into a plain array ----
        let employeeList = [];

        if (Array.isArray(response)) {
          employeeList = response;
        } else if (Array.isArray(response?.data)) {
          employeeList = response.data;
        } else if (Array.isArray(response?.data?.employees)) {
          employeeList = response.data.employees;
        } else if (Array.isArray(response?.employees)) {
          employeeList = response.employees;
        }

        // Optionally check API-level failure
        if (response?.status === 0) {
          setError(response?.message || 'Failed to load duty roster.');
          setEmployees([]);
          return;
        }

        console.log('EMPLOYEE RECORDS:', employeeList);
        console.log('TOTAL EMPLOYEES:', employeeList.length);

        setEmployees(employeeList);
      } catch (err) {
        if (!isMounted) return;
        console.error('Failed to fetch duty roster:', err?.response?.data || err?.message);
        setError(err?.response?.data?.message || 'Unable to load duty roster. Please try again.');
        setEmployees([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDutyRoster();
    return () => {
      isMounted = false;
    };
  }, [companyId, branchId, departmentId, fromDate, toDate, selectedShiftId, reloadKey]);

  const filteredEmployees = useMemo(
    () => filterEmployeesByShift(employees, selectedShift),
    [employees, selectedShift]
  );

  const syncAuthDates = useCallback(
    (nextFrom, nextTo) => {
      if (typeof setDateRange === 'function') {
        setDateRange({ fromDate: nextFrom, toDate: nextTo });
      }
      const { year, month } = parseYearMonth(nextFrom, attendanceYear, attendanceMonth);
      if (typeof setAttendanceMonth === 'function') {
        setAttendanceMonth(month);
      }
      if (typeof setAttendanceYear === 'function') {
        setAttendanceYear(year);
      }
    },
    [setDateRange, setAttendanceMonth, setAttendanceYear, attendanceYear, attendanceMonth]
  );

  const applyFilterWithParams = (nextShiftId, nextFrom, nextTo) => {
    if (!nextFrom || !nextTo) {
      setDateRangeError('Select both dates');
      return;
    }
    if (nextFrom > nextTo) {
      setDateRangeError('From Date must be <= To Date');
      return;
    }
    setDateRangeError('');

    const shiftChanged = String(nextShiftId) !== String(selectedShiftId);
    const datesChanged = nextFrom !== fromDate || nextTo !== toDate;

    if (shiftChanged) {
      setSelectedShiftId(nextShiftId);
    }
    if (datesChanged) {
      syncAuthDates(nextFrom, nextTo);
    }
    if (!shiftChanged && !datesChanged) {
      fetchDutyRoster();
    }
    setShiftDropdownOpen(false);
  };

  const handleToggleShiftDropdown = () => {
    const nextOpen = !shiftDropdownOpen;
    if (nextOpen) {
      setFilterFromDate(fromDate);
      setFilterToDate(toDate);
      setDateRangeError('');
    }
    setShiftDropdownOpen(nextOpen);
  };

  const handleSelectShift = (shiftIdValue) => {
    applyFilterWithParams(shiftIdValue, filterFromDate || fromDate, filterToDate || toDate);
  };

  const handleApplyFilter = () => {
    applyFilterWithParams(selectedShiftId, filterFromDate || fromDate, filterToDate || toDate);
  };

  const handleClearShiftFilter = () => {
    setDateRangeError('');
    setFilterFromDate(fromDate);
    setFilterToDate(toDate);
    if (selectedShiftId !== '') {
      setSelectedShiftId('');
    }
    setShiftDropdownOpen(false);
  };

  // ================= BULK OPERATION HELPERS & HANDLERS =================
  const employeeRosterMap = useMemo(
    () => buildEmployeeRosterMap(filteredEmployees),
    [filteredEmployees]
  );

  const visibleEmployees = useMemo(() => {
    const q = bulkMode ? bulkSearchQuery.trim().toLowerCase() : '';
    if (!q) return filteredEmployees;

    return filteredEmployees.filter((rec) => {
      const name = String(rec?.EmployeeName ?? rec?.FullName ?? '').toLowerCase();
      const code = String(rec?.EmployeeCode ?? '').toLowerCase();
      const id = String(rec?.EmployeeId ?? '').toLowerCase();
      const designation = String(rec?.DesignationName ?? rec?.Designation ?? '').toLowerCase();
      const dept = String(rec?.DepartmentName ?? '').toLowerCase();

      return (
        name.includes(q) ||
        code.includes(q) ||
        id.includes(q) ||
        designation.includes(q) ||
        dept.includes(q)
      );
    });
  }, [filteredEmployees, bulkMode, bulkSearchQuery]);

  const visibleEmployeeKeys = useMemo(() => {
    const seen = new Set();
    const keys = [];
    visibleEmployees.forEach((rec) => {
      const k = getEmployeeKey(rec);
      if (k && !seen.has(k)) {
        seen.add(k);
        keys.push(k);
      }
    });
    return keys;
  }, [visibleEmployees]);

  const activeSelectedKeys = useMemo(
    () => selectedEmployeeKeys.filter((k) => employeeRosterMap.has(k)),
    [selectedEmployeeKeys, employeeRosterMap]
  );

  const selectedBulkEmployees = useMemo(
    () => activeSelectedKeys.map((k) => employeeRosterMap.get(k)).filter(Boolean),
    [activeSelectedKeys, employeeRosterMap]
  );

  const handleExitBulkMode = () => {
    setBulkMode(false);
    setSelectedEmployeeKeys([]);
    setBulkSearchInput('');
    setBulkSearchQuery('');
  };

  const handleOpenBulkUpdate = () => {
    if (selectedBulkEmployees.length === 0) {
      toast.info('Please select at least one employee to update.');
      return;
    }
    setBulkPasswordModalOpen(true);
  };

  const handleBulkButtonClick = () => {
    if (!bulkMode) {
      setBulkMode(true);
      return;
    }
    if (selectedBulkEmployees.length > 0) {
      handleOpenBulkUpdate();
      return;
    }
    handleExitBulkMode();
  };

  const handleBulkBadgeClick = (e) => {
    e.stopPropagation();
    handleOpenBulkUpdate();
  };

  const handleToggleEmployee = (empKey) => {
    if (!empKey) return;
    setSelectedEmployeeKeys((prev) =>
      prev.includes(empKey) ? prev.filter((k) => k !== empKey) : [...prev, empKey]
    );
  };

  const handleSelectAllVisible = () => {
    if (visibleEmployeeKeys.length === 0) return;
    setSelectedEmployeeKeys((prev) => Array.from(new Set([...prev, ...visibleEmployeeKeys])));
  };

  const handleDeselectAll = () => {
    setSelectedEmployeeKeys([]);
  };

  const handleToggleSelectAllVisible = (keys, shouldSelect) => {
    if (!Array.isArray(keys) || keys.length === 0) return;
    if (shouldSelect) {
      setSelectedEmployeeKeys((prev) => Array.from(new Set([...prev, ...keys])));
    } else {
      const removeSet = new Set(keys);
      setSelectedEmployeeKeys((prev) => prev.filter((k) => !removeSet.has(k)));
    }
  };

  const handleBulkSearchChange = (e) => {
    const val = e.target.value;
    setBulkSearchInput(val);
    setBulkSearchQuery(val);
  };

  const handleBulkSearchSubmit = (e) => {
    e?.preventDefault();
    setBulkSearchQuery(bulkSearchInput);
  };

  const handleClearBulkSearch = () => {
    setBulkSearchInput('');
    setBulkSearchQuery('');
  };

  const handleBulkPasswordVerified = () => {
    setBulkPasswordModalOpen(false);
    setBulkShiftModalOpen(true);
  };

  const handleBulkShiftSuccess = () => {
    setBulkShiftModalOpen(false);
    setSelectedEmployeeKeys([]);
    fetchDutyRoster();
  };

  // ================= DOWNLOAD EXCEL =================
  const handleDownloadExcel = useCallback(() => {
    if (loading || filteredEmployees.length === 0) {
      alert('No duty roster records available to export.');
      return;
    }

    try {
      updateDownloadingState(true);
      downloadDutyRosterExcel({
        employees: filteredEmployees,
        month: activeMonth,
        year: activeYear,
        fromDate,
        toDate,
        shifts,
        departmentName:
          selectedDepartment?.DepartmentName ||
          filteredEmployees[0]?.DepartmentName ||
          employees[0]?.DepartmentName ||
          'LABORATORY',
        hospitalName: hospitalName || 'Sudha Medical college And Hospital',
        locationName,
      });
    } catch (err) {
      console.error('Excel download failed:', err);
      alert('Unable to download Excel sheet. Please try again.');
    } finally {
      updateDownloadingState(false);
    }
  }, [
    loading,
    filteredEmployees,
    updateDownloadingState,
    activeMonth,
    activeYear,
    fromDate,
    toDate,
    shifts,
    selectedDepartment,
    employees,
    hospitalName,
    locationName,
  ]);

  // ================= DOWNLOAD PDF =================
  const handleDownloadPDF = useCallback(async () => {
    if (!rosterRef.current || loading || filteredEmployees.length === 0) {
      return;
    }

    try {
      updateDownloadingState(true);

      const element = rosterRef.current;

      // Wait for images to load before capturing.
      const images = Array.from(element.querySelectorAll('img'));

      await Promise.all(
        images.map((image) => {
          if (image.complete) {
            return Promise.resolve();
          }

          return new Promise((resolve) => {
            image.onload = resolve;
            image.onerror = resolve;
          });
        })
      );

      const contentWidth = element.scrollWidth;
      const contentHeight = element.scrollHeight;

      // Collect live DOM row and section bottom coordinates as fallback
      const elementRect = element.getBoundingClientRect();
      const liveBreaks = [];
      Array.from(element.querySelectorAll('tr')).forEach((tr) => {
        const r = tr.getBoundingClientRect();
        const bottomRel = r.bottom - elementRect.top;
        if (bottomRel > 0) liveBreaks.push(bottomRel);
      });
      Array.from(element.querySelectorAll('header, [data-roster-footer] > *, footer')).forEach(
        (el) => {
          const r = el.getBoundingClientRect();
          const bottomRel = r.bottom - elementRect.top;
          if (bottomRel > 0) liveBreaks.push(bottomRel);
        }
      );

      let clonedBreaks = [];
      let clonedScrollHeight = 0;

      // Capture complete roster content.
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        width: contentWidth,
        height: contentHeight,

        windowWidth: Math.max(document.documentElement.clientWidth, contentWidth),

        windowHeight: Math.max(document.documentElement.clientHeight, contentHeight),

        onclone: (clonedDocument) => {
          const clonedElement = clonedDocument.querySelector('[data-roster-capture]');

          if (clonedElement) {
            clonedElement.style.width = `${contentWidth}px`;
            clonedElement.style.maxWidth = 'none';
            clonedElement.style.height = 'auto';
            clonedElement.style.overflow = 'visible';

            const cRect = clonedElement.getBoundingClientRect();
            clonedScrollHeight = clonedElement.scrollHeight || cRect.height;

            // Collect exact row bottoms from the cloned document
            Array.from(clonedElement.querySelectorAll('tr')).forEach((tr) => {
              const r = tr.getBoundingClientRect();
              const bottomRel = r.bottom - cRect.top;
              if (bottomRel > 0) clonedBreaks.push(bottomRel);
            });

            // Collect header and footer section bottoms
            Array.from(
              clonedElement.querySelectorAll('header, [data-roster-footer] > *, footer')
            ).forEach((el) => {
              const r = el.getBoundingClientRect();
              const bottomRel = r.bottom - cRect.top;
              if (bottomRel > 0) clonedBreaks.push(bottomRel);
            });
          }
        },
      });

      // Create landscape A4 PDF document
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth(); // 297 mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 210 mm

      // Margins in mm (adjusted from top with generous width)
      const marginX = 6;
      const marginTop = 6;
      const marginBottom = 8;
      const printableWidth = pageWidth - 2 * marginX; // 285 mm
      const printableHeight = pageHeight - marginTop - marginBottom; // 196 mm

      // Scale factor: scale width to fit the full printable page width
      const mmPerPx = printableWidth / canvas.width;
      const totalImgHeightMm = canvas.height * mmPerPx;

      if (totalImgHeightMm <= printableHeight) {
        // Fits nicely on a single page
        const imgData = canvas.toDataURL('image/jpeg', 0.98);
        pdf.addImage(
          imgData,
          'JPEG',
          marginX,
          marginTop,
          printableWidth,
          totalImgHeightMm,
          undefined,
          'FAST'
        );
      } else {
        // Multi-page auto pagination with ROW-AWARE slicing (never cut across a row!)
        const maxSliceHeightPx = Math.floor(printableHeight / mmPerPx);

        const referenceHeight = clonedScrollHeight || element.scrollHeight || contentHeight;
        const scaleCanvasY = canvas.height / referenceHeight;

        const rawBreaks = clonedBreaks.length > 0 ? clonedBreaks : liveBreaks;
        const sortedBreaksPx = Array.from(new Set(rawBreaks))
          .map((b) => Math.round(b * scaleCanvasY))
          .filter((b) => b > 0 && b < canvas.height)
          .sort((a, b) => a - b);

        // Pre-calculate clean page slices that break strictly at row boundaries
        const pageSlices = [];
        let currentYPx = 0;

        while (currentYPx < canvas.height) {
          const remainingPx = canvas.height - currentYPx;

          if (remainingPx <= maxSliceHeightPx) {
            // Last chunk fits on this page
            pageSlices.push({
              start: currentYPx,
              height: remainingPx,
            });
            break;
          }

          const targetMaxY = currentYPx + maxSliceHeightPx;

          // Find the largest row boundary that fits within targetMaxY
          let bestBreakPx = -1;
          for (let i = sortedBreaksPx.length - 1; i >= 0; i--) {
            const bp = sortedBreaksPx[i];
            if (bp <= targetMaxY && bp > currentYPx) {
              bestBreakPx = bp;
              break;
            }
          }

          // If a row boundary is found, cut precisely at the bottom of that row!
          // Otherwise fallback to maxSliceHeightPx
          let sliceHeight = 0;
          if (bestBreakPx > currentYPx) {
            sliceHeight = bestBreakPx - currentYPx;
          } else {
            sliceHeight = maxSliceHeightPx;
          }

          pageSlices.push({
            start: currentYPx,
            height: sliceHeight,
          });

          currentYPx += sliceHeight;
        }

        const totalPages = pageSlices.length;

        // Render each row-aware slice onto the PDF
        pageSlices.forEach((slice, idx) => {
          if (idx > 0) {
            pdf.addPage('a4', 'landscape');
          }

          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvas.width;
          pageCanvas.height = slice.height;

          const pageCtx = pageCanvas.getContext('2d');
          pageCtx.fillStyle = '#ffffff';
          pageCtx.fillRect(0, 0, canvas.width, slice.height);

          pageCtx.drawImage(
            canvas,
            0,
            slice.start,
            canvas.width,
            slice.height,
            0,
            0,
            canvas.width,
            slice.height
          );

          const currentSliceHeightMm = slice.height * mmPerPx;

          pdf.addImage(
            pageCanvas.toDataURL('image/jpeg', 0.98),
            'JPEG',
            marginX,
            marginTop,
            printableWidth,
            currentSliceHeightMm,
            undefined,
            'FAST'
          );

          // Page numbering at bottom
          pdf.setFontSize(8);
          pdf.setTextColor(148, 163, 184); // slate-400
          pdf.text(`Page ${idx + 1} of ${totalPages}`, pageWidth / 2, pageHeight - 3, {
            align: 'center',
          });
        });
      }

      // Download PDF
      const fileName = `Employee_Duty_Roster_${monthName}_${activeYear}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('PDF download failed:', err);

      alert('Unable to download PDF. Please try again.');
    } finally {
      updateDownloadingState(false);
    }
  }, [loading, filteredEmployees.length, updateDownloadingState, monthName, activeYear]);

  // ================= LISTEN FOR TOPNAV DOWNLOAD TRIGGER =================
  useEffect(() => {
    if (download) {
      setDownload(false);
      if (filteredEmployees.length > 0 && !downloading) {
        Promise.resolve().then(() => {
          handleDownloadPDF();
        });
      }
    }
  }, [download, setDownload, filteredEmployees.length, downloading, handleDownloadPDF]);

  // ================= LISTEN FOR TOPNAV EXCEL DOWNLOAD TRIGGER =================
  useEffect(() => {
    if (downloadExcel) {
      setDownloadExcel(false);
      if (filteredEmployees.length > 0 && !downloading) {
        Promise.resolve().then(() => {
          handleDownloadExcel();
        });
      }
    }
  }, [downloadExcel, setDownloadExcel, filteredEmployees.length, downloading, handleDownloadExcel]);

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <div className="mx-auto w-full max-w-[1800px]">
        {/* ================= TOP ACTION BAR ================= */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-3 sm:px-3 lg:px-4">
          <div className="flex flex-row gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition flex items-center justify-center shadow-sm cursor-pointer"
              title="Go back"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </button>
            <div>
              <h2 className="text-base font-bold text-slate-800">Duty Roster Overview</h2>
              <p className="text-xs text-slate-500">
                View, download, and manage employee duty schedules
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Bulk Operation Button + Selected Count Badge (side of Filter Shift) */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleBulkButtonClick}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 border shadow-sm transition-all cursor-pointer ${
                  bulkMode
                    ? 'bg-[#063b67] !text-white border-[#063b67] hover:bg-[#042e41]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:border-slate-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Bulk Operation</span>
                {(bulkMode || activeSelectedKeys.length > 0) && (
                  <span
                    onClick={handleBulkBadgeClick}
                    title={
                      activeSelectedKeys.length > 0
                        ? `Update shift for ${activeSelectedKeys.length} selected employee(s)`
                        : 'Selected employees count'
                    }
                    className={`ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold transition ${
                      activeSelectedKeys.length > 0
                        ? 'bg-amber-400 text-[#042e41] hover:bg-amber-300'
                        : 'bg-white/20 !text-white'
                    }`}
                  >
                    {activeSelectedKeys.length}
                  </span>
                )}
              </button>

              {bulkMode && (
                <button
                  type="button"
                  onClick={handleExitBulkMode}
                  title="Exit Bulk Operation"
                  aria-label="Exit Bulk Operation"
                  className="p-2 text-slate-500 hover:text-red-600 bg-white border border-slate-300 hover:border-red-300 rounded-lg shadow-sm transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Shift Filter Button + Dropdown (left of Create Duty Roster) */}
            <div className="relative" ref={shiftDropdownRef}>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleToggleShiftDropdown}
                  aria-expanded={shiftDropdownOpen}
                  aria-haspopup="true"
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 border shadow-sm transition-all cursor-pointer ${
                    selectedShift
                      ? 'bg-[#042e41] !text-white border-[#042e41] hover:bg-[#063b67]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:border-slate-400'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="max-w-[160px] truncate">
                    {selectedShift
                      ? `Shift: ${selectedShift.ShiftName || selectedShift.ShiftCode || `#${selectedShift.ShiftId}`}`
                      : 'Filter Shift'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      shiftDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {selectedShift && (
                  <button
                    type="button"
                    onClick={handleClearShiftFilter}
                    title="Clear shift filter"
                    aria-label="Clear shift filter"
                    className="p-2 text-slate-500 hover:text-red-600 bg-white border border-slate-300 hover:border-red-300 rounded-lg shadow-sm transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {shiftDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1rem)] bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  {/* Date Range Inputs */}
                  <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#042e41]" />
                        Date Range
                      </span>
                      {dateRangeError && (
                        <span className="text-[10px] font-medium text-red-600">
                          {dateRangeError}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor="shift-filter-from-date"
                          className="block text-[10px] font-semibold text-slate-500 mb-1"
                        >
                          From Date
                        </label>
                        <input
                          id="shift-filter-from-date"
                          type="date"
                          value={filterFromDate}
                          max={filterToDate || undefined}
                          onChange={(e) => {
                            setDateRangeError('');
                            setFilterFromDate(e.target.value);
                          }}
                          className="w-full px-2 py-1.5 text-xs text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042e41] focus:border-[#042e41]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="shift-filter-to-date"
                          className="block text-[10px] font-semibold text-slate-500 mb-1"
                        >
                          To Date
                        </label>
                        <input
                          id="shift-filter-to-date"
                          type="date"
                          value={filterToDate}
                          min={filterFromDate || undefined}
                          onChange={(e) => {
                            setDateRangeError('');
                            setFilterToDate(e.target.value);
                          }}
                          className="w-full px-2 py-1.5 text-xs text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042e41] focus:border-[#042e41]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* All Shifts List */}
                  <div className="p-2">
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Select Shift
                    </div>

                    <div className="max-h-56 overflow-y-auto space-y-1 mt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectShift('')}
                        className={`w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-center justify-between transition cursor-pointer ${
                          !selectedShiftId
                            ? 'bg-[#042e41]/10 text-[#042e41] font-semibold'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span>All Shifts</span>
                        {!selectedShiftId && <Check className="w-3.5 h-3.5 text-[#042e41]" />}
                      </button>

                      {loadingShifts ? (
                        <div className="py-4 text-center text-xs text-slate-400">
                          Loading shifts...
                        </div>
                      ) : shifts.length === 0 ? (
                        <div className="py-4 text-center text-xs text-slate-400">
                          No shifts found.
                        </div>
                      ) : (
                        shifts.map((shift) => {
                          const sId = String(shift.ShiftId ?? shift.shiftId ?? '');
                          const isSelected = sId !== '' && sId === String(selectedShiftId);
                          const isNight =
                            shift.IsNightShift === true ||
                            shift.IsNightShift === 1 ||
                            shift.IsNightShift === 'true' ||
                            String(shift.ShiftName || '')
                              .toLowerCase()
                              .includes('night');

                          return (
                            <button
                              key={sId || shift.ShiftName}
                              type="button"
                              onClick={() => handleSelectShift(sId)}
                              className={`w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                                isSelected
                                  ? 'bg-[#042e41]/10 text-[#042e41] font-semibold'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                                    isNight
                                      ? 'bg-indigo-100 text-indigo-700'
                                      : 'bg-amber-100 text-amber-700'
                                  }`}
                                >
                                  {isNight ? (
                                    <Moon className="w-3.5 h-3.5" />
                                  ) : (
                                    <Sun className="w-3.5 h-3.5" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate font-medium">
                                    {shift.ShiftName || `Shift #${sId}`}
                                  </div>
                                  {(shift.ShiftCode || (shift.StartTime && shift.EndTime)) && (
                                    <div className="text-[10px] text-slate-400 truncate">
                                      {shift.ShiftCode
                                        ? `${shift.ShiftCode}${
                                            shift.StartTime && shift.EndTime ? ' · ' : ''
                                          }`
                                        : ''}
                                      {shift.StartTime && shift.EndTime
                                        ? `${formatShiftTime(shift.StartTime)} - ${formatShiftTime(shift.EndTime)}`
                                        : ''}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#042e41] shrink-0" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="px-3 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleClearShiftFilter}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyFilter}
                      className="addButton px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg shadow-sm transition cursor-pointer"
                    >
                      Apply Filter
                    </button>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/duty-roaster/create"
              className="addButton px-3.5 py-2 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Duty Roster</span>
            </Link>
          </div>
        </div>

        {/* ================= BULK OPERATION TOOLBAR ================= */}
        {bulkMode && (
          <div className="mx-2 mb-3 sm:mx-3 lg:mx-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Employee Search Form */}
              <form
                onSubmit={handleBulkSearchSubmit}
                className="flex flex-wrap items-center gap-1.5 flex-1 min-w-[240px]"
              >
                <div className="relative flex-1 min-w-[180px] max-w-sm">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={bulkSearchInput}
                    onChange={handleBulkSearchChange}
                    placeholder="Search employee name, ID, designation..."
                    className="w-full pl-8 pr-7 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#042e41] focus:border-[#042e41]"
                  />
                  {bulkSearchInput && (
                    <button
                      type="button"
                      onClick={handleClearBulkSearch}
                      title="Clear search"
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold !text-white bg-[#042e41] hover:bg-[#063b67] rounded-lg flex items-center gap-1 transition cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </button>

                {(bulkSearchInput || bulkSearchQuery) && (
                  <button
                    type="button"
                    onClick={handleClearBulkSearch}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </form>

              {/* Bulk Selection Action Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectAllVisible}
                  disabled={visibleEmployeeKeys.length === 0}
                  className="px-3 py-1.5 text-xs font-semibold text-[#042e41] bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>
                    Select All
                    {bulkSearchQuery.trim() ? ` (${visibleEmployeeKeys.length})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDeselectAll}
                  disabled={activeSelectedKeys.length === 0}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Deselect All</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenBulkUpdate}
                  disabled={activeSelectedKeys.length === 0}
                  className="addButton px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>Update Shift</span>
                  <span className="inline-flex items-center justify-center min-w-[18px] h-4 px-1 rounded-full bg-amber-400 text-[#042e41] text-[10px] font-bold">
                    {activeSelectedKeys.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Selected Employees Chips */}
            {selectedBulkEmployees.length > 0 && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1">
                  Selected ({selectedBulkEmployees.length}):
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto flex-1">
                  {selectedBulkEmployees.map((emp) => (
                    <span
                      key={emp.key}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[11px] text-[#042e41] font-medium"
                    >
                      <span>{emp.EmployeeName || emp.EmployeeCode || emp.key}</span>
                      {emp.EmployeeCode && (
                        <span className="text-slate-500">({emp.EmployeeCode})</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleEmployee(emp.key)}
                        title="Remove from selection"
                        aria-label={`Remove ${emp.EmployeeName || emp.key}`}
                        className="text-slate-400 hover:text-red-600 cursor-pointer ml-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= ROSTER CONTENT ================= */}
        <div ref={rosterRef} data-roster-capture className="bg-white">
          {/* ================= HEADER ================= */}
          <RosterHeader
            month={`${monthName} - ${activeYear}`}
            location={locationName}
            departmentName={
              selectedDepartment?.DepartmentName ||
              filteredEmployees[0]?.DepartmentName ||
              employees[0]?.DepartmentName ||
              'LABORATORY'
            }
          />

          {/* ================= MAIN CONTENT ================= */}
          <main className="px-2 pb-4 sm:px-3 lg:px-4">
            {loading ? (
              <div className="py-8 text-center text-sm text-slate-600" role="status">
                Loading duty roster...
              </div>
            ) : error ? (
              <div role="alert" className="py-8 text-center text-sm text-red-600">
                {error}
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                {selectedShift
                  ? `No duty roster records found for ${selectedShift.ShiftName || 'selected shift'}.`
                  : 'No duty roster records found.'}
              </div>
            ) : visibleEmployees.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 space-y-2">
                <p>No employees match &quot;{bulkSearchQuery}&quot;.</p>
                <button
                  type="button"
                  onClick={handleClearBulkSearch}
                  className="px-3 py-1 text-xs font-semibold text-[#042e41] bg-sky-50 border border-sky-200 rounded-md hover:bg-sky-100 cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <RosterTable
                employees={visibleEmployees}
                companyId={companyId}
                branchIds={branchId}
                departmentIds={departmentId}
                fromDate={fromDate}
                toDate={toDate}
                month={activeMonth}
                year={activeYear}
                onRosterUpdated={fetchDutyRoster}
                bulkMode={bulkMode}
                selectedEmployeeKeys={activeSelectedKeys}
                onToggleEmployee={handleToggleEmployee}
                onToggleSelectAllVisible={handleToggleSelectAllVisible}
              />
            )}

            {/* ================= FOOTER ================= */}
            <RosterFooter
              departmentId={departmentId}
              companyId={companyId}
              branchId={branchId}
              employees={filteredEmployees}
            />
          </main>
        </div>

        {/* Bulk Master Password Verification Modal */}
        <VerifyMasterPasswordModal
          isOpen={bulkPasswordModalOpen}
          onClose={() => setBulkPasswordModalOpen(false)}
          onSuccess={handleBulkPasswordVerified}
          cellData={{
            employee: {
              EmployeeId: selectedBulkEmployees[0]?.EmployeeId || user?.EmployeeId || 0,
              EmployeeName:
                selectedBulkEmployees.length === 1
                  ? selectedBulkEmployees[0]?.EmployeeName
                  : `${selectedBulkEmployees.length} Selected Employees`,
            },
          }}
          employeeId={user?.EmployeeId || selectedBulkEmployees[0]?.EmployeeId || 0}
        />

        {/* Bulk Update Duty Roster Shift Modal */}
        <UpdateRosterShiftModal
          isOpen={bulkShiftModalOpen}
          onClose={() => setBulkShiftModalOpen(false)}
          bulkEmployees={selectedBulkEmployees}
          onSuccess={handleBulkShiftSuccess}
        />
      </div>
    </div>
  );
};

export default DutyRoaster;
