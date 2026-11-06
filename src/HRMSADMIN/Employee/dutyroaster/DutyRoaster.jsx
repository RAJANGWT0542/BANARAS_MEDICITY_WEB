import { useEffect, useRef, useState, useCallback } from "react";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";

import RosterHeader from "./RosterHeader";
import RosterTable from "./RosterTable";
import RosterFooter from "./RosterFooter";
import { useAuth } from "../../../../hook/AuthContext";
import { getDutyRosterByFiltersApi } from "../../../../Api/hrms";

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
    setIsDownloading: setIsDownloadingContext,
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
          }
        },
      });

      const imageData = canvas.toDataURL("image/png");

      // Create a single landscape A4 PDF page.
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Calculate scale to fit the complete roster on ONE page.
      const scale = Math.min(
        pageWidth / canvas.width,
        pageHeight / canvas.height
      );

      const imageWidth = canvas.width * scale;
      const imageHeight = canvas.height * scale;

      // Center the roster horizontally and vertically.
      const x = (pageWidth - imageWidth) / 2;
      const y = (pageHeight - imageHeight) / 2;

      pdf.addImage(
        imageData,
        "PNG",
        x,
        y,
        imageWidth,
        imageHeight,
        undefined,
        "FAST"
      );

      // Download single-page PDF.
      const fileName = `Employee_Duty_Roster_${monthName}_${year}.pdf`;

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

        {/* ================= DOWNLOAD BUTTON ================= */}
        <div className="flex justify-end px-2 pt-3 sm:px-3 lg:px-4">
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={
              loading ||
              employees.length === 0 ||
              downloading
            }
            className=""
          >
            
          </button>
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
