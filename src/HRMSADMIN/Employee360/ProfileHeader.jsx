import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Syringe, User } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { getEmployeeDeatilsByEmployeeId } from '../../../Api/hrms';
import logo from '../../assets/logotrsp.png';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import Modal from '../../components/Modal';
import UpdateEmployee from '../Employee/UpdateEmployee';
import EmployeeAttendaceDetailsCalander from '../Dashboard/EmployeeAttendaceDetailsCalander';

/* ============================================================
   SMALL BUILDING BLOCKS
============================================================ */
const DetailItem = ({ icon, label, value, iconClass = 'text-[#042e41]' }) => (
  <div className="flex min-w-0 items-start gap-2">
    <span className={`mt-0.5 shrink-0 text-sm font-semibold ${iconClass}`}>{icon}</span>
    <div className="min-w-0">
      {label && <p className="text-[10px] leading-tight text-slate-500">{label}</p>}
      <p className="break-words text-xs font-medium leading-4 text-slate-800">{value || '—'}</p>
    </div>
  </div>
);

const getProfileImage = (image) => {
  if (!image) return '';
  if (image.startsWith('data:image')) return image;
  return `data:image/jpeg;base64,${image}`;
};

/* ============================================================
   VACCINATION BADGE
============================================================ */
const VaccinationBadge = ({ vaccine, index = 0 }) => {
  const name = vaccine?.VaccineName || vaccine?.vaccineName || 'Vaccine';
  const description = vaccine?.VaccineDescription || vaccine?.Description;
  const isActive = vaccine?.IsActive !== false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      className={`
        group inline-flex items-center gap-1.5
        rounded-full border px-2.5 py-1
        text-[11px] font-semibold
        transition-all duration-200
        ${
          isActive
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100 hover:shadow-sm'
            : 'border-slate-200 bg-slate-50 text-slate-500'
        }
      `}
      title={description || name}
    >
      <Syringe className={`h-3 w-3 shrink-0 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
      <span className="truncate max-w-[110px]">{name}</span>
    </motion.div>
  );
};

/* ============================================================
   VACCINATION LIST WITH OVERFLOW HANDLING
============================================================ */
const VaccinationList = ({ vaccinations = [] }) => {
  const [showAll, setShowAll] = useState(false);

  if (!vaccinations || vaccinations.length === 0) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-400">
        <Syringe className="h-3 w-3" />
        No vaccinations recorded
      </div>
    );
  }

  const VISIBLE_LIMIT = 3;
  const visibleItems = showAll ? vaccinations : vaccinations.slice(0, VISIBLE_LIMIT);
  const hiddenCount = vaccinations.length - VISIBLE_LIMIT;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visibleItems.map((v, i) => (
        <VaccinationBadge
          key={v?.EmployeeVaccinationId || v?.VaccineId || i}
          vaccine={v}
          index={i}
        />
      ))}

      {!showAll && hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#042e41]/30 hover:bg-[#042e41]/5 hover:text-[#042e41]"
        >
          +{hiddenCount} more
        </button>
      )}

      {showAll && vaccinations.length > VISIBLE_LIMIT && (
        <button
          type="button"
          onClick={() => setShowAll(false)}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-50"
        >
          Show less
        </button>
      )}
    </div>
  );
};

/* ============================================================
   MAIN COMPONENT
============================================================ */
const ProfileHeader = ({ employee = {}, onBack, onEdit, onDownload, onMore, employeeId }) => {
  const [profileEmployee, setProfileEmployee] = useState(employee);
  const [rawEmployee, setRawEmployee] = useState(null);
  const [vaccinations, setVaccinations] = useState([]);
  const [downloading, setDownloading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const idCardRef = useRef(null);

  const fetchEmployeeDetails = async () => {
    if (!employeeId) return;
    try {
      const response = await getEmployeeDeatilsByEmployeeId(employeeId);

      console.log('GetEmployeeDetails API Response:', response);

      const apiEmployee = response?.data?.employee;
      const apiVaccinations = response?.data?.vaccinations || [];

      if (!apiEmployee) {
        console.warn('Employee data not found in API response');
        return;
      }

      setRawEmployee(apiEmployee);
      setVaccinations(apiVaccinations);

      const mappedEmployee = {
        name: apiEmployee.EmployeeName,
        employeeId: apiEmployee.EmployeeCode,
        status: apiEmployee.EmploymentStatus,
        designation: apiEmployee.DesignationName,
        department: apiEmployee.DepartmentName,
        phone: apiEmployee.MobileNo,
        email: apiEmployee.Email || apiEmployee.LoginEmail || apiEmployee.PersonalEmail,
        joiningDate: formatDate(apiEmployee.JoiningDate),
        dateOfBirth: formatDate(apiEmployee.DOB),
        gender: apiEmployee.Gender,
        bloodGroup: apiEmployee.BloodGroup,
        employmentType: apiEmployee.EmployeeType,
        maritalStatus: apiEmployee.MaritalStatus,
        companyId: apiEmployee.CompanyId,
        companyName: apiEmployee.CompanyName,
        branchId: apiEmployee.BranchId,
        branchName: apiEmployee.BranchName,
        departmentId: apiEmployee.DepartmentId,
        designationId: apiEmployee.DesignationId,
        reportingTo: apiEmployee.ReportingManagerName?.trim() || '',
        profileImage: getProfileImage(apiEmployee.ProfileImage),
      };

      setProfileEmployee(mappedEmployee);
    } catch (error) {
      console.error('GetEmployeeDetails API Error:', error);
    }
  };

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  const fullName = profileEmployee.name || profileEmployee.employeeName || 'Employee Name';
  const isInactive = profileEmployee.status?.toLowerCase() === 'inactive';

  /* ---------- Download ID Card ---------- */
  const handleDownloadIDCard = async () => {
    try {
      setDownloading(true);

      if (!idCardRef.current) {
        console.error('ID Card element not found.');
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
      const element = idCardRef.current;

      const images = element.querySelectorAll('img');
      await Promise.all(
        Array.from(images).map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        })
      );

      const actualWidth = element.scrollWidth;
      const actualHeight = element.scrollHeight;

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        scrollX: 0,
        scrollY: 0,
        width: actualWidth,
        height: actualHeight,
        windowWidth: actualWidth,
        windowHeight: actualHeight,
        foreignObjectRendering: false,
      });

      const imgData = canvas.toDataURL('image/png', 1.0);

      const cardWidth = 85.6;
      const cardHeight = (canvas.height / canvas.width) * cardWidth;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [cardWidth, cardHeight],
        compress: true,
      });

      pdf.addImage(imgData, 'PNG', 0, 0, cardWidth, cardHeight, undefined, 'FAST');

      const safeName = String(fullName || 'Employee')
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[\\/:*?"<>|]/g, '');

      pdf.save(`${safeName}_ID_Card.pdf`);
    } catch (error) {
      console.error('Failed to generate ID Card PDF:', error);
      alert('Unable to generate ID Card. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  /* ============================================================
     RENDER
  ============================================================ */
  return (
    <section className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="relative min-h-[170px] p-3 sm:p-4">
        {/* ---------- Action buttons ---------- */}
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <button
            type="button"
            // onClick={() => console.log('attendance', profileEmployee)}
            onClick={() => {
              setVisible(true);
              setSelectedEmployee(rawEmployee);
            }}
            className="flex h-8 items-center gap-1.5 rounded-md addButton px-2"
          >
            <User size={14} /> Attendance
          </button>
          <button
            type="button"
            onClick={() => {
              setIsEditModalOpen(true);
              if (typeof onEdit === 'function') onEdit();
            }}
            className="flex h-8 items-center gap-1.5 addButton px-2"
          >
            ✎ Edit Profile
          </button>

          <button
            type="button"
            onClick={handleDownloadIDCard}
            disabled={downloading}
            className="flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {downloading ? (
              <>
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>Downloading...</span>
              </>
            ) : (
              <>⇩ Download Profile</>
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

        {/* ---------- Profile body ---------- */}
        <div className="grid grid-cols-1 gap-4 pt-10 sm:pt-12 lg:grid-cols-[125px_255px_minmax(0,1fr)] lg:gap-3 lg:pt-0">
          {/* Avatar */}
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

          {/* Name / Role / Contacts / Vaccinations */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <h2 className="text-xl font-bold leading-tight text-slate-800">{fullName}</h2>
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                  isInactive ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                <span className="mr-1">●</span>
                {profileEmployee.status || '—'}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-600">
              {profileEmployee.employeeId || '—'}
              <span className="mx-2">|</span>
              {profileEmployee.designation || '—'}
            </p>
            <p className="mt-0.5 text-sm text-slate-600">{profileEmployee.department || '—'}</p>

            <div className="mt-2 space-y-1">
              <DetailItem icon="☎" value={profileEmployee.phone} />
              <DetailItem icon="✉" value={profileEmployee.email} />
              <DetailItem icon="▦" value={profileEmployee.joiningDate} />
              <DetailItem icon="⌖" value={profileEmployee.branchName} />
            </div>

            {/* ---------- Vaccination Badges ---------- */}
            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Vaccinations
                </span>
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-100 px-1.5 text-[10px] font-bold text-emerald-700">
                  {vaccinations.length}
                </span>
              </div>

              <VaccinationList vaccinations={vaccinations} />
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 content-center gap-x-3 gap-y-4 border-t border-slate-200 pt-4 sm:grid-cols-3 lg:mt-12 lg:grid-cols-6 lg:gap-x-0 lg:gap-y-3 lg:border-l lg:border-t-0 lg:pt-0">
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem icon="▦" label="Date of Birth" value={profileEmployee.dateOfBirth} />
            </div>
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem icon="⚥" label="Gender" value={profileEmployee.gender} />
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
              <DetailItem icon="▣" label="Employment Type" value={profileEmployee.employmentType} />
            </div>
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem icon="♟" label="Marital Status" value={profileEmployee.maritalStatus} />
            </div>
            <div className="lg:px-2">
              <DetailItem icon="⌖" label="Branch" value={profileEmployee.branchName} />
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
         HIDDEN ID-CARD (used for PDF download)
         Header band uses Tailwind; rest kept inline for html2canvas.
      ============================================================ */}
      <div
        style={{
          position: 'absolute',
          left: '-100000px',
          top: '-100000px',
          width: '350px',
          backgroundColor: '#ffffff',
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        <div
          ref={idCardRef}
          style={{
            width: '350px',
            minHeight: '760px',
            height: 'auto',
            backgroundColor: '#ffffff',
            color: '#1e293b',
            fontFamily: 'Arial, Helvetica, sans-serif',
            border: '1px solid #d7e0e7',
            borderRadius: '18px',
            overflow: 'visible',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* ============ Header band (Tailwind) ============ */}
          <div
            className="
              min-h-[108px]
              bg-[#042e41]
              flex flex-col items-center justify-center
              py-[9px] px-[15px]
              box-border
              rounded-t-[18px]
            "
          >
            {/* White logo plate */}
            <div
              className="
                w-[270px] h-[78px]
                bg-white
                rounded-xl
                flex items-center justify-center
                overflow-hidden
                mb-[7px]
                shrink-0
              "
            >
              <img
                src={logo}
                alt="Gravity Web Technologies"
                crossOrigin="anonymous"
                className="w-[250px] h-auto max-h-[70px] object-contain block"
              />
            </div>

            {/* Company name */}
            <div
              className="
                text-white
                text-[14px]
                font-extrabold
                tracking-[0.4px]
                text-center
                leading-[18px]
                whitespace-nowrap
              "
            >
              Sudha Medical college And Hospital
            </div>

            {/* Subtitle */}
            <div
              className="
                text-[#b8d8e3]
                text-[8px]
                font-bold
                tracking-[1.7px]
                mt-[2px]
                leading-[11px]
              "
            >
              EMPLOYEE IDENTITY CARD
            </div>
          </div>

          {/* ============ Photo band (inline) ============ */}
          <div
            style={{
              minHeight: '174px',
              backgroundColor: '#f8fafc',
              borderBottom: '1px solid #dfe7ed',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              padding: '12px 15px',
            }}
          >
            <div
              style={{
                width: '82px',
                height: '82px',
                borderRadius: '50%',
                backgroundColor: '#e2e8f0',
                border: '4px solid #ffffff',
                boxShadow: '0 1px 5px rgba(0,0,0,0.15)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {profileEmployee.profileImage ? (
                <img
                  src={profileEmployee.profileImage}
                  alt={fullName}
                  crossOrigin="anonymous"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              ) : (
                <div style={{ fontSize: '30px', color: '#94a3b8' }}>👤</div>
              )}
            </div>

            <div
              style={{
                marginTop: '9px',
                color: '#0f172a',
                fontSize: '17px',
                fontWeight: '800',
                lineHeight: '22px',
                height: '22px',
                textAlign: 'center',
                width: '310px',
                overflow: 'visible',
                whiteSpace: 'nowrap',
                textOverflow: 'clip',
                flexShrink: 0,
              }}
            >
              {fullName}
            </div>

            <div
              style={{
                marginTop: '4px',
                color: '#042e41',
                fontSize: '10px',
                fontWeight: '700',
                lineHeight: '15px',
                minHeight: '15px',
                textAlign: 'center',
                width: '310px',
                overflow: 'visible',
                whiteSpace: 'nowrap',
                textOverflow: 'clip',
                flexShrink: 0,
              }}
            >
              {profileEmployee.designation || '—'}
            </div>

            <div
              style={{
                marginTop: '7px',
                backgroundColor: '#042e41',
                color: '#ffffff',
                fontSize: '9px',
                fontWeight: '700',
                padding: '5px 14px',
                borderRadius: '16px',
                lineHeight: '12px',
                minHeight: '22px',
                boxSizing: 'border-box',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              EMP ID: {profileEmployee.employeeId || '—'}
            </div>
          </div>

          {/* ============ Details list (inline) ============ */}
          <div
            style={{
              backgroundColor: '#ffffff',
              padding: '12px 20px 16px 20px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {[
              ['Department', profileEmployee.department],
              ['Status', `● ${profileEmployee.status || '—'}`, isInactive ? '#dc2626' : '#059669'],
              ['Mobile No.', profileEmployee.phone],
              ['Email', profileEmployee.email],
              ['Date of Birth', profileEmployee.dateOfBirth],
              ['Gender', profileEmployee.gender],
              ['Blood Group', profileEmployee.bloodGroup, '#dc2626'],
              ['Employment Type', profileEmployee.employmentType],
              ['Marital Status', profileEmployee.maritalStatus],
              ['Date of Joining', profileEmployee.joiningDate],
              ['Branch', profileEmployee.branchName],
            ].map(([label, value, color], i, arr) => (
              <div
                key={label}
                style={{
                  minHeight: '32px',
                  padding: '7px 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: i === arr.length - 1 ? 'none' : '1px solid #e8eef2',
                  boxSizing: 'border-box',
                  gap: '10px',
                }}
              >
                <span
                  style={{
                    color: '#64748b',
                    fontSize: '9px',
                    lineHeight: '12px',
                    flexShrink: 0,
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    color: color || '#1e293b',
                    fontSize: label === 'Email' ? '7.5px' : label === 'Branch' ? '8px' : '9px',
                    lineHeight: label === 'Email' ? '10px' : '13px',
                    fontWeight: '700',
                    maxWidth: '225px',
                    textAlign: 'right',
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    wordBreak: 'break-word',
                  }}
                >
                  {value || '—'}
                </span>
              </div>
            ))}

            {/* Vaccination block on the ID card */}
            {vaccinations.length > 0 && (
              <div style={{ marginTop: '10px' }}>
                <div
                  style={{
                    color: '#042e41',
                    fontSize: '9px',
                    fontWeight: '800',
                    letterSpacing: '0.6px',
                    textTransform: 'uppercase',
                    paddingBottom: '6px',
                    borderBottom: '1px solid #e8eef2',
                  }}
                >
                  Vaccinations ({vaccinations.length})
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '5px',
                    marginTop: '6px',
                  }}
                >
                  {vaccinations.map((v, i) => (
                    <span
                      key={v?.EmployeeVaccinationId || v?.VaccineId || i}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '999px',
                        backgroundColor: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        color: '#065f46',
                        fontSize: '8px',
                        fontWeight: '700',
                        lineHeight: '11px',
                      }}
                    >
                      💉 {v?.VaccineName || v?.vaccineName || 'Vaccine'}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ============ Footer band (inline) ============ */}
          <div
            style={{
              minHeight: '50px',
              backgroundColor: '#042e41',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              padding: '8px 10px',
              borderBottomLeftRadius: '18px',
              borderBottomRightRadius: '18px',
              marginTop: 'auto',
            }}
          >
            <div
              style={{
                fontSize: '9px',
                lineHeight: '12px',
                fontWeight: '700',
                letterSpacing: '0.4px',
                textAlign: 'center',
              }}
            >
              Sudha Medical college And Hospital
            </div>
            <div
              style={{
                marginTop: '3px',
                color: '#b9dce9',
                fontSize: '7px',
                lineHeight: '9px',
                fontWeight: '500',
                letterSpacing: '0.8px',
                textAlign: 'center',
              }}
            >
              OFFICIAL EMPLOYEE IDENTITY CARD
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Edit Employee Modal ---------- */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Employee Information"
        maxWidth="max-w-7xl"
      >
        <UpdateEmployee
          selectedEmployee={rawEmployee || { EmployeeId: employeeId, employeeId }}
          onClose={() => {
            setIsEditModalOpen(false);
            if (employeeId) fetchEmployeeDetails();
          }}
        />
      </Modal>
      {visible && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setVisible(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-[97vw] 2xl:max-w-[1750px] h-[94vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}

            {/* Body */}
            <div className="flex-1 overflow-y-auto ">
              <EmployeeAttendaceDetailsCalander
                data={selectedEmployee}
                // onMonthChange={(d) =>
                //   setModalMonthYear(
                //     d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                //   )
                // }
                onClose={() => setVisible(false)}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProfileHeader;
