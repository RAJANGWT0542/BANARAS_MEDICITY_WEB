import { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import AttendanceHeader from './AttendanceHeader';
import AttendanceTable from './AttendanceTable';
import AttendanceFooter from './AttendanceFooter';
import { downloadAttendanceExcel } from './xlsx';
import { getMonthlyAttendanceReportApi } from '../../../../../Api/hrms';
import { useAuth } from '../../../../../hook/AuthContext';

const AttedanceReportWithTimeMain = () => {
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
  const [loading, setLoading] = useState(false);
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

  const handleExcelDownload = () => {
    if (!attendance.length) {
      alert('Attendance data is not available.');
      return;
    }
    try {
      updateDownloadingState(true);
      downloadAttendanceExcel({
        attendance: attendance,
        salaryByEmployeeId: salaryByEmployeeId,
        summary: summary,
        attendanceMonth: attendanceMonth,
        attendanceYear: attendanceYear,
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

    let printRoot = null;

    try {
      updateDownloadingState(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      const originalTable = element.querySelector('table');

      if (!originalTable) {
        console.error('Attendance table not found.');
        return;
      }
      const clonedElement = element.cloneNode(true);
      const targetPrintWidth = Math.max(3800, originalTable.scrollWidth || 3800);
      printRoot = document.createElement('div');
      printRoot.style.position = 'fixed';
      printRoot.style.left = '-100000px';
      printRoot.style.top = '0';
      printRoot.style.width = `${targetPrintWidth}px`;
      printRoot.style.background = '#ffffff';
      printRoot.style.zIndex = '-1';
      printRoot.style.overflow = 'visible';

      clonedElement.style.width = `${targetPrintWidth}px`;
      clonedElement.style.minWidth = `${targetPrintWidth}px`;
      clonedElement.style.maxWidth = 'none';
      clonedElement.style.height = 'auto';
      clonedElement.style.minHeight = '0';
      clonedElement.style.maxHeight = 'none';
      clonedElement.style.overflow = 'visible';
      clonedElement.style.background = '#ffffff';

      printRoot.appendChild(clonedElement);
      document.body.appendChild(printRoot);

      const scrollContainers = clonedElement.querySelectorAll('.overflow-x-auto, .overflow-auto');

      scrollContainers.forEach((container) => {
        container.style.overflow = 'visible';
        container.style.overflowX = 'visible';
        container.style.overflowY = 'visible';

        container.style.width = `${targetPrintWidth}px`;
        container.style.minWidth = `${targetPrintWidth}px`;
        container.style.maxWidth = 'none';

        container.style.height = 'auto';
        container.style.minHeight = '0';
        container.style.maxHeight = 'none';
      });

      const clonedTables = clonedElement.querySelectorAll('table');

      clonedTables.forEach((table) => {
        table.style.width = `${targetPrintWidth}px`;
        table.style.minWidth = `${targetPrintWidth}px`;
        table.style.maxWidth = 'none';
        table.style.height = 'auto';
      });

      const stickyElements = clonedElement.querySelectorAll(".sticky, [class*='sticky']");

      stickyElements.forEach((item) => {
        item.style.position = 'static';
        item.style.left = 'auto';
        item.style.right = 'auto';
        item.style.top = 'auto';
        item.style.bottom = 'auto';
        item.style.zIndex = 'auto';
      });

      const allElements = clonedElement.querySelectorAll('*');

      allElements.forEach((item) => {
        const computedStyle = window.getComputedStyle(item);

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
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const clonedTable = clonedElement.querySelector('table');
      if (!clonedTable) {
        throw new Error('Cloned attendance table not found.');
      }
      const tableRect = clonedTable.getBoundingClientRect();
      const headerCells = clonedTable.querySelectorAll('thead th');
      let designationRight = null;
      let presentLeft = null;

      headerCells.forEach((cell) => {
        const text = cell.textContent?.trim().replace(/\s+/g, ' ');

        const rect = cell.getBoundingClientRect();
        const relativeLeft = rect.left - tableRect.left;
        const relativeRight = rect.right - tableRect.left;
        if (text === 'Designation' && designationRight === null) {
          designationRight = relativeRight;
        }
        if (text === 'Present' && presentLeft === null) {
          presentLeft = relativeLeft;
        }
      });

      if (designationRight === null || designationRight <= 0) {
        designationRight = 330;
      }

      if (presentLeft === null || presentLeft <= designationRight) {
        presentLeft = 1200;
      }

      const totalTableWidth = Math.ceil(tableRect.width);
      designationRight = Math.min(designationRight, totalTableWidth);
      presentLeft = Math.max(designationRight, Math.min(presentLeft, totalTableWidth));
      const cloneRect = clonedElement.getBoundingClientRect();
      const captureWidth = Math.ceil(Math.max(cloneRect.width, tableRect.right - cloneRect.left));
      const captureHeight = Math.ceil(
        Math.max(clonedElement.scrollHeight, tableRect.bottom - cloneRect.top)
      );

      const scale = 2;
      const canvas = await html2canvas(clonedElement, {
        scale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,

        x: 0,
        y: 0,

        width: captureWidth,
        height: captureHeight,

        windowWidth: captureWidth + 100,
        windowHeight: captureHeight + 100,

        scrollX: 0,
        scrollY: 0,
      });

      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let bottom = canvas.height;
      const pixels = imageData.data;

      for (let y = canvas.height - 1; y >= 0; y--) {
        let hasContent = false;

        for (let x = 0; x < canvas.width; x += 4) {
          const index = (y * canvas.width + x) * 4;

          const r = pixels[index];
          const g = pixels[index + 1];
          const b = pixels[index + 2];
          const a = pixels[index + 3];

          if (a > 0 && (r < 245 || g < 245 || b < 245)) {
            hasContent = true;
            break;
          }
        }

        if (hasContent) {
          bottom = y + 10;
          break;
        }
      }

      const actualHeight = Math.min(bottom, canvas.height);
      const scaleX = canvas.width / captureWidth;
      const employeeWidth = Math.round(designationRight * scaleX);
      const summaryStart = Math.round(presentLeft * scaleX);
      const fullWidth = canvas.width;
      const summaryWidth = fullWidth - summaryStart;
      const page1Width = summaryStart;
      const page1Canvas = document.createElement('canvas');
      page1Canvas.width = page1Width;
      page1Canvas.height = actualHeight;
      const page1Context = page1Canvas.getContext('2d');
      page1Context.fillStyle = '#ffffff';
      page1Context.fillRect(0, 0, page1Canvas.width, page1Canvas.height);
      page1Context.drawImage(
        canvas,

        0,
        0,
        page1Width,
        actualHeight,

        0,
        0,
        page1Width,
        actualHeight
      );

      const page2Width = employeeWidth + summaryWidth;
      const page2Canvas = document.createElement('canvas');
      page2Canvas.width = page2Width;
      page2Canvas.height = actualHeight;
      const page2Context = page2Canvas.getContext('2d');
      page2Context.fillStyle = '#ffffff';
      page2Context.fillRect(0, 0, page2Canvas.width, page2Canvas.height);
      page2Context.drawImage(
        canvas,

        0,
        0,
        employeeWidth,
        actualHeight,

        0,
        0,
        employeeWidth,
        actualHeight
      );

      page2Context.drawImage(
        canvas,

        summaryStart,
        0,
        summaryWidth,
        actualHeight,

        employeeWidth,
        0,
        summaryWidth,
        actualHeight
      );

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const PAGE_WIDTH_MM = 297;
      const PAGE_HEIGHT_MM = 210;

      const addCanvasToPdf = (sourceCanvas, addNewPage = false) => {
        if (addNewPage) {
          pdf.addPage('a4', 'landscape');
        }

        const sourceWidth = sourceCanvas.width;
        const sourceHeight = sourceCanvas.height;
        const imageWidth = PAGE_WIDTH_MM;
        const imageHeight = (sourceHeight / sourceWidth) * imageWidth;

        if (imageHeight <= PAGE_HEIGHT_MM) {
          pdf.addImage(
            sourceCanvas.toDataURL('image/jpeg', 0.95),
            'JPEG',
            0,
            0,
            imageWidth,
            imageHeight,
            undefined,
            'FAST'
          );

          return;
        }

        const sourcePageHeight = Math.floor(sourceHeight * (PAGE_HEIGHT_MM / imageHeight));

        let currentY = 0;
        let firstPage = true;

        while (currentY < sourceHeight) {
          const remainingHeight = sourceHeight - currentY;
          const sliceHeight = Math.min(sourcePageHeight, remainingHeight);
          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = sourceWidth;
          pageCanvas.height = sliceHeight;
          const pageContext = pageCanvas.getContext('2d');
          pageContext.fillStyle = '#ffffff';
          pageContext.fillRect(0, 0, sourceWidth, sliceHeight);
          pageContext.drawImage(
            sourceCanvas,

            0,
            currentY,
            sourceWidth,
            sliceHeight,

            0,
            0,
            sourceWidth,
            sliceHeight
          );

          if (!firstPage) {
            pdf.addPage('a4', 'landscape');
          }

          const pageImageHeight = (sliceHeight / sourceWidth) * imageWidth;

          pdf.addImage(
            pageCanvas.toDataURL('image/jpeg', 0.95),
            'JPEG',
            0,
            0,
            imageWidth,
            Math.min(pageImageHeight, PAGE_HEIGHT_MM),
            undefined,
            'FAST'
          );

          currentY += sliceHeight;

          firstPage = false;
        }
      };

      addCanvasToPdf(page1Canvas, false);
      addCanvasToPdf(page2Canvas, true);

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
    } catch (error) {
      console.error('Error while downloading attendance sheet:', error);

      alert('Unable to download attendance sheet. Please try again.');
    } finally {
      if (printRoot) {
        printRoot.remove();
      }

      updateDownloadingState(false);
    }
  };

  useEffect(() => {
    if (!user?.CompanyId || !user?.BranchId) return;
    if (isAdmin && !user?.DepartmentId && !selectedDepartmentIds && !assignedDeptsLoaded) return;

    let isMounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        const payload = {
          companyId: user?.CompanyId,
          branchIds: String(user?.BranchId),
          month: attendanceMonth,
          year: attendanceYear,
          departmentIds: effectiveDepartmentIds,
        };

        console.log('ATTENDANCE API PAYLOAD with time:', payload);
        const response = await getMonthlyAttendanceReportApi(payload);
        if (isMounted) {
          const employees = response?.data?.employees ?? [];
          const apiSummary = response?.data?.summary ?? null;
          setAttendance(employees);
          setSummary(apiSummary);
          setSalaryByEmployeeId({});
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching attendance data:', error);
          setAttendance([]);
          setSummary(null);
          setSalaryByEmployeeId({});
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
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
        // eslint-disable-next-line react-hooks/set-state-in-effect
        handleDownload();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [download, attendance.length, isDownloading]);

  useEffect(() => {
    if (downloadExcel) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleExcelDownload();
      setDownloadExcel(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          {loading ? (
            <div className="flex h-72 w-full flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#063b67] border-t-transparent" />
              <p className="text-xs font-semibold text-slate-600">Loading attendance report...</p>
            </div>
          ) : (
            <>
              <AttendanceTable
                attendance={attendance}
                month={attendanceMonth}
                year={attendanceYear}
              />

              <AttendanceFooter attendance={attendance} summary={summary} />
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AttedanceReportWithTimeMain;
