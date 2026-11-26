// src/pages/.../EmployeeDetails.jsx
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiCalendar,
  FiMapPin,
  FiCreditCard,
  FiFileText,
  FiBriefcase,
  FiUsers,
  FiPhoneCall,
  FiBookOpen,
  FiCheckCircle,
  FiXCircle,
  FiLoader,
} from 'react-icons/fi';
import { FaBuilding, FaIdBadge, FaUniversity } from 'react-icons/fa';
import { getEmployeeDeatilsByEmployeeId } from '../../../Api/hrms';

function EmployeeDetails({ EmployeeId }) {
  const [employeeDetails, setEmployeeDetails] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    if (EmployeeId) {
      fetchEmployeeDetails(EmployeeId);
    }
  }, [EmployeeId]);

  const fetchEmployeeDetails = async (id) => {
    setFetching(true);
    try {
      const response = await getEmployeeDeatilsByEmployeeId(id);
      console.log('employee details:', response);

      if (response?.status === 1 && response?.data) {
        setEmployeeDetails(response.data);
      } else {
        toast.error(response?.message || 'Failed to load employee details');
      }
    } catch (error) {
      console.error('Employee details fetch error:', error);
      toast.error(
        error?.response?.data?.Message ||
          error?.message ||
          'Failed to load employee details'
      );
    } finally {
      setFetching(false);
    }
  };

  /* ---------------- HELPERS ---------------- */
  const formatDate = (val) => {
    if (!val) return '—';
    const d = new Date(val);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const val = (v) => (v === null || v === undefined || v === '' ? '—' : v);

  /* ---------------- LOADING / EMPTY ---------------- */
  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <FiLoader className="animate-spin text-[#083a6d]" size={36} />
          <p className="text-sm text-gray-500">Loading employee details...</p>
        </div>
      </div>
    );
  }

  if (!employeeDetails) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-sm text-gray-500">No employee details available.</p>
      </div>
    );
  }

  const emp = employeeDetails.employee || {};
  const addresses = employeeDetails.addresses || [];
  const bankDetails = employeeDetails.bankDetails || [];
  const documents = employeeDetails.documents || [];
  const education = employeeDetails.education || [];
  const experiences = employeeDetails.experiences || [];
  const familyMembers = employeeDetails.familyMembers || [];
  const emergencyContacts = employeeDetails.emergencyContacts || [];

  /* ---------------- TABS CONFIG ---------------- */
  const tabs = [
    { key: 'personal', label: 'Personal', icon: FiUser },
    { key: 'employment', label: 'Employment', icon: FiBriefcase },
    { key: 'addresses', label: 'Addresses', icon: FiMapPin, count: addresses.length },
    { key: 'bank', label: 'Bank', icon: FaUniversity, count: bankDetails.length },
    { key: 'documents', label: 'Documents', icon: FiFileText, count: documents.length },
    { key: 'education', label: 'Education', icon: FiBookOpen, count: education.length },
    { key: 'experience', label: 'Experience', icon: FiBriefcase, count: experiences.length },
    { key: 'family', label: 'Family', icon: FiUsers, count: familyMembers.length },
    { key: 'emergency', label: 'Emergency', icon: FiPhoneCall, count: emergencyContacts.length },
  ];

  /* ---------------- ROW COMPONENT ---------------- */
  const InfoRow = ({ icon, label, value }) => (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-2 text-sm text-gray-500 min-w-[160px]">
        {icon && <span className="text-[#083a6d]">{icon}</span>}
        <span>{label}</span>
      </div>
      <span className="text-sm font-medium text-gray-800 text-right break-words">
        {value || '—'}
      </span>
    </div>
  );

  const Section = ({ title, children }) => (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      {title && (
        <h3 className="text-sm font-bold text-[#083a6d] uppercase tracking-wide mb-3">
          {title}
        </h3>
      )}
      <div>{children}</div>
    </div>
  );

  const EmptyCard = ({ label }) => (
    <div className="text-center py-10 text-gray-400 text-sm">
      No {label} records found.
    </div>
  );

  /* ---------------- PERSONAL TAB ---------------- */
  const renderPersonal = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Profile summary card */}
      <div className="lg:col-span-1">
        <div
          className="bg-gradient-to-br from-[#083a6d] to-[#0a4d8f] rounded-xl p-5 h-full"
          style={{ color: '#ffffff' }}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center ring-4 ring-white/20 overflow-hidden">
              {emp.ProfilePhoto || emp.ProfileImage ? (
                <img
                  src={`data:image/jpeg;base64,${emp.ProfilePhoto || emp.ProfileImage}`}
                  alt={emp.EmployeeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold">
                  {emp.EmployeeName?.charAt(0)?.toUpperCase() || 'E'}
                </span>
              )}
            </div>

            <h2 className="text-lg font-bold mt-3" style={{ color: '#ffffff' }}>
              {val(emp.EmployeeName)}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: '#ffffff' }}>
              {val(emp.DesignationName)}
            </p>

            <span
              className={`mt-3 px-3 py-1 rounded-full text-xs font-semibold ${
                emp.IsActive
                  ? 'bg-green-400/20 text-green-100'
                  : 'bg-red-400/20 text-red-100'
              }`}
              style={{ color: emp.IsActive ? '#bbf7d0' : '#fecaca' }}
            >
              {emp.EmploymentStatus || (emp.IsActive ? 'Active' : 'Inactive')}
            </span>

            <div className="w-full mt-5 pt-4 border-t border-white/20 space-y-2 text-left">
              <div className="flex items-center gap-2 text-xs">
                <FaIdBadge />
                <span style={{ color: '#ffffff' }}>Code:</span>
                <span className="font-medium ml-auto" style={{ color: '#ffffff' }}>
                  {val(emp.EmployeeCode)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <FiMail />
                <span style={{ color: '#ffffff' }}>Email:</span>
                <span className="font-medium ml-auto truncate" style={{ color: '#ffffff' }}>
                  {val(emp.Email)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <FiPhone />
                <span style={{ color: '#ffffff' }}>Mobile:</span>
                <span className="font-medium ml-auto" style={{ color: '#ffffff' }}>
                  {val(emp.MobileNo)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="lg:col-span-2 space-y-4">
        <Section title="Personal Information">
          <InfoRow icon={<FiUser size={14} />} label="First Name" value={emp.FirstName} />
          <InfoRow icon={<FiUser size={14} />} label="Middle Name" value={emp.MiddleName} />
          <InfoRow icon={<FiUser size={14} />} label="Last Name" value={emp.LastName} />
          <InfoRow icon={<FiUser size={14} />} label="Gender" value={emp.Gender} />
          <InfoRow
            icon={<FiCalendar size={14} />}
            label="Date of Birth"
            value={formatDate(emp.DOB)}
          />
          <InfoRow label="Marital Status" value={emp.MaritalStatus} />
          <InfoRow label="Blood Group" value={emp.BloodGroup} />
        </Section>

        <Section title="Contact Information">
          <InfoRow icon={<FiMail size={14} />} label="Email" value={emp.Email} />
          <InfoRow
            icon={<FiMail size={14} />}
            label="Personal Email"
            value={emp.PersonalEmail}
          />
          <InfoRow
            icon={<FiMail size={14} />}
            label="Login Email"
            value={emp.LoginEmail}
          />
          <InfoRow
            icon={<FiPhone size={14} />}
            label="Mobile Number"
            value={emp.MobileNo}
          />
          <InfoRow
            icon={<FiPhone size={14} />}
            label="Alternate Mobile"
            value={emp.AlternateMobileNo}
          />
        </Section>

        <Section title="Official IDs">
          <InfoRow
            icon={<FiCreditCard size={14} />}
            label="Aadhaar"
            value={emp.AadhaarNo}
          />
          <InfoRow
            icon={<FiCreditCard size={14} />}
            label="PAN"
            value={emp.PANNo}
          />
          <InfoRow label="UAN" value={emp.UANNo} />
          <InfoRow label="PF" value={emp.PFNo} />
          <InfoRow label="ESIC" value={emp.ESICNo} />
        </Section>
      </div>
    </div>
  );

  /* ---------------- EMPLOYMENT TAB ---------------- */
  const renderEmployment = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Section title="Company & Branch">
        <InfoRow
          icon={<FaBuilding size={14} />}
          label="Company"
          value={emp.CompanyName}
        />
        <InfoRow
          icon={<FaBuilding size={14} />}
          label="Branch"
          value={emp.BranchName}
        />
        <InfoRow
          icon={<FiBriefcase size={14} />}
          label="Department"
          value={emp.DepartmentName}
        />
        <InfoRow
          icon={<FaIdBadge size={14} />}
          label="Designation"
          value={emp.DesignationName}
        />
        <InfoRow label="Shift" value={emp.ShiftName} />
        <InfoRow
          label="Reporting Manager"
          value={emp.ReportingManagerName?.trim()}
        />
      </Section>

      <Section title="Employment Details">
        <InfoRow
          icon={<FiCalendar size={14} />}
          label="Joining Date"
          value={formatDate(emp.JoiningDate)}
        />
        <InfoRow
          icon={<FiCalendar size={14} />}
          label="Confirmation Date"
          value={formatDate(emp.ConfirmationDate)}
        />
        <InfoRow label="Employee Type" value={emp.EmployeeType} />
        <InfoRow label="Employment Status" value={emp.EmploymentStatus} />
        <InfoRow
          label="Is Active"
          value={
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                emp.IsActive
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {emp.IsActive ? (
                <FiCheckCircle size={12} />
              ) : (
                <FiXCircle size={12} />
              )}
              {emp.IsActive ? 'Active' : 'Inactive'}
            </span>
          }
        />
      </Section>

      <Section title="Account / System Info">
        <InfoRow label="Employee ID" value={emp.EmployeeId} />
        <InfoRow label="User ID" value={emp.UserId} />
        <InfoRow label="Username" value={emp.UserName} />
        <InfoRow label="Created By" value={emp.CreatedBy} />
        <InfoRow
          label="Created Date"
          value={formatDate(emp.CreatedDate)}
        />
        <InfoRow
          label="Last Modified"
          value={formatDate(emp.ModifiedDate)}
        />
      </Section>
    </div>
  );

  /* ---------------- ADDRESSES TAB ---------------- */
  const renderAddresses = () => {
    if (addresses.length === 0) return <EmptyCard label="address" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.AddressId}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#083a6d]">
                {addr.AddressType || 'Address'}
              </h4>
              {addr.IsActive && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                  Active
                </span>
              )}
            </div>

            <InfoRow label="Address Line 1" value={addr.AddressLine1} />
            <InfoRow label="Address Line 2" value={addr.AddressLine2} />
            <InfoRow label="City" value={addr.City} />
            <InfoRow label="State" value={addr.State} />
            <InfoRow label="Country" value={addr.Country} />
            <InfoRow label="Pin Code" value={addr.PinCode} />
            <InfoRow label="Post Office" value={addr.PostOfficeName} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- BANK TAB ---------------- */
  const renderBank = () => {
    if (bankDetails.length === 0) return <EmptyCard label="bank" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bankDetails.map((bank) => (
          <div
            key={bank.BankDetailId}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#083a6d] flex items-center gap-2">
                <FaUniversity size={14} />
                Bank Account
              </h4>
              <div className="flex gap-2">
                {bank.IsSalaryAccount && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                    Salary
                  </span>
                )}
                {bank.IsActive && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                    Active
                  </span>
                )}
              </div>
            </div>

            <InfoRow label="Account Holder" value={bank.AccountHolderName} />
            <InfoRow label="Account Number" value={bank.AccountNumber} />
            <InfoRow label="Bank Name" value={bank.BankName} />
            <InfoRow label="Branch" value={bank.BranchName} />
            <InfoRow label="IFSC Code" value={bank.IFSCCode} />
            <InfoRow label="Account Type" value={bank.AccountType} />
            <InfoRow label="UPI ID" value={bank.UPIId} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- DOCUMENTS TAB ---------------- */
  const renderDocuments = () => {
    if (documents.length === 0) return <EmptyCard label="document" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map((doc) => (
          <div
            key={doc.DocumentId}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#083a6d] flex items-center gap-2">
                <FiFileText size={14} />
                {doc.DocumentType || 'Document'}
              </h4>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  doc.IsVerified
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {doc.IsVerified ? 'Verified' : 'Pending'}
              </span>
            </div>

            <InfoRow label="Document Number" value={doc.DocumentNumber} />
            <InfoRow label="File Name" value={doc.FileName} />
            <InfoRow
              label="Expiry Date"
              value={formatDate(doc.ExpiryDate)}
            />
            <InfoRow label="Remarks" value={doc.Remarks} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- EDUCATION TAB ---------------- */
  const renderEducation = () => {
    if (education.length === 0) return <EmptyCard label="education" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {education.map((edu, i) => (
          <div
            key={edu.EducationId || i}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <h4 className="text-sm font-bold text-[#083a6d] mb-3">
              {val(edu.Degree || edu.Qualification)}
            </h4>
            <InfoRow label="Institution" value={edu.InstitutionName} />
            <InfoRow label="Field of Study" value={edu.FieldOfStudy} />
            <InfoRow label="Start Date" value={formatDate(edu.StartDate)} />
            <InfoRow label="End Date" value={formatDate(edu.EndDate)} />
            <InfoRow label="Grade / CGPA" value={edu.Grade || edu.CGPA} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- EXPERIENCE TAB ---------------- */
  const renderExperience = () => {
    if (experiences.length === 0) return <EmptyCard label="experience" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {experiences.map((exp, i) => (
          <div
            key={exp.ExperienceId || i}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <h4 className="text-sm font-bold text-[#083a6d] mb-3">
              {val(exp.JobTitle || exp.Designation)}
            </h4>
            <InfoRow label="Company" value={exp.CompanyName} />
            <InfoRow label="Location" value={exp.Location} />
            <InfoRow label="From" value={formatDate(exp.FromDate)} />
            <InfoRow label="To" value={formatDate(exp.ToDate)} />
            <InfoRow label="Description" value={exp.Description} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- FAMILY TAB ---------------- */
  const renderFamily = () => {
    if (familyMembers.length === 0) return <EmptyCard label="family" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {familyMembers.map((m, i) => (
          <div
            key={m.FamilyMemberId || i}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <h4 className="text-sm font-bold text-[#083a6d] mb-3">
              {val(m.Name || m.MemberName)}
            </h4>
            <InfoRow label="Relation" value={m.Relation} />
            <InfoRow label="Date of Birth" value={formatDate(m.DOB)} />
            <InfoRow label="Gender" value={m.Gender} />
            <InfoRow label="Occupation" value={m.Occupation} />
            <InfoRow label="Contact" value={m.ContactNo} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- EMERGENCY TAB ---------------- */
  const renderEmergency = () => {
    if (emergencyContacts.length === 0) return <EmptyCard label="emergency contact" />;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {emergencyContacts.map((c, i) => (
          <div
            key={c.EmergencyContactId || i}
            className="bg-white rounded-xl border border-gray-200 p-5"
          >
            <h4 className="text-sm font-bold text-[#083a6d] mb-3">
              {val(c.Name || c.ContactName)}
            </h4>
            <InfoRow label="Relation" value={c.Relation} />
            <InfoRow label="Primary Phone" value={c.PrimaryPhone || c.MobileNo} />
            <InfoRow label="Alternate Phone" value={c.AlternatePhone} />
            <InfoRow label="Email" value={c.Email} />
            <InfoRow label="Address" value={c.Address} />
          </div>
        ))}
      </div>
    );
  };

  /* ---------------- CONTENT SWITCHER ---------------- */
  const renderContent = () => {
    switch (activeTab) {
      case 'personal':
        return renderPersonal();
      case 'employment':
        return renderEmployment();
      case 'addresses':
        return renderAddresses();
      case 'bank':
        return renderBank();
      case 'documents':
        return renderDocuments();
      case 'education':
        return renderEducation();
      case 'experience':
        return renderExperience();
      case 'family':
        return renderFamily();
      case 'emergency':
        return renderEmergency();
      default:
        return null;
    }
  };

  /* ---------------- MAIN RENDER ---------------- */
  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-800">
          Employee Details
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {val(emp.EmployeeName)} • {val(emp.EmployeeCode)}
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 p-1.5 mb-4 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-[#083a6d] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div>{renderContent()}</div>
    </div>
  );
}

export default EmployeeDetails;