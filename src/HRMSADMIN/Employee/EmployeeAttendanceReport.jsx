
import axios from "axios";
import { useEffect, useRef, useState } from "react";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import AttendanceHeader from "./AttendanceHeader";
import AttendanceTable from "./AttendanceTable";
import AttendanceFooter from "./AttendanceFooter";

const EmployeeAttendanceReport = () => {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const attendanceSheetRef = useRef(null);

  // =====================================================
  // FETCH ATTENDANCE DATA
  // =====================================================
  useEffect(() => {
    handleData();
  }, []);

  const handleData = async () => {
    try {
      const response = await axios.get(
        "http://103.217.247.236/HRMS_LIVE_APP/api/Common/monthly-all",
        {
          params: {
            companyId: 5,
            branchId: 1,
            month: 9,
            year: 2026,
          },
        }
      );

      console.log("FULL RESPONSE:", response.data);

      const employees =
        response.data?.data?.employees ?? [];

      const apiSummary =
        response.data?.data?.summary ?? null;

      console.log("EMPLOYEE RECORDS:", employees);
      console.log("TOTAL EMPLOYEES:", employees.length);
      console.log("SUMMARY:", apiSummary);

      setAttendance(employees);
      setSummary(apiSummary);
    } catch (error) {
      console.error(
        "Error fetching attendance data:",
        error
      );

      setAttendance([]);
      setSummary(null);
    }
  };

  // =====================================================
  // DOWNLOAD ATTENDANCE SHEET
  // =====================================================
  const handleDownload = async () => {
    const element = attendanceSheetRef.current;

    if (!element) {
      console.error(
        "Attendance sheet element not found."
      );
      return;
    }

    if (!attendance.length) {
      console.warn(
        "Attendance data is not available."
      );
      return;
    }

    try {
      setIsDownloading(true);

      // -------------------------------------------------
      // Wait for complete rendering
      // -------------------------------------------------
      await new Promise((resolve) =>
        setTimeout(resolve, 500)
      );

      // =================================================
      // ORIGINAL CSS SIZE
      // =================================================
      const contentWidth = element.scrollWidth;
      const contentHeight = element.scrollHeight;

      console.log(
        "Content size:",
        contentWidth,
        contentHeight
      );

      // =================================================
      // HIGH RESOLUTION CANVAS
      // =================================================
      const canvas = await html2canvas(element, {
        scale: 3,

        useCORS: true,

        allowTaint: false,

        backgroundColor: "#ffffff",

        logging: false,

        scrollX: 0,

        scrollY: 0,

        width: contentWidth,

        height: contentHeight,

        windowWidth: contentWidth,

        windowHeight: contentHeight,

        // =================================================
        // CLONE MODIFICATIONS
        // =================================================
        onclone: (clonedDocument) => {
          const clonedElement =
            clonedDocument.querySelector(
              "[data-attendance-sheet]"
            );

          if (!clonedElement) {
            return;
          }

          // =================================================
          // DO NOT CHANGE TABLE WIDTH
          // =================================================
          const scrollContainers =
            clonedElement.querySelectorAll(
              ".overflow-x-auto"
            );

          scrollContainers.forEach((container) => {
            container.style.overflow = "visible";
            container.style.overflowX = "visible";

            // Keep the original table width
            container.style.width = "auto";
            container.style.maxWidth = "none";
          });

          // =================================================
          // REMOVE STICKY FOR PDF
          // =================================================
          const stickyElements =
            clonedElement.querySelectorAll(
              ".sticky"
            );

          stickyElements.forEach((item) => {
            item.style.position = "static";
            item.style.right = "auto";
            item.style.left = "auto";
            item.style.zIndex = "auto";
          });

          // =================================================
          // FIX OKLCH
          // =================================================
          const allElements =
            clonedElement.querySelectorAll("*");

          allElements.forEach((item) => {
            const computedStyle =
              clonedDocument.defaultView.getComputedStyle(
                item
              );

            const properties = [
              "color",
              "backgroundColor",
              "borderColor",
              "borderTopColor",
              "borderRightColor",
              "borderBottomColor",
              "borderLeftColor",
            ];

            properties.forEach((property) => {
              const value =
                computedStyle[property];

              if (
                value &&
                value.includes("oklch")
              ) {
                if (property === "color") {
                  item.style.color =
                    "#000000";
                } else if (
                  property ===
                  "backgroundColor"
                ) {
                  item.style.backgroundColor =
                    "#ffffff";
                } else {
                  item.style[property] =
                    "#d0d7dc";
                }
              }
            });
          });

          // =================================================
          // WHITE BACKGROUND
          // =================================================
          clonedElement.style.backgroundColor =
            "#ffffff";
        },
      });

      console.log(
        "Canvas:",
        canvas.width,
        canvas.height
      );

      // =================================================
      // LOSSLESS PNG
      // =================================================
      const imageData =
        canvas.toDataURL("image/png");

      // =================================================
      // IMPORTANT:
      // PDF SIZE BASED ON ACTUAL CSS PIXEL SIZE
      //
      // 96 CSS pixels = 1 inch
      // 1 inch = 25.4 mm
      // =================================================
      const pixelsToMm = 25.4 / 96;

      const pdfWidth =
        contentWidth * pixelsToMm;

      const pdfHeight =
        contentHeight * pixelsToMm;

      console.log(
        "PDF size:",
        pdfWidth,
        pdfHeight
      );

      // =================================================
      // CREATE EXACT-SIZE SINGLE PAGE PDF
      // =================================================
      const pdf = new jsPDF({
        orientation:
          pdfWidth >= pdfHeight
            ? "landscape"
            : "portrait",

        unit: "mm",

        format: [
          pdfWidth,
          pdfHeight,
        ],

        compress: false,
      });

      // =================================================
      // ADD FULL HIGH-RES IMAGE
      // =================================================
      pdf.addImage(
        imageData,
        "PNG",
        0,
        0,
        pdfWidth,
        pdfHeight,
        undefined,
        "NONE"
      );

      // =================================================
      // DOWNLOAD
      // =================================================
      pdf.save(
        "Employee-Attendance-Sheet-September-2026.pdf"
      );

      console.log(
        "Attendance sheet downloaded successfully."
      );
    } catch (error) {
      console.error(
        "Error while downloading attendance sheet:",
        error
      );

      alert(
        "Unable to download attendance sheet. Please try again."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      <div className="flex justify-end px-4 py-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={
            isDownloading ||
            attendance.length === 0
          }
          className="
            rounded-md
            bg-[#063b67]
            px-4
            py-2
            text-sm
            font-semibold
            text-white
            transition
            hover:bg-[#052f52]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >
          {isDownloading
            ? "Downloading..."
            : "Download"}
        </button>
      </div>

      <div
        ref={attendanceSheetRef}
        data-attendance-sheet
        className="
          mx-auto
          w-full
          max-w-[1800px]
          bg-white
        "
      >
        <AttendanceHeader />
        <main className="px-2 pb-4 sm:px-3 lg:px-4">
          <AttendanceTable  attendance={attendance}/>
          <AttendanceFooter attendance={attendance}  summary={summary}  />
        </main>
      </div>
    </div>
  );
};

export default EmployeeAttendanceReport;