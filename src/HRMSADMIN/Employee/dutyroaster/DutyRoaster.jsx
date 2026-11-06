import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";

import RosterHeader from "./RosterHeader";
import RosterTable from "./RosterTable";
import RosterFooter from "./RosterFooter";
import { useAuth } from "../../../../hook/AuthContext";
import { getDutyRosterByFiltersApi } from "../../../../Api/hrms";
import { downloadDutyRosterExcel } from "./rosterExcel";

const DutyRoaster = () => {
  const {
    user,
    attendanceMonth,
    attendanceYear,
    selectedDepartment,
    fromDate: authFromDate,
    toDate: authToDate,
    download,
    setDownload,
    downloadExcel,
    setDownloadExcel,
    setIsDownloading: setIsDownloadingContext,
    hospitalName,
  } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const rosterRef = useRef(null);
  const companyId = user?.CompanyId || 6;
  const branchId = user?.BranchId || 2;

  const fromDate = authFromDate || "2026-11-01";
  const toDate = authToDate || "2026-11-05";

  // Derive active month and year from selected fromDate
  const fromDateObj = new Date(fromDate);
  const activeYear = !isNaN(fromDateObj.getTime())
    ? fromDateObj.getFullYear()
    : attendanceYear || 2026;
  const activeMonth = !isNaN(fromDateObj.getTime())
    ? fromDateObj.getMonth() + 1
    : attendanceMonth || 11;

  const roleName = user?.RoleName || user?.roleName;
  const isAdmin = roleName?.trim().toLowerCase() === 'admin';
  const departmentId =
    selectedDepartment?.DepartmentId ||
    (isAdmin ? (user?.DepartmentId || 12) : 12);

  console.log("all department ", selectedDepartment);

  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const monthName = MONTH_NAMES[(Number(activeMonth) || 11) - 1] || "November";
  const locationName = user?.BranchName || user?.LocationName || user?.Location || "Head Office";

  const updateDownloadingState = (val) => {
    setDownloading(val);
    if (typeof setIsDownloadingContext === 'function') {
      setIsDownloadingContext(val);
    }
  };

  const fetchDutyRoster = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getDutyRosterByFiltersApi({
        CompanyId: companyId,
        BranchIds: branchId,
        DepartmentIds: departmentId,
        FromDate: fromDate,
        ToDate: toDate,
      });

      console.log("FULL DUTY ROSTER RESPONSE:", response);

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
        setError(response?.message || "Failed to load duty roster.");
        setEmployees([]);
        return;
      }

      console.log("EMPLOYEE RECORDS:", employeeList);
      console.log("TOTAL EMPLOYEES:", employeeList.length);

      setEmployees(employeeList);
    } catch (err) {
      console.error(
        "Failed to fetch duty roster:",
        err?.response?.data || err?.message
      );
      setError(
        err?.response?.data?.message ||
          "Unable to load duty roster. Please try again."
      );
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [companyId, branchId, departmentId, fromDate, toDate]);

  useEffect(() => {
    fetchDutyRoster();
  }, [fetchDutyRoster]);

  // ================= LISTEN FOR TOPNAV DOWNLOAD TRIGGER =================
  useEffect(() => {
    if (download) {
      setDownload(false);
      if (employees.length > 0 && !downloading) {
        handleDownloadPDF();
      }
    }
  }, [download, employees.length, downloading]);

  // ================= LISTEN FOR TOPNAV EXCEL DOWNLOAD TRIGGER =================
  useEffect(() => {
    if (downloadExcel) {
      setDownloadExcel(false);
      if (employees.length > 0 && !downloading) {
        handleDownloadExcel();
      }
    }
  }, [downloadExcel, employees.length, downloading]);

  // ================= DOWNLOAD EXCEL =================
  const handleDownloadExcel = () => {
    if (loading || employees.length === 0) {
      alert("No duty roster records available to export.");
      return;
    }

    try {
      updateDownloadingState(true);
      downloadDutyRosterExcel({
        employees,
        month: activeMonth,
        year: activeYear,
        fromDate,
        toDate,
        departmentName:
          selectedDepartment?.DepartmentName ||
          employees[0]?.DepartmentName ||
          "LABORATORY",
        hospitalName: hospitalName || "Sudha Medical college And Hospital",
        locationName,
      });
    } catch (err) {
      console.error("Excel download failed:", err);
      alert("Unable to download Excel sheet. Please try again.");
    } finally {
      updateDownloadingState(false);
    }
  };

  // ================= DOWNLOAD PDF =================
  const handleDownloadPDF = async () => {
    if (!rosterRef.current || loading || employees.length === 0) {
      return;
    }

    try {
      updateDownloadingState(true);

      const element = rosterRef.current;

      // Wait for images to load before capturing.
      const images = Array.from(element.querySelectorAll("img"));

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
      Array.from(element.querySelectorAll("tr")).forEach((tr) => {
        const r = tr.getBoundingClientRect();
        const bottomRel = r.bottom - elementRect.top;
        if (bottomRel > 0) liveBreaks.push(bottomRel);
      });
      Array.from(element.querySelectorAll("header, [data-roster-footer] > *, footer")).forEach((el) => {
        const r = el.getBoundingClientRect();
        const bottomRel = r.bottom - elementRect.top;
        if (bottomRel > 0) liveBreaks.push(bottomRel);
      });

      let clonedBreaks = [];
      let clonedScrollHeight = 0;

      // Capture complete roster content.
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        width: contentWidth,
        height: contentHeight,

        windowWidth: Math.max(
          document.documentElement.clientWidth,
          contentWidth
        ),

        windowHeight: Math.max(
          document.documentElement.clientHeight,
          contentHeight
        ),

        onclone: (clonedDocument) => {
          const clonedElement = clonedDocument.querySelector(
            "[data-roster-capture]"
          );

          if (clonedElement) {
            clonedElement.style.width = `${contentWidth}px`;
            clonedElement.style.maxWidth = "none";
            clonedElement.style.height = "auto";
            clonedElement.style.overflow = "visible";

            const cRect = clonedElement.getBoundingClientRect();
            clonedScrollHeight = clonedElement.scrollHeight || cRect.height;

            // Collect exact row bottoms from the cloned document
            Array.from(clonedElement.querySelectorAll("tr")).forEach((tr) => {
              const r = tr.getBoundingClientRect();
              const bottomRel = r.bottom - cRect.top;
              if (bottomRel > 0) clonedBreaks.push(bottomRel);
            });

            // Collect header and footer section bottoms
            Array.from(
              clonedElement.querySelectorAll("header, [data-roster-footer] > *, footer")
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
        orientation: "landscape",
        unit: "mm",
        format: "a4",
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
        const imgData = canvas.toDataURL("image/jpeg", 0.98);
        pdf.addImage(
          imgData,
          "JPEG",
          marginX,
          marginTop,
          printableWidth,
          totalImgHeightMm,
          undefined,
          "FAST"
        );
      } else {
        // Multi-page auto pagination with ROW-AWARE slicing (never cut across a row!)
        const maxSliceHeightPx = Math.floor(printableHeight / mmPerPx);

        const referenceHeight =
          clonedScrollHeight || element.scrollHeight || contentHeight;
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
            pdf.addPage("a4", "landscape");
          }

          const pageCanvas = document.createElement("canvas");
          pageCanvas.width = canvas.width;
          pageCanvas.height = slice.height;

          const pageCtx = pageCanvas.getContext("2d");
          pageCtx.fillStyle = "#ffffff";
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
            pageCanvas.toDataURL("image/jpeg", 0.98),
            "JPEG",
            marginX,
            marginTop,
            printableWidth,
            currentSliceHeightMm,
            undefined,
            "FAST"
          );

          // Page numbering at bottom
          pdf.setFontSize(8);
          pdf.setTextColor(148, 163, 184); // slate-400
          pdf.text(
            `Page ${idx + 1} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 3,
            { align: "center" }
          );
        });
      }

      // Download PDF
      const fileName = `Employee_Duty_Roster_${monthName}_${activeYear}.pdf`;
      pdf.save(fileName);

    } catch (err) {
      console.error("PDF download failed:", err);

      alert("Unable to download PDF. Please try again.");

    } finally {
      updateDownloadingState(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* ================= TOP ACTION BAR ================= */}
        <div className="flex items-center justify-between px-2 py-3 sm:px-3 lg:px-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Duty Roster Overview</h2>
            <p className="text-xs text-slate-500">View, download, and manage employee duty schedules</p>
          </div>
          <Link
            to="/duty-roaster/create"
            className="addButton px-3.5 py-2 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Duty Roster</span>
          </Link>
        </div>

        {/* ================= ROSTER CONTENT ================= */}
        <div
          ref={rosterRef}
          data-roster-capture
          className="bg-white"
        >
          {/* ================= HEADER ================= */}
          <RosterHeader
            month={`${monthName} - ${activeYear}`}
            location={locationName}
            departmentName={
              selectedDepartment?.DepartmentName ||
              employees[0]?.DepartmentName ||
              "LABORATORY"
            }
          />

          {/* ================= MAIN CONTENT ================= */}
          <main className="px-2 pb-4 sm:px-3 lg:px-4">
            {loading ? (
              <div
                className="py-8 text-center text-sm text-slate-600"
                role="status"
              >
                Loading duty roster...
              </div>
            ) : error ? (
              <div
                role="alert"
                className="py-8 text-center text-sm text-red-600"
              >
                {error}
              </div>
            ) : employees.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No duty roster records found.
              </div>
            ) : (
              <RosterTable
                employees={employees}
                companyId={companyId}
                branchIds={branchId}
                departmentIds={departmentId}
                fromDate={fromDate}
                toDate={toDate}
                month={activeMonth}
                year={activeYear}
                onRosterUpdated={fetchDutyRoster}
              />
            )}

            {/* ================= FOOTER ================= */}
            <RosterFooter
              departmentId={departmentId}
              companyId={companyId}
              branchId={branchId}
              employees={employees}
            />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DutyRoaster;
