import { useEffect, useRef, useState } from "react";
import { formatDate } from "../../utils/dateUtils";
import { getEmployeeDeatilsByEmployeeId } from "../../../Api/hrms";
import logo from "../../assets/logotrsp.png";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const DetailItem = ({
  icon,
  label,
  value,
  iconClass = "text-[#042e41]",
}) => (
  <div className="flex min-w-0 items-start gap-2">
    <span className={`mt-0.5 shrink-0 text-sm font-semibold ${iconClass}`}>
      {icon}
    </span>

    <div className="min-w-0">
      {label && (
        <p className="text-[10px] leading-tight text-slate-500">
          {label}
        </p>
      )}

      <p className="break-words text-xs font-medium leading-4 text-slate-800">
        {value || "—"}
      </p>
    </div>
  </div>
);

const getProfileImage = (image) => {
  if (!image) {
    return "";
  }

  if (image.startsWith("data:image")) {
    return image;
  }
  return `data:image/jpeg;base64,${image}`;
};

const ProfileHeader = ({
  employee = {},
  onEdit,
  onDownload,
  onMore,
  employeeId,
}) => {
  const [profileEmployee, setProfileEmployee] = useState(employee);
  const [downloading, setDownloading] = useState(false);
  const idCardRef = useRef(null);

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      try {
        const response = await getEmployeeDeatilsByEmployeeId(employeeId);
        console.log("GetEmployeeDetails API Response:", response);
        const apiEmployee = response?.data?.employee;

        if (!apiEmployee) {
          console.warn("Employee data not found in API response");
          return;
        }

        const mappedEmployee = {
          // Basic Information
          name: apiEmployee.EmployeeName,
          employeeId: apiEmployee.EmployeeCode,
          status: apiEmployee.EmploymentStatus,
          designation: apiEmployee.DesignationName,
          department: apiEmployee.DepartmentName,

          // Contact
          phone: apiEmployee.MobileNo,
          email:
            apiEmployee.Email ||
            apiEmployee.LoginEmail ||
            apiEmployee.PersonalEmail,

          // Dates
          joiningDate: formatDate(apiEmployee.JoiningDate),
          dateOfBirth: formatDate(apiEmployee.DOB),

          // Personal Information
          gender: apiEmployee.Gender,
          bloodGroup: apiEmployee.BloodGroup,
          employmentType: apiEmployee.EmployeeType,
          maritalStatus: apiEmployee.MaritalStatus,

          // Company Information
          companyId: apiEmployee.CompanyId,
          companyName: apiEmployee.CompanyName,
          branchId: apiEmployee.BranchId,
          branchName: apiEmployee.BranchName,
          departmentId: apiEmployee.DepartmentId,
          designationId: apiEmployee.DesignationId,

          // Reporting Manager
          reportingTo: apiEmployee.ReportingManagerName?.trim() || "",

          // Profile Image
          profileImage: getProfileImage(apiEmployee.ProfileImage),
        };

        setProfileEmployee(mappedEmployee);
      } catch (error) {
        console.error("GetEmployeeDetails API Error:", error);
      }
    };

    if (employeeId) {
      fetchEmployeeDetails();
    }
  }, [employeeId]);

  const fullName =
    profileEmployee.name ||
    profileEmployee.employeeName ||
    "Employee Name";

  const isInactive =
    profileEmployee.status?.toLowerCase() === "inactive";

  const handleDownloadIDCard = async () => {
    if (typeof onDownload === "function") {
      onDownload();
    }

    if (!idCardRef.current) return;
    try {
      setDownloading(true);
      const element = idCardRef.current;

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png", 1.0);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [85.6, 130],
      });

      pdf.addImage(imgData, "PNG", 0, 0, 85.6, 130);
      const safeName = (fullName || "Employee").trim().replace(/\s+/g, "_");
      pdf.save(`${safeName}_ID_Card.pdf`);
    } catch (err) {
      console.error("Failed to generate ID Card PDF:", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="relative min-h-[170px] p-3 sm:p-4">
        {/* Hidden Printable ID Card Element */}
        <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
          <div
            ref={idCardRef}
            style={{ width: "350px", height: "530px" }}
            className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden font-sans text-slate-800 flex flex-col justify-between"
          >
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#042e41] to-[#0A5878] text-white p-4 text-center relative shrink-0">
              <div className="flex items-center justify-center gap-2 mb-1">
                <img src={logo} alt="Company Logo" className="h-9 object-contain brightness-200" />
              </div>
              <h2 className="text-xs font-extrabold tracking-wider uppercase text-sky-100">
                {profileEmployee.companyName || "GRAVITY WEB TECHNOLOGIES"}
              </h2>
              <p className="text-[9px] font-medium text-sky-200 tracking-wide mt-0.5">
                EMPLOYEE IDENTITY CARD
              </p>
            </div>

            {/* Photo & Employee Main Info */}
            <div className="flex flex-col items-center pt-4 pb-3 px-4 bg-slate-50 border-b border-slate-100 shrink-0">
              <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-slate-200 flex items-center justify-center">
                {profileEmployee.profileImage ? (
                  <img
                    src={profileEmployee.profileImage}
                    alt={fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-3xl text-slate-400">👤</div>
                )}
              </div>

              <h3 className="mt-2.5 text-base font-extrabold text-slate-900 text-center leading-tight">
                {fullName}
              </h3>
              <p className="text-xs font-bold text-[#042e41] text-center mt-0.5">
                {profileEmployee.designation || "—"}
              </p>

              <span className="mt-2 px-3 py-0.5 bg-[#042e41] text-white text-[10px] font-mono font-bold rounded-full shadow-sm">
                EMP ID: {profileEmployee.employeeId || "—"}
              </span>
            </div>

            {/* Details Grid */}
            <div className="p-4 space-y-1.5 text-[11px] bg-white flex-1 flex flex-col justify-center">
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-500 font-medium">Department</span>
                <span className="font-semibold text-slate-800">{profileEmployee.department || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-500 font-medium">Date of Joining</span>
                <span className="font-semibold text-slate-800">{profileEmployee.joiningDate || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-500 font-medium">Mobile No</span>
                <span className="font-semibold text-slate-800">{profileEmployee.phone || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-500 font-medium">Date of Birth</span>
                <span className="font-semibold text-slate-800">{profileEmployee.dateOfBirth || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-500 font-medium">Blood Group</span>
                <span className="font-bold text-rose-600">{profileEmployee.bloodGroup || "—"}</span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-slate-500 font-medium">Branch</span>
                <span className="font-semibold text-slate-800">{profileEmployee.branchName || "—"}</span>
              </div>
            </div>

            {/* Footer Bar */}
            <div className="bg-[#042e41] text-sky-200 p-2.5 text-center text-[9px] flex items-center justify-between border-t border-slate-200 shrink-0">
              <span className="font-semibold">Authorized Signatory</span>
              <span className="font-medium text-white">Official Identity Card</span>
            </div>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-8 items-center gap-1.5 rounded-md bg-[#042e41] px-3 text-[11px] font-semibold text-white transition hover:bg-[#063c53]"
          >
            ✎ Edit Profile
          </button>

          <button
            type="button"
            onClick={handleDownloadIDCard}
            disabled={downloading}
            className="flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {downloading ? (
              <>
                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Downloading…</span>
              </>
            ) : (
              <span>⇩ Download Profile</span>
            )}
          </button>

          <button
            type="button"
            onClick={onMore}
            aria-label="More profile options"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-base text-slate-700 transition hover:bg-slate-50"
          >
            ⋮
          </button>
        </div>

        {/* Profile Card View */}
        <div className="grid grid-cols-1 gap-4 pt-10 sm:pt-12 lg:grid-cols-[125px_255px_minmax(0,1fr)] lg:gap-3 lg:pt-0">
          <div className="flex justify-center lg:justify-start">
            {profileEmployee.profileImage ? (
              <img
                src={profileEmployee.profileImage}
                alt={fullName}
                className="h-28 w-28 rounded-full border-4 border-slate-100 bg-slate-100 object-cover sm:h-32 sm:w-32"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-slate-100 bg-slate-100 text-4xl text-slate-500 sm:h-32 sm:w-32">
                👤
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <h2 className="text-xl font-bold leading-tight text-slate-800">
                {fullName}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                  isInactive
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <span className="mr-1">●</span>
                {profileEmployee.status || "—"}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-600">
              {profileEmployee.employeeId || "—"}
              <span className="mx-2">|</span>
              {profileEmployee.designation || "—"}
            </p>

            <p className="mt-0.5 text-sm text-slate-600">
              {profileEmployee.department || "—"}
            </p>

            <div className="mt-2 space-y-1">
              <DetailItem icon="☎" value={profileEmployee.phone} />
              <DetailItem icon="✉" value={profileEmployee.email} />
              <DetailItem icon="▦" value={profileEmployee.joiningDate} />

              {profileEmployee.reportingTo && (
                <DetailItem
                  icon="♟"
                  value={`Reporting to: ${profileEmployee.reportingTo}`}
                />
              )}

              <DetailItem icon="⌖" value={profileEmployee.branchName} />
            </div>
          </div>

          <div className="grid grid-cols-2 content-center gap-x-3 gap-y-4 border-t border-slate-200 pt-4 sm:grid-cols-3 lg:mt-12 lg:grid-cols-6 lg:gap-x-0 lg:gap-y-3 lg:border-l lg:border-t-0 lg:pt-0">
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="▦"
                label="Date of Birth"
                value={profileEmployee.dateOfBirth}
              />
            </div>
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="⚥"
                label="Gender"
                value={profileEmployee.gender}
              />
            </div>

            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="●"
                iconClass="text-red-600"
                label="Blood Group"
                value={profileEmployee.bloodGroup}
              />
            </div>
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="▣"
                label="Employment Type"
                value={profileEmployee.employmentType}
              />
            </div>
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="♟"
                label="Marital Status"
                value={profileEmployee.maritalStatus}
              />
            </div>

            <div className="lg:px-2">
              <DetailItem
                icon="⌖"
                label="Branch"
                value={profileEmployee.branchName}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfileHeader;