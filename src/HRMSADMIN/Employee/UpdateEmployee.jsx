// src/pages/.../UpdateEmployee.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiCalendar,
  FiChevronRight,
  FiCheck,
  FiInfo,
  FiFileText,
  FiShield,
  FiCreditCard,
  FiBriefcase,
  FiSearch,
  FiX,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  getDepartments,
  getDesignations,
  getEmployeeDeatilsByEmployeeId,
  updateEmployeeByEmployeeId,
  getAllShifts,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

const UpdateEmployee = ({ selectedEmployee, onClose }) => {
  const navigate = useNavigate();
  const { employeeId: routeEmployeeId } = useParams();
  const { user,refreshApp } = useAuth();

  const employeeId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId || routeEmployeeId;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [responseData, setResponseData] = useState(null);
  const [isSameAsJoining, setIsSameAsJoining] = useState(false);

  // Full employee details fetched from API
  const [employeeDetails, setEmployeeDetails] = useState(null);

  // Data states
  const [departmentData, setDepartmentData] = useState([]);
  const [designationData, setDesignationData] = useState([]);
  const [shiftData, setShiftData] = useState([]);

  // Search states
  const [departmentSearch, setDepartmentSearch] = useState('');
  const [designationSearch, setDesignationSearch] = useState('');
  const [shiftSearch, setShiftSearch] = useState('');
  const [genderSearch, setGenderSearch] = useState('');

  // Modal states
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showDesignationModal, setShowDesignationModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);

  // Selected values
  const [selectedGender, setSelectedGender] = useState('Male');
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedDesignation, setSelectedDesignation] = useState(null);
  const [selectedShift, setSelectedShift] = useState(null);

  // Refs
  const departmentSearchRef = useRef(null);
  const designationSearchRef = useRef(null);
  const shiftSearchRef = useRef(null);
  const genderSearchRef = useRef(null);

  // Email error states
  const [emailError, setEmailError] = useState('');
  const [personalEmailError, setPersonalEmailError] = useState('');

  // Form state — matches Update payload exactly
  const [formData, setFormData] = useState({
    employeeId: employeeId || 0,
    departmentId: null,
    designationId: null,
    shiftId: 1,
    reportingManagerId: null,

    firstName: '',
    middleName: '',
    lastName: '',

    gender: 'Male',
    dob: '',
    maritalStatus: '',
    bloodGroup: '',

    email: '',
    personalEmail: '',

    mobileNo: '',
    alternateMobileNo: '',

    joiningDate: '',
    confirmationDate: '',

    employeeType: 'Prmanent',
    employmentStatus: 'Active',

    profilePhoto: null,
    signature: null,

    aadhaarNo: '',
    panNo: '',
    uanNo: '',
    pfNo: '',
    esicNo: '',

    isActive: true,
    modifiedBy: user?.UserId || 1,
    modifyAllowed: false,
  });

  const labels = ['Personal', 'Employment', 'Official IDs', 'Review'];
  const maritalStatusOptions = ['Single', 'Married', 'Divorced', 'Widowed'];
  const bloodGroupOptions = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genderOptions = ['Male', 'Female', 'Other'];
  const employeeTypeOptions = ['Prmanent', 'Probation', 'Contract', 'Trainee'];
  const employmentStatusOptions = ['Active', 'Inactive'];

  /* ---------------- HELPERS ---------------- */
  const toInputDate = (val) => {
    if (!val) return '';
    const d = new Date(val);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const splitName = (fullName) => {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return { firstName: '', middleName: '', lastName: '' };
    if (parts.length === 1) return { firstName: parts[0], middleName: '', lastName: '' };
    if (parts.length === 2)
      return { firstName: parts[0], middleName: '', lastName: parts[1] };
    return {
      firstName: parts[0],
      middleName: parts.slice(1, -1).join(' '),
      lastName: parts[parts.length - 1],
    };
  };

  const formatAadhaar = (text) => {
    const numbers = String(text || '').replace(/\D/g, '').slice(0, 12);
    return numbers.replace(/(\d{4})(?=\d)/g, '$1-');
  };

  const pick = (obj, ...keys) => {
    for (const k of keys) {
      if (obj?.[k] !== undefined && obj?.[k] !== null && obj?.[k] !== '') return obj[k];
    }
    return '';
  };

  /* ---------------- EMAIL HELPERS ---------------- */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const formatEmail = (value) =>
    String(value || '')
      .replace(/\s+/g, '')
      .toLowerCase();

  const isValidEmail = (value) => EMAIL_REGEX.test(String(value || '').trim());

  const handleEmailChange = (field, value) => {
    const formatted = formatEmail(value);
    handleInputChange(field, formatted);

    if (field === 'email') setEmailError('');
    if (field === 'personalEmail') setPersonalEmailError('');
  };

  const validateEmailOnBlur = (field) => {
    const val = formData[field];
    if (!val) {
      if (field === 'email') setEmailError('Email is required');
      if (field === 'personalEmail') setPersonalEmailError('');
      return;
    }
    if (!isValidEmail(val)) {
      if (field === 'email') setEmailError('Enter a valid email address');
      if (field === 'personalEmail')
        setPersonalEmailError('Enter a valid email address');
      return;
    }
    if (field === 'email') setEmailError('');
    if (field === 'personalEmail') setPersonalEmailError('');
  };

  /* ---------------- PREFILL ---------------- */
  const prefillFromEmployee = (emp) => {
    if (!emp) return;

    const nameParts = splitName(emp.EmployeeName || emp.Name || '');

    const firstName = emp.FirstName || nameParts.firstName;
    const middleName = emp.MiddleName || nameParts.middleName;
    const lastName = emp.LastName || nameParts.lastName;

    const aadhaar = pick(emp, 'AadhaarNo', 'aadhaarNo');
    const pan = pick(emp, 'PANNo', 'PanNo', 'panNo');
    const uan = pick(emp, 'UANNo', 'UanNo', 'uanNo');
    const pf = pick(emp, 'PFNo', 'PfNo', 'pfNo');
    const esic = pick(emp, 'ESICNo', 'EsicNo', 'esicNo');

    setFormData((prev) => ({
      ...prev,
      employeeId: emp.EmployeeId || employeeId || prev.employeeId,
      departmentId: emp.DepartmentId ?? prev.departmentId,
      designationId: emp.DesignationId ?? prev.designationId,
      shiftId: emp.ShiftId ?? prev.shiftId ?? 1,
      reportingManagerId: emp.ReportingManagerId ?? prev.reportingManagerId,

      firstName: firstName || prev.firstName,
      middleName: middleName || prev.middleName,
      lastName: lastName || prev.lastName,

      gender: emp.Gender || prev.gender,
      dob: toInputDate(emp.DOB || emp.Dob) || prev.dob,
      maritalStatus: emp.MaritalStatus || prev.maritalStatus,
      bloodGroup: emp.BloodGroup || prev.bloodGroup,

      email: formatEmail(
        emp.Email || emp.LoginEmail || emp.UserEmail || prev.email
      ),
      personalEmail: formatEmail(emp.PersonalEmail || prev.personalEmail),

      mobileNo: emp.MobileNo || prev.mobileNo,
      alternateMobileNo: emp.AlternateMobileNo || prev.alternateMobileNo,

      joiningDate: toInputDate(emp.JoiningDate) || prev.joiningDate,
      confirmationDate: toInputDate(emp.ConfirmationDate) || prev.confirmationDate,

      employeeType: emp.EmployeeType || prev.employeeType,
      employmentStatus: emp.EmploymentStatus || prev.employmentStatus,

      aadhaarNo: aadhaar || prev.aadhaarNo,
      panNo: pan || prev.panNo,
      uanNo: uan || prev.uanNo,
      pfNo: pf || prev.pfNo,
      esicNo: esic || prev.esicNo,

      isActive: emp.IsActive ?? prev.isActive,
      modifiedBy: user?.UserId || prev.modifiedBy || 1,
      modifyAllowed: emp.ModifyAllowed ?? prev.modifyAllowed,
    }));

    setSelectedGender(emp.Gender || 'Male');

    if (emp.ConfirmationDate && emp.JoiningDate) {
      setIsSameAsJoining(
        toInputDate(emp.ConfirmationDate) === toInputDate(emp.JoiningDate)
      );
    }
  };

  /* ---------------- PREFILL FROM PROP ---------------- */
  useEffect(() => {
    if (selectedEmployee) {
      prefillFromEmployee(selectedEmployee);
    }
  }, [selectedEmployee]);

  /* ---------------- FETCH FULL DETAILS ---------------- */
  useEffect(() => {
    const targetId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId || routeEmployeeId;
    if (targetId) {
      fetchEmployeeDetails(targetId);
    }
  }, [selectedEmployee?.EmployeeId, selectedEmployee?.employeeId, routeEmployeeId]);

  const fetchEmployeeDetails = async (id) => {
    setFetching(true);
    try {
      const response = await getEmployeeDeatilsByEmployeeId(id);
      const emp = response?.data?.employee || response?.data || null;

      if (emp) {
        setEmployeeDetails(emp);
        prefillFromEmployee(emp);
      }
    } catch (error) {
      console.error('Employee details fetch error:', error);
      toast.error('Failed to load employee details');
    } finally {
      setFetching(false);
    }
  };

  /* ---------------- DEPARTMENTS / DESIGNATIONS / SHIFTS ---------------- */
  const [shiftLoading, setShiftLoading] = useState(false);

  useEffect(() => {
    if (user?.CompanyId) fetchDepartmentData();
    fetchAllShifts();
  }, [user]);

  useEffect(() => {
    if (formData.departmentId) fetchDesignationsData(formData.departmentId);
  }, [formData.departmentId]);

  const fetchAllShifts = async () => {
    setShiftLoading(true);
    try {
      const response = await getAllShifts();
      let list = [];
      if (Array.isArray(response)) {
        list = response;
      } else if (response?.status === 1 || response?.status === '1') {
        list = response?.data || [];
      } else if (Array.isArray(response?.data)) {
        list = response.data;
      }
      setShiftData(list);
    } catch (error) {
      console.error('Error fetching shifts:', error);
    } finally {
      setShiftLoading(false);
    }
  };

  useEffect(() => {
    if (shiftData.length > 0 && formData.shiftId) {
      const found = shiftData.find(
        (s) => Number(s.ShiftId) === Number(formData.shiftId)
      );
      if (found) {
        setSelectedShift(found);
      }
    }
  }, [shiftData, formData.shiftId]);

  const fetchDepartmentData = async () => {
    try {
      const response = await getDepartments(user?.CompanyId, user?.BranchId);
      if (response?.status === 1 || response?.status === '1') {
        const list = response?.data || [];
        setDepartmentData(list);

        const deptId = employeeDetails?.DepartmentId ?? formData.departmentId;
        if (deptId) {
          const found = list.find((d) => d.DepartmentId === deptId);
          if (found) setSelectedDepartment(found);
        }
      }
    } catch (error) {
      console.error('Departments fetch error:', error);
    }
  };

  const fetchDesignationsData = async (departmentId) => {
    try {
      const response = await getDesignations(departmentId);
      if (response?.status === 1 || response?.status === '1') {
        const list = response?.data || [];
        setDesignationData(list);

        const desigId = employeeDetails?.DesignationId ?? formData.designationId;
        if (desigId) {
          const found = list.find((d) => d.DesignationId === desigId);
          if (found) setSelectedDesignation(found);
        }
      }
    } catch (error) {
      console.error('Designations fetch error:', error);
    }
  };

  /* ---------------- FILTERS ---------------- */
  const getFilteredDepartments = () => {
    if (!departmentSearch.trim()) return departmentData;
    return departmentData.filter(
      (d) =>
        d.DepartmentName?.toLowerCase().includes(departmentSearch.toLowerCase()) ||
        d.DepartmentCode?.toLowerCase().includes(departmentSearch.toLowerCase())
    );
  };

  const getFilteredDesignations = () => {
    if (!designationSearch.trim()) return designationData;
    return designationData.filter(
      (d) =>
        d.DesignationName?.toLowerCase().includes(designationSearch.toLowerCase()) ||
        d.DesignationCode?.toLowerCase().includes(designationSearch.toLowerCase())
    );
  };

  const getFilteredShifts = () => {
    if (!shiftSearch.trim()) return shiftData;
    return shiftData.filter(
      (s) =>
        s.ShiftName?.toLowerCase().includes(shiftSearch.toLowerCase()) ||
        s.ShiftCode?.toLowerCase().includes(shiftSearch.toLowerCase())
    );
  };

  const getFilteredGenders = () => {
    if (!genderSearch.trim()) return genderOptions;
    return genderOptions.filter((g) =>
      g.toLowerCase().includes(genderSearch.toLowerCase())
    );
  };

  /* ---------------- HANDLERS ---------------- */
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => currentStep < 3 && setCurrentStep(currentStep + 1);
  const prevStep = () => currentStep > 0 && setCurrentStep(currentStep - 1);

  const validateStep = () => {
    switch (currentStep) {
      case 0:
        if (
          !formData.firstName ||
          !formData.lastName ||
          !formData.email ||
          !formData.mobileNo ||
          !formData.gender ||
          !formData.dob
        ) {
          toast.warning('Please fill all required fields');
          return false;
        }
        if (!isValidEmail(formData.email)) {
          setEmailError('Enter a valid email address');
          toast.warning('Please enter a valid email address');
          return false;
        }
        if (formData.personalEmail && !isValidEmail(formData.personalEmail)) {
          setPersonalEmailError('Enter a valid email address');
          toast.warning('Please enter a valid personal email address');
          return false;
        }
        break;
      case 1:
        if (
          !formData.shiftId ||
          !formData.departmentId ||
          !formData.designationId ||
          !formData.joiningDate ||
          !formData.employeeType
        ) {
          toast.warning('Please fill all required fields');
          return false;
        }
        break;
      case 2:
        if (!formData.aadhaarNo || !formData.panNo) {
          toast.warning('Aadhaar and PAN are required');
          return false;
        }
        break;
      default:
        return true;
    }
    return true;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);

    try {
      const payload = {
        employeeId: Number(formData.employeeId),
        departmentId: formData.departmentId ? Number(formData.departmentId) : null,
        designationId: formData.designationId ? Number(formData.designationId) : null,
        shiftId: Number(formData.shiftId || selectedShift?.ShiftId) || 1,
        reportingManagerId: formData.reportingManagerId ?? null,
        firstName: formData.firstName,
        middleName: formData.middleName || null,
        lastName: formData.lastName,
        gender: formData.gender,
        dob: formData.dob || null,
        maritalStatus: formData.maritalStatus || null,
        bloodGroup: formData.bloodGroup || null,
        email: formatEmail(formData.email),
        personalEmail: formData.personalEmail
          ? formatEmail(formData.personalEmail)
          : null,
        mobileNo: formData.mobileNo,
        alternateMobileNo: formData.alternateMobileNo || null,
        joiningDate: formData.joiningDate || null,
        confirmationDate: formData.confirmationDate || null,
        employeeType: formData.employeeType,
        employmentStatus: formData.employmentStatus,
        profilePhoto: null,
        signature: null,
        aadhaarNo: formData.aadhaarNo?.replace(/-/g, '') || null,
        panNo: formData.panNo || null,
        uanNo: formData.uanNo || null,
        pfNo: formData.pfNo || null,
        esicNo: formData.esicNo || null,
        isActive: !!formData.isActive,
        modifiedBy: Number(formData.modifiedBy) || 1,
        modifyAllowed: !!formData.modifyAllowed,
      };

      console.log('Update payload:', payload);

      const response = await updateEmployeeByEmployeeId(payload);
      if (response?.status === 1 || response?.status === '1') {
        refreshApp()
        toast.success(response?.message || 'Employee updated successfully!');
        setResponseData(response?.data || null);
        setCurrentStep(4);
        onClose()
      } else {
        toast.error(response?.message || 'Failed to update employee');
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.Message || error?.message || 'Something went wrong'
      );
      console.error('Update error:', error);
    } finally {
      setLoading(false);
    }
  };

 

  /* ---------------- STEP 1 ---------------- */
  const renderStep1 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-800">Personal Information</h2>
        <p className="text-xs text-gray-500 mt-1">Update the employee's personal details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="First Name"
          required
          icon={<FiUser size={18} />}
          placeholder="Enter first name"
          value={formData.firstName}
          onChange={(e) => handleInputChange('firstName', e.target.value)}
        />
        <FormField
          label="Middle Name"
          icon={<FiUser size={18} />}
          placeholder="Enter middle name"
          value={formData.middleName}
          onChange={(e) => handleInputChange('middleName', e.target.value)}
        />
        <FormField
          label="Last Name"
          required
          icon={<FiUser size={18} />}
          placeholder="Enter last name"
          value={formData.lastName}
          onChange={(e) => handleInputChange('lastName', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FormField
            label="Email Address"
            required
            icon={<FiMail size={18} />}
            placeholder="Enter email address"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={formData.email}
            onChange={(e) => handleEmailChange('email', e.target.value)}
            onBlur={() => validateEmailOnBlur('email')}
            className={emailError ? 'border-red-400 focus:ring-red-400' : ''}
          />
          {emailError && (
            <p className="-mt-3 mb-3 text-xs text-red-500">{emailError}</p>
          )}
        </div>

        <div>
          <FormField
            label="Personal Email"
            icon={<FiMail size={18} />}
            placeholder="Enter personal email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={formData.personalEmail}
            onChange={(e) => handleEmailChange('personalEmail', e.target.value)}
            onBlur={() => validateEmailOnBlur('personalEmail')}
            className={
              personalEmailError ? 'border-red-400 focus:ring-red-400' : ''
            }
          />
          {personalEmailError && (
            <p className="-mt-3 mb-3 text-xs text-red-500">{personalEmailError}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Mobile Number"
          required
          icon={<FiPhone size={18} />}
          placeholder="Enter mobile number"
          type="tel"
          maxLength={10}
          value={formData.mobileNo}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/[^0-9]/g, '');
            if (cleaned.length <= 10) handleInputChange('mobileNo', cleaned);
          }}
        />
        <FormField
          label="Alternate Mobile"
          icon={<FiPhone size={18} />}
          placeholder="Enter alternate mobile"
          type="tel"
          maxLength={10}
          value={formData.alternateMobileNo}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/[^0-9]/g, '');
            if (cleaned.length <= 10) handleInputChange('alternateMobileNo', cleaned);
          }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Date of Birth"
          required
          icon={<FiCalendar size={18} />}
          placeholder="Select DOB"
          type="date"
          value={formData.dob}
          onChange={(e) => handleInputChange('dob', e.target.value)}
        />
        <SelectTrigger
          label="Gender"
          required
          value={selectedGender}
          placeholder="Select Gender"
          onClick={() => setShowGenderModal(true)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">
            Marital Status
          </label>
          <div className="flex flex-wrap gap-2">
            {maritalStatusOptions.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleInputChange('maritalStatus', status)}
                className={`px-4 py-2 rounded-lg border text-sm transition ${
                  formData.maritalStatus === status
                    ? 'bg-[#083a6d] border-[#083a6d] text-white'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Blood Group</label>
          <div className="flex flex-wrap gap-2">
            {bloodGroupOptions.map((blood) => (
              <button
                key={blood}
                type="button"
                onClick={() => handleInputChange('bloodGroup', blood)}
                className={`px-4 py-2 rounded-lg border text-sm transition ${
                  formData.bloodGroup === blood
                    ? 'bg-[#083a6d] border-[#083a6d] text-white'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {blood}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  /* ---------------- STEP 2 ---------------- */
  const renderStep2 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Employment Details</h2>
        <p className="text-sm text-gray-500 mt-1">Update employment information</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SelectTrigger
          label="Shift"
          required
          value={
            selectedShift
              ? `${selectedShift.ShiftName} (${selectedShift.StartTime} - ${selectedShift.EndTime})`
              : ''
          }
          placeholder="Select Shift"
          onClick={() => {
            if (shiftData.length === 0) fetchAllShifts();
            setShowShiftModal(true);
          }}
        />
        <SelectTrigger
          label="Department"
          required
          value={selectedDepartment?.DepartmentName}
          placeholder="Select Department"
          onClick={() => setShowDepartmentModal(true)}
        />
        <SelectTrigger
          label="Designation"
          required
          value={selectedDesignation?.DesignationName}
          placeholder="Select Designation"
          onClick={() => setShowDesignationModal(true)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Joining Date"
          required
          icon={<FiCalendar size={18} />}
          placeholder="Select joining date"
          type="date"
          value={formData.joiningDate}
          onChange={(e) => {
            handleInputChange('joiningDate', e.target.value);
            if (isSameAsJoining) handleInputChange('confirmationDate', e.target.value);
          }}
        />

        <div className="flex flex-col">
          <FormField
            label="Confirmation Date"
            icon={<FiCalendar size={18} />}
            placeholder="Select confirmation date"
            type="date"
            value={formData.confirmationDate}
            onChange={(e) => handleInputChange('confirmationDate', e.target.value)}
            disabled={isSameAsJoining}
          />
          <div className="flex items-center gap-2 mt-[-10px] mb-4">
            <input
              type="checkbox"
              id="sameAsJoining"
              checked={isSameAsJoining}
              onChange={(e) => {
                setIsSameAsJoining(e.target.checked);
                if (e.target.checked) {
                  handleInputChange('confirmationDate', formData.joiningDate);
                }
              }}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="sameAsJoining" className="text-sm text-gray-600 cursor-pointer">
              Same as Joining Date
            </label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">
            Employee Type <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.employeeType}
            onChange={(e) => handleInputChange('employeeType', e.target.value)}
            className="w-full h-12 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#083a6d] focus:border-transparent outline-none bg-white"
          >
            {employeeTypeOptions.map((t) => (
              <option key={t} value={t}>
                {t === 'Prmanent' ? 'Permanent' : t}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">
            Employment Status
          </label>
          <select
            value={formData.employmentStatus}
            onChange={(e) => handleInputChange('employmentStatus', e.target.value)}
            className="w-full h-12 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#083a6d] focus:border-transparent outline-none bg-white"
          >
            {employmentStatusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <input
          type="checkbox"
          id="isActive"
          checked={formData.isActive}
          onChange={(e) => handleInputChange('isActive', e.target.checked)}
          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
        />
        <label htmlFor="isActive" className="text-sm text-gray-700 cursor-pointer">
          Employee is active
        </label>
      </div>
    </div>
  );

  /* ---------------- STEP 3 ---------------- */
  const renderStep3 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Official IDs & Documents</h2>
        <p className="text-sm text-gray-500 mt-1">
          Update employee's official identification details
        </p>
      </div>

      <FormField
        label="Aadhaar Number"
        required
        icon={<FiCreditCard size={18} />}
        placeholder="Enter 12-digit Aadhaar number"
        maxLength={14}
        value={formData.aadhaarNo}
        onChange={(e) => handleInputChange('aadhaarNo', formatAadhaar(e.target.value))}
      />

      <FormField
        label="PAN Number"
        required
        icon={<FiFileText size={18} />}
        placeholder="Enter PAN number"
        maxLength={10}
        value={formData.panNo}
        onChange={(e) => handleInputChange('panNo', e.target.value.toUpperCase())}
      />

      <FormField
        label="UAN Number"
        icon={<FiShield size={18} />}
        placeholder="Enter UAN number"
        value={formData.uanNo}
        onChange={(e) => handleInputChange('uanNo', e.target.value)}
      />

      <FormField
        label="PF Number"
        icon={<FiBriefcase size={18} />}
        placeholder="Enter PF number"
        value={formData.pfNo}
        onChange={(e) => handleInputChange('pfNo', e.target.value)}
      />

      <FormField
        label="ESIC Number"
        icon={<FiShield size={18} />}
        placeholder="Enter ESIC number"
        value={formData.esicNo}
        onChange={(e) => handleInputChange('esicNo', e.target.value)}
      />

      <div className="bg-[#083a6d]/10 border border-[#083a6d]/30 rounded-lg p-4 mt-4">
        <div className="flex items-start gap-2">
          <FiInfo className="text-[#083a6d] mt-0.5" size={16} />
          <p className="text-sm text-[#083a6d]">
            Profile photo and signature can be updated separately.
          </p>
        </div>
      </div>
    </div>
  );

  /* ---------------- STEP 4 ---------------- */
  const renderStep4 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Review & Update</h2>
        <p className="text-sm text-gray-500 mt-1">Review all changes before saving</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">Personal Information</h3>
          <ReviewRow
            label="Name"
            value={`${formData.firstName} ${formData.middleName || ''} ${formData.lastName}`}
          />
          <ReviewRow label="Email" value={formData.email} />
          <ReviewRow label="Mobile" value={formData.mobileNo} />
          <ReviewRow label="Gender" value={formData.gender} />
          <ReviewRow label="DOB" value={formData.dob} />
          <ReviewRow label="Marital Status" value={formData.maritalStatus} />
          <ReviewRow label="Blood Group" value={formData.bloodGroup} />
        </div>

        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">Employment Details</h3>
          <ReviewRow
            label="Shift"
            value={
              selectedShift
                ? `${selectedShift.ShiftName} (${selectedShift.StartTime} - ${selectedShift.EndTime})`
                : 'N/A'
            }
          />
          <ReviewRow label="Department" value={selectedDepartment?.DepartmentName} />
          <ReviewRow label="Designation" value={selectedDesignation?.DesignationName} />
          <ReviewRow label="Joining Date" value={formData.joiningDate} />
          <ReviewRow label="Confirmation Date" value={formData.confirmationDate} />
          <ReviewRow label="Employee Type" value={formData.employeeType} />
          <ReviewRow label="Status" value={formData.employmentStatus} />
        </div>

        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">Official IDs</h3>
          <ReviewRow label="Aadhaar" value={formData.aadhaarNo} />
          <ReviewRow label="PAN" value={formData.panNo} />
          <ReviewRow label="UAN" value={formData.uanNo} />
          <ReviewRow label="PF" value={formData.pfNo} />
          <ReviewRow label="ESIC" value={formData.esicNo} />
        </div>
      </div>
    </div>
  );

  /* ---------------- STEP 5 ---------------- */
  const renderStep5 = () => (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
        <FiCheck className="text-green-600" size={48} />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 text-center">
        Employee Updated Successfully!
      </h2>
      <p className="text-sm text-gray-500 text-center mt-2">Changes have been saved.</p>
      {responseData?.employeeCode && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6 text-center">
          <p className="text-sm text-gray-500">Employee Code</p>
          <p className="text-xl font-bold text-gray-800 mt-1">
            {responseData.employeeCode}
          </p>
        </div>
      )}
    </div>
  );

  /* ---------------- RENDER ---------------- */
  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#083a6d]" />
      </div>
    );
  }

  return (
    <div >
      <div className="w-full">
        {currentStep < 5 && (
          <StepIndicator
            currentPosition={currentStep}
            labels={labels}
            onPress={(position) => setCurrentStep(position)}
          />
        )}

        <div className="">
          {currentStep === 0 && renderStep1()}
          {currentStep === 1 && renderStep2()}
          {currentStep === 2 && renderStep3()}
          {currentStep === 3 && renderStep4()}
          {currentStep === 4 && renderStep5()}
        </div>

        {currentStep < 4 && (
          <div className="flex justify-between gap-4 mt-6">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
              >
                Previous
              </button>
            )}
            <button
              type="button"
              onClick={currentStep === 3 ? handleSubmit : nextStep}
              disabled={loading}
              className={`px-6 py-3 rounded-lg text-white font-medium transition bg-[#083a6d] hover:bg-[#083a6d]/90 ${
                loading ? 'cursor-not-allowed opacity-70' : ''
              } ${currentStep === 0 ? 'ml-auto' : ''}`}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Updating...
                </span>
              ) : currentStep === 3 ? (
                'Update Employee'
              ) : (
                'Continue'
              )}
            </button>
          </div>
        )}

      </div>

      {/* Modals */}
      <SearchableSelect
        isOpen={showGenderModal}
        onClose={() => setShowGenderModal(false)}
        title="Select Gender"
        searchValue={genderSearch}
        onSearchChange={setGenderSearch}
        items={getFilteredGenders()}
        onSelect={(gender) => {
          setSelectedGender(gender);
          handleInputChange('gender', gender);
          setShowGenderModal(false);
          setGenderSearch('');
        }}
        searchRef={genderSearchRef}
        displayKey=""
      />

      <SearchableSelect
        isOpen={showShiftModal}
        onClose={() => setShowShiftModal(false)}
        title="Select Shift"
        searchValue={shiftSearch}
        onSearchChange={setShiftSearch}
        items={getFilteredShifts()}
        loading={shiftLoading}
        onSelect={(shift) => {
          setSelectedShift(shift);
          handleInputChange('shiftId', shift.ShiftId);
          setShowShiftModal(false);
          setShiftSearch('');
        }}
        searchRef={shiftSearchRef}
        getDisplayLabel={(shift) =>
          shift?.ShiftName
            ? `${shift.ShiftName} (${shift.StartTime || ''} - ${shift.EndTime || ''})`
            : ''
        }
      />

      <SearchableSelect
        isOpen={showDepartmentModal}
        onClose={() => setShowDepartmentModal(false)}
        title="Select Department"
        searchValue={departmentSearch}
        onSearchChange={setDepartmentSearch}
        items={getFilteredDepartments()}
        onSelect={(dept) => {
          setSelectedDepartment(dept);
          handleInputChange('departmentId', dept.DepartmentId);
          handleInputChange('designationId', null);
          setSelectedDesignation(null);
          setShowDepartmentModal(false);
          setDepartmentSearch('');
        }}
        searchRef={departmentSearchRef}
        displayKey="DepartmentName"
      />

      <SearchableSelect
        isOpen={showDesignationModal}
        onClose={() => setShowDesignationModal(false)}
        title="Select Designation"
        searchValue={designationSearch}
        onSearchChange={setDesignationSearch}
        items={getFilteredDesignations()}
        onSelect={(designation) => {
          setSelectedDesignation(designation);
          handleInputChange('designationId', designation.DesignationId);
          setShowDesignationModal(false);
          setDesignationSearch('');
        }}
        searchRef={designationSearchRef}
        displayKey="DesignationName"
      />
    </div>
  );
};

export default UpdateEmployee;

/* ---------------- SHARED COMPONENTS ---------------- */
const SearchableSelect = ({
  isOpen,
  onClose,
  title,
  searchValue,
  onSearchChange,
  items,
  onSelect,
  searchRef,
  displayKey,
  getDisplayLabel,
  loading: itemsLoading,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <FiX size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <FiSearch
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              ref={searchRef}
              type="text"
              placeholder={`Search ${title.toLowerCase()}...`}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#083a6d] focus:border-transparent outline-none transition"
              autoFocus
            />
            {searchValue && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <FiX size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 scrollbar-hide ">
          {itemsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#083a6d]" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No items found</p>
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((item, i) => (
                <button
                  key={
                    item?.ShiftId ||
                    item?.DepartmentId ||
                    item?.DesignationId ||
                    item?.RoleId ||
                    (typeof item === 'string' ? item : i)
                  }
                  onClick={() => onSelect(item)}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#4189d181] rounded-lg transition flex items-center gap-3 group"
                >
                  <span className="text-sm text-gray-700 group-hover:text-[#083a6d]">
                    {typeof item === 'string'
                      ? item
                      : getDisplayLabel
                      ? getDisplayLabel(item)
                      : displayKey
                      ? item[displayKey]
                      : item?.ShiftName || item?.DepartmentName || item?.DesignationName || item?.Name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SelectTrigger = ({ label, required, value, placeholder, onClick }) => (
  <div className="mb-4">
    <label className="text-sm font-medium text-gray-700 mb-1.5 block">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <button
      type="button"
      onClick={onClick}
      className="w-full h-12 px-4 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-[#083a6d] transition"
    >
      <span className={value ? 'text-gray-800 truncate' : 'text-gray-400'}>
        {value || placeholder}
      </span>
      <FiChevronRight className="text-gray-400 flex-shrink-0" />
    </button>
  </div>
);

const FormField = ({
  label,
  required = false,
  icon,
  rightIcon,
  onRightIconClick,
  className = '',
  ...props
}) => (
  <div className="mb-4">
    <div className="flex items-center mb-1.5">
      {icon && <span className="mr-2 text-gray-500">{icon}</span>}
      <label className="text-sm font-medium text-gray-700 capitalize">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
    </div>
    <div className="flex">
      <input
        className={`flex-1 h-12 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#083a6d] focus:border-transparent outline-none transition ${
          rightIcon ? 'rounded-r-none' : ''
        } ${className}`}
        {...props}
      />
      {rightIcon && (
        <button
          type="button"
          onClick={onRightIconClick}
          className="h-12 px-4 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center"
        >
          {rightIcon}
        </button>
      )}
    </div>
  </div>
);

const StepIndicator = ({ currentPosition, labels, onPress }) => (
  <div className="flex items-center justify-between mb-2 px-4">
    {labels.map((label, index) => (
      <React.Fragment key={index}>
        <button
          type="button"
          onClick={() => onPress(index)}
          className="flex flex-col items-center gap-1"
        >
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
              index <= currentPosition ? 'bg-[#083a6d] text-white' : 'bg-gray-200 text-gray-500'
            }`}
          >
            {index < currentPosition ? <FiCheck size={18} /> : index + 1}
          </div>
          <span
            className={`text-xs font-medium ${
              index <= currentPosition ? 'text-[#083a6d]' : 'text-gray-400'
            }`}
          >
            {label}
          </span>
        </button>
        {index < labels.length - 1 && (
          <div
            className={`flex-1 h-0.5 mx-2 transition-all ${
              index < currentPosition ? 'bg-[#083a6d]' : 'bg-gray-200'
            }`}
          />
        )}
      </React.Fragment>
    ))}
  </div>
);

const ReviewRow = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-gray-100">
    <span className="text-sm text-gray-500">{label}</span>
    <span className="text-sm font-medium text-gray-800">{value || 'N/A'}</span>
  </div>
);