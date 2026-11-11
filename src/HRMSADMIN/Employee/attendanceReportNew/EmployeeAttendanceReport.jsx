import { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import AttendanceHeader from './AttendanceHeader';
import AttendanceTable from './AttendanceTable';
import AttendanceFooter from './AttendanceFooter';
import { getDutyRosterByFiltersApi, getMonthlyAttendanceReportApi } from '../../../../Api/hrms';
import { useAuth } from '../../../../hook/AuthContext';
import { downloadAttendanceExcel } from './xlsx';
import AttedanceReportWithTimeMain from './attendanceReportWithTime/AttedanceReportWithTimeMain';

const AttendanceReportWithoutTime = () => {
  const {
    download,
    setDownload,
    attendanceMonth,
    attendanceYear,
    selectedDepartment,
    selectedDepartmentIds,
    assignedDepartments,
    assignedDeptsLoaded,
    user,
    setDownloadExcel,
    downloadExcel,
    setIsDownloading: setIsDownloadingContext,
  } = useAuth();
  const [salaryByEmployeeId, setSalaryByEmployeeId] = useState({});
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const roleName = user?.RoleName || user?.roleName;
  const isAdmin = roleName?.trim().toLowerCase() === 'admin';
  const defaultSingleDepartmentId = user?.DepartmentId
    ? String(user.DepartmentId)
    : assignedDepartments?.[0]?.DepartmentId
    ? String(assignedDepartments[0].DepartmentId)
    : '12';
  const effectiveDepartmentIds =
    selectedDepartmentIds ||
    (selectedDepartment?.DepartmentId ? String(selectedDepartment.DepartmentId) : null) ||
    defaultSingleDepartmentId;

  const attendanceSheetRef = useRef(null);

  const updateDownloadingState = (val) => {
    setIsDownloading(val);

    if (typeof setIsDownloadingContext === 'function') {
      setIsDownloadingContext(val);
    }
  };

  const handleData = async () => {
    if (!user?.CompanyId || !user?.BranchId) return;
    if (isAdmin && !user?.DepartmentId && !selectedDepartmentIds && !assignedDeptsLoaded) return;

    try {
      const payload = {
        companyId: user?.CompanyId,
        branchIds: String(user?.BranchId),
        month: attendanceMonth,
        year: attendanceYear,
        departmentIds: effectiveDepartmentIds,
      };

      console.log('ATTENDANCE API PAYLOAD without time:', payload);
      const response = await getMonthlyAttendanceReportApi(payload);
      // const response = await getDutyRosterByFiltersApi(payload);
      const employees = response?.data?.employees ?? [];
      const apiSummary = response?.data?.summary ?? null;
      setAttendance(employees);
      setSummary(apiSummary);
      setSalaryByEmployeeId({});
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setAttendance([]);
      setSummary(null);
      setSalaryByEmployeeId({});
    }
  };

  const handleExcelDownload = () => {
    if (!attendance.length) {
      alert('Attendance data is not available.');
      return;
    }
    try {
      updateDownloadingState(true);
      console.log('Starting Excel download...');
      console.log('Attendance data:', attendance);
      console.log('Salary data:', salaryByEmployeeId);
      downloadAttendanceExcel({
        attendance: attendance,
        salaryByEmployeeId: salaryByEmployeeId,
        summary: summary,
        salaryMonth: attendanceMonth || 9,
        salaryYear: attendanceYear || 2026,
      });
      console.log('Excel download completed.');
    } catch (error) {
      console.error('Excel download error:', error);
      alert('Unable to download Excel sheet. Please try again.');
    } finally {
      updateDownloadingState(false);
    }
  };

  const handleDownload = async () => {
    const element = attendanceSheetRef.current;
    if (!element) {
      console.error('Attendance sheet element not found.');
      return;
    }
    if (!attendance.length) {
      console.warn('Attendance data is not available.');
      return;
    }

    try {
      updateDownloadingState(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      const tableElement = element.querySelector('table');
      const scrollContainers = element.querySelectorAll('.overflow-x-auto');

      let maxScrollWidth = element.scrollWidth;

      if (tableElement) {
        maxScrollWidth = Math.max(
          maxScrollWidth,
          tableElement.scrollWidth,
          tableElement.offsetWidth
        );
      }

      scrollContainers.forEach((sc) => {
        maxScrollWidth = Math.max(maxScrollWidth, sc.scrollWidth);
      });

      const contentWidth = Math.max(maxScrollWidth, 1450);

      const contentHeight = Math.max(element.scrollHeight, element.offsetHeight);

      console.log('Content size for PDF:', contentWidth, contentHeight);

      const canvas = await html2canvas(element, {
        scale: 2.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        scrollX: 0,
        scrollY: 0,
        width: contentWidth,
        height: contentHeight,
        windowWidth: contentWidth + 100,
        windowHeight: contentHeight + 100,
        onclone: (clonedDocument) => {
          const clonedElement = clonedDocument.querySelector('[data-attendance-sheet]');

          if (!clonedElement) {
            return;
          }
          clonedElement.style.width = contentWidth + 'px';
          clonedElement.style.minWidth = contentWidth + 'px';
          clonedElement.style.maxWidth = 'none';
          const clonedScrollContainers = clonedElement.querySelectorAll('.overflow-x-auto');
          clonedScrollContainers.forEach((container) => {
            container.style.overflow = 'visible';
            container.style.overflowX = 'visible';
            container.style.width = contentWidth + 'px';
            container.style.minWidth = contentWidth + 'px';
            container.style.maxWidth = 'none';
          });

          const clonedTables = clonedElement.querySelectorAll('table');

          clonedTables.forEach((tbl) => {
            tbl.style.width = '100%';
            tbl.style.minWidth = contentWidth + 'px';
            tbl.style.maxWidth = 'none';
          });
          const stickyElements = clonedElement.querySelectorAll(".sticky, [class*='sticky']");
          stickyElements.forEach((item) => {
            item.style.position = 'static';
            item.style.right = 'auto';
            item.style.left = 'auto';
            item.style.zIndex = 'auto';
          });
          const allElements = clonedElement.querySelectorAll('*');
          allElements.forEach((item) => {
            const computedStyle = clonedDocument.defaultView.getComputedStyle(item);
            const properties = [
              'color',
              'backgroundColor',
              'borderColor',
              'borderTopColor',
              'borderRightColor',
              'borderBottomColor',
              'borderLeftColor',
            ];

            properties.forEach((property) => {
              const value = computedStyle[property];

              if (value && value.includes('oklch')) {
                if (property === 'color') {
                  item.style.color = '#000000';
                } else if (property === 'backgroundColor') {
                  item.style.backgroundColor = '#ffffff';
                } else {
                  item.style[property] = '#d0d7dc';
                }
              }
            });
          });

          clonedElement.style.backgroundColor = '#ffffff';
        },
      });

      console.log('Canvas:', canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/png');
      const pixelsToMm = 25.4 / 96;
      const pdfWidth = contentWidth * pixelsToMm;
      const pdfHeight = contentHeight * pixelsToMm;
      console.log('PDF size:', pdfWidth, pdfHeight);
      const pdf = new jsPDF({
        orientation: pdfWidth >= pdfHeight ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight],
        compress: false,
      });
      pdf.addImage(imageData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'NONE');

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

      const monthName = MONTH_NAMES[(Number(attendanceMonth) || 9) - 1] || 'September';

      pdf.save(`Employee-Attendance-Sheet-${monthName}-${attendanceYear || 2026}.pdf`);

      console.log('Attendance sheet downloaded successfully.');
    } catch (error) {
      console.error('Error while downloading attendance sheet:', error);

      alert('Unable to download attendance sheet. Please try again.');
    } finally {
      updateDownloadingState(false);
    }
  };

  useEffect(() => {
    handleData();
  }, [
    attendanceMonth,
    attendanceYear,
    effectiveDepartmentIds,
    selectedDepartmentIds,
    assignedDeptsLoaded,
    user?.CompanyId,
    user?.BranchId,
    user?.DepartmentId,
    isAdmin,
  ]);

  useEffect(() => {
    if (download) {
      setDownload(false);

      if (attendance.length > 0 && !isDownloading) {
        handleDownload();
      }
    }
  }, [download, attendance.length, isDownloading]);

  useEffect(() => {
    if (downloadExcel) {
      handleExcelDownload();
      setDownloadExcel(false);
    }
  }, [downloadExcel]);

  return (
    <div className="min-h-screen pb-6">
      <div
        ref={attendanceSheetRef}
        data-attendance-sheet
        className="w-full bg-white rounded-lg shadow-sm"
      >
        <AttendanceHeader month={attendanceMonth} year={attendanceYear} />

        <main className="px-2 pb-4 sm:px-3 lg:px-4">
          <AttendanceTable attendance={attendance} />

          <AttendanceFooter attendance={attendance} summary={summary} />
        </main>
      </div>
    </div>
  );
};

const EmployeeAttendanceReport = () => {
  const { withoutTime } = useAuth();

  return withoutTime ? (
    <AttendanceReportWithoutTime />
  ) : (
    <AttedanceReportWithTimeMain />
  );
};

export default EmployeeAttendanceReport;
