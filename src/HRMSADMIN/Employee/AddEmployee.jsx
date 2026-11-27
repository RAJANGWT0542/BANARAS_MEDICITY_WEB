import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiCalendar,
  FiLock,
  FiChevronLeft,
  FiChevronRight,
  FiCheck,
  FiInfo,
  FiEye,
  FiEyeOff,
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
  addemployeeApi,
  getAllBranchbyconpanyId,
  getAllCompanyApi,
  getAllRoles,
  getAllShifts,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

const AddEmployee = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const navigate = useNavigate();
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const [roleData, setRoleData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [responseData, setResponseData] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSameAsJoining, setIsSameAsJoining] = useState(true);

  // Data states
  const [companyData, setCompanyData] = useState([]);
  const [branchData, setBranchData] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [designationData, setDesignationData] = useState([]);

  // Search states for dropdowns
  const [companySearch, setCompanySearch] = useState('');
  const [branchSearch, setBranchSearch] = useState('');
  const [departmentSearch, setDepartmentSearch] = useState('');
  const [designationSearch, setDesignationSearch] = useState('');
  const [genderSearch, setGenderSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');
  const [shiftSearch, setShiftSearch] = useState('');

  // Modal states
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showDesignationModal, setShowDesignationModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);

  // Selected values
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedGender, setSelectedGender] = useState('Male');
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedDesignation, setSelectedDesignation] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedShift, setSelectedShift] = useState(null);

  const [shiftData, setShiftData] = useState([]);

  // Refs for search inputs
  const companySearchRef = useRef(null);
  const branchSearchRef = useRef(null);
  const departmentSearchRef = useRef(null);
  const designationSearchRef = useRef(null);
  const genderSearchRef = useRef(null);
  const roleSearchRef = useRef(null);
  const shiftSearchRef = useRef(null);

  const [formData, setFormData] = useState({
    userName: '',
    passwordHash: '',
    roleId: '',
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
    companyId: companyId || '',
    branchId: null,
    departmentId: null,
    designationId: null,
    shiftId: 1,
    reportingManagerId: '',
    joiningDate: '',
    confirmationDate: '',
    employeeType: 'Prmanent',
    employmentStatus: 'Active',
    aadhaarNo: '',
    panNo: '',
    uanNo: '',
    pfNo: '',
    esicNo: '',
    profilePhoto: null,
    signature: null,
    createdBy: user?.UserId,
  });

  const labels = ['Personal', 'Employment', 'Official IDs', 'Review'];
  const maritalStatusOptions = ['Single', 'Married', 'Divorced', 'Widowed'];
  const bloodGroupOptions = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genderOptions = ['Male', 'Female', 'Other'];

  // Initial load
  useEffect(() => {
    fetchAllShift();
    fetchAllCompanies();
    fetcAllRoles();
  }, [user]);

  // Fetch designations when department changes
  useEffect(() => {
    if (selectedDepartment?.DepartmentId) {
      fetchDesignationsData(selectedDepartment.DepartmentId);
    } else {
      setDesignationData([]);
      setSelectedDesignation(null);
    }
  }, [selectedDepartment]);

  const fetchAllShift = async () => {
    try {
      const response = await getAllShifts();
      console.log('shifts', response);
      if (Array.isArray(response)) {
        setShiftData(response);
      } else if (response?.status === 1 || response?.status === '1') {
        setShiftData(response?.data || []);
      }
    } catch (error) {
      console.error('Error fetching shifts:', error);
      toast.error(error?.response?.data?.Message || 'Failed to fetch shifts');
    }
  };

  const fetchAllCompanies = async () => {
    try {
      const response = await getAllCompanyApi();
      if (response?.status === 1 || response?.status === '1') {
        const compList = response?.data || [];
        setCompanyData(compList);

        if (compList.length > 0 && !selectedCompany) {
          const userComp =
            compList.find((c) => Number(c.CompanyId) === Number(user?.CompanyId)) || compList[0];
          setSelectedCompany(userComp);
          handleInputChange('companyId', userComp.CompanyId);
          fetchBranchData(userComp.CompanyId);
        }
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchBranchData = async (targetCompanyId) => {
    const cId = targetCompanyId || selectedCompany?.CompanyId || formData.companyId || companyId;
    if (!cId) return;
    const payload = {
      companyId: cId,
    };
    try {
      const response = await getAllBranchbyconpanyId(payload);
      if (response?.status === 1 || response?.status === '1') {
        const branches = response?.data || [];
        setBranchData(branches);
        if (branches.length > 0 && !selectedBranch) {
          const userBranch =
            branches.find((b) => Number(b.BranchId) === Number(user?.BranchId)) || branches[0];
          setSelectedBranch(userBranch);
          handleInputChange('branchId', userBranch.BranchId);
          fetchDepartmentData(cId, userBranch.BranchId);
        }
      } else {
        setBranchData([]);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      toast.error(error?.response?.data?.Message || 'Failed to fetch branches');
      setBranchData([]);
    }
  };

  const fetcAllRoles = async () => {
    try {
      const response = await getAllRoles();
      console.log('roles', response);
      if (Array.isArray(response)) {
        setRoleData(response);
      } else if (response?.status === 1 || response?.status === '1') {
        setRoleData(response?.data || []);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      toast.error(error?.response?.data?.Message || 'Failed to fetch roles');
    }
  };

  const fetchDepartmentData = async (targetCompanyId, targetBranchId) => {
    const cId = targetCompanyId || selectedCompany?.CompanyId || formData.companyId || companyId;
    const bId = targetBranchId || selectedBranch?.BranchId || formData.branchId || branchId;
    if (!cId || !bId) return;
    try {
      const response = await getDepartments(cId, bId);
      if (response?.status === 1 || response?.status === '1') {
        setDepartmentData(response?.data || []);
      } else {
        setDepartmentData([]);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
      toast.error(error?.response?.data?.Message || 'Failed to fetch departments');
      setDepartmentData([]);
    }
  };

  const fetchDesignationsData = async (departmentId) => {
    try {
      const response = await getDesignations(departmentId);
      if (response?.status === 1 || response?.status === '1') {
        setDesignationData(response?.data || []);
      }
    } catch (error) {
      console.error('Error fetching designations:', error);
      toast.error(error?.response?.data?.Message || 'Failed to fetch designations');
    }
  };

  // Filter functions
  const getFilteredCompanies = () => {
    if (!companySearch.trim()) return companyData;
    return companyData.filter(
      (comp) =>
        comp.CompanyName?.toLowerCase().includes(companySearch.toLowerCase()) ||
        comp.CompanyCode?.toLowerCase().includes(companySearch.toLowerCase())
    );
  };

  const getFilteredBranches = () => {
    if (!branchSearch.trim()) return branchData;
    return branchData.filter(
      (branch) =>
        branch.BranchName?.toLowerCase().includes(branchSearch.toLowerCase()) ||
        branch.BranchCode?.toLowerCase().includes(branchSearch.toLowerCase())
    );
  };

  const getFilteredDepartments = () => {
    if (!departmentSearch.trim()) return departmentData;
    return departmentData.filter(
      (dept) =>
        dept.DepartmentName?.toLowerCase().includes(departmentSearch.toLowerCase()) ||
        dept.DepartmentCode?.toLowerCase().includes(departmentSearch.toLowerCase())
    );
  };

  const getFilteredDesignations = () => {
    if (!designationSearch.trim()) return designationData;
    return designationData.filter(
      (des) =>
        des.DesignationName?.toLowerCase().includes(designationSearch.toLowerCase()) ||
        des.DesignationCode?.toLowerCase().includes(designationSearch.toLowerCase())
    );
  };

  const getFilteredGenders = () => {
    if (!genderSearch.trim()) return genderOptions;
    return genderOptions.filter((gender) =>
      gender.toLowerCase().includes(genderSearch.toLowerCase())
    );
  };

  const getFilteredRoles = () => {
    if (!roleSearch.trim()) return roleData;
    return roleData.filter((role) =>
      role.RoleName?.toLowerCase().includes(roleSearch.toLowerCase())
    );
  };

  const getFilteredShifts = () => {
    if (!shiftSearch.trim()) return shiftData;
    return shiftData.filter(
      (shift) =>
        shift.ShiftName?.toLowerCase().includes(shiftSearch.toLowerCase()) ||
        shift.ShiftCode?.toLowerCase().includes(shiftSearch.toLowerCase())
    );
  };

  useEffect(() => {
    if (selectedCompany?.CompanyId || selectedCompany?.companyId) {
      const cId = selectedCompany.CompanyId || selectedCompany.companyId;
      setFormData((prev) => ({
        ...prev,
        companyId: cId,
      }));
    }
  }, [selectedCompany]);

  useEffect(() => {
    if (selectedRole?.RoleId || selectedRole?.roleId) {
      const rId = selectedRole.RoleId || selectedRole.roleId;
      setFormData((prev) => ({
        ...prev,
        roleId: rId,
      }));
    }
  }, [selectedRole]);

  useEffect(() => {
    if (selectedShift?.ShiftId || selectedShift?.shiftId) {
      const sId = selectedShift.ShiftId || selectedShift.shiftId;
      setFormData((prev) => ({
        ...prev,
        shiftId: sId,
      }));
    }
  }, [selectedShift]);

  useEffect(() => {
    if (selectedBranch?.BranchId) {
      setFormData((prev) => ({
        ...prev,
        branchId: selectedBranch.BranchId,
        departmentId: null,
        designationId: null,
      }));
      setSelectedDepartment(null);
      setSelectedDesignation(null);
    }
  }, [selectedBranch]);

  useEffect(() => {
    if (selectedDepartment?.DepartmentId) {
      setFormData((prev) => ({
        ...prev,
        departmentId: selectedDepartment.DepartmentId,
        designationId: null,
      }));
      setSelectedDesignation(null);
    }
  }, [selectedDepartment]);

  useEffect(() => {
    if (selectedDesignation?.DesignationId) {
      setFormData((prev) => ({
        ...prev,
        designationId: selectedDesignation.DesignationId,
      }));
    }
  }, [selectedDesignation]);

  useEffect(() => {
    if (user?.UserId) {
      setFormData((prev) => ({
        ...prev,
        createdBy: user.UserId,
        companyId: prev.companyId || selectedCompany?.CompanyId || user.CompanyId || '',
      }));
    }
  }, [user]);

  const parseLocalDate = (dateStr) => {
    if (!dateStr) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr).trim());
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      const d = new Date(year, month, day);
      if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) {
        return d;
      }
      return null;
    }
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const calculateAgeOnDate = (dobStr, targetDateInput) => {
    const dob = parseLocalDate(dobStr);
    const target =
      targetDateInput instanceof Date ? targetDateInput : parseLocalDate(targetDateInput);
    if (!dob || !target || isNaN(target.getTime())) return null;

    let age = target.getFullYear() - dob.getFullYear();
    const monthDiff = target.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && target.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const formatDateInput = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getTodayDate = () => formatDateInput(new Date());

  const getMaxDobFor18 = () => {
    const today = new Date();
    return formatDateInput(new Date(today.getFullYear() - 18, today.getMonth(), today.getDate()));
  };

  const calculateAgeFromCurrentDate = (dobStr) => calculateAgeOnDate(dobStr, new Date());

  const validateAgeRequirement = (dobStr) => {
    if (!dobStr) return true;

    const dob = parseLocalDate(dobStr);
    const today = new Date();
    if (!dob || dob.getFullYear() < 1900 || dob > today) {
      toast.error(`Please enter a valid Date of Birth (${dobStr})`);
      return false;
    }

    const currentAge = calculateAgeFromCurrentDate(dobStr);
    if (currentAge !== null && currentAge < 18) {
      toast.error(
        `Employee must be at least 18 years old from current date based on Date of Birth (${dobStr}, Current age: ${currentAge} years)`
      );
      return false;
    }

    return true;
  };

  const handleInputChange = (field, value) => {
    const normalized =
      field === 'email' || field.toLowerCase().includes('email')
        ? String(value).toLowerCase()
        : value;

    setFormData((prev) => ({ ...prev, [field]: normalized }));
  };

  const formatAadhaar = (text) => {
    const numbers = String(text || '')
      .replace(/\D/g, '')
      .slice(0, 12);
    return numbers.replace(/(\d{4})(?=\d)/g, '$1-');
  };

  const nextStep = () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const validateAllFields = () => {
    const currentRoleId = formData.roleId || selectedRole?.RoleId || selectedRole?.roleId;
    const currentShiftId = formData.shiftId || selectedShift?.ShiftId || selectedShift?.shiftId;
    const currentCompanyId =
      selectedCompany?.CompanyId || selectedCompany?.companyId || formData.companyId;
    const currentBranchId =
      selectedBranch?.BranchId || selectedBranch?.branchId || formData.branchId;
    const currentDepartmentId =
      selectedDepartment?.DepartmentId || selectedDepartment?.departmentId || formData.departmentId;
    const currentDesignationId =
      selectedDesignation?.DesignationId ||
      selectedDesignation?.designationId ||
      formData.designationId;

    // Step 0 Fields (Personal Info)
    if (!currentRoleId) {
      toast.warning('Please select a Role');
      setCurrentStep(0);
      return false;
    }
    if (!currentShiftId) {
      toast.warning('Please select a Shift');
      setCurrentStep(0);
      return false;
    }
    if (!formData.firstName?.trim()) {
      toast.warning('First Name is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.lastName?.trim()) {
      toast.warning('Last Name is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.email?.trim()) {
      toast.warning('Email Address is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.mobileNo?.trim() || formData.mobileNo.length < 10) {
      toast.warning('Valid 10-digit Mobile Number is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.dob) {
      toast.warning('Date of Birth is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.gender) {
      toast.warning('Gender is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.userName?.trim()) {
      toast.warning('Username is required');
      setCurrentStep(0);
      return false;
    }
    if (!formData.passwordHash?.trim()) {
      toast.warning('Password is required');
      setCurrentStep(0);
      return false;
    }

    // Step 1 Fields (Employment Info)
    if (!currentCompanyId) {
      toast.warning('Please select a Company');
      setCurrentStep(1);
      return false;
    }
    if (!currentBranchId) {
      toast.warning('Please select a Branch');
      setCurrentStep(1);
      return false;
    }
    if (!currentDepartmentId) {
      toast.warning('Please select a Department');
      setCurrentStep(1);
      return false;
    }
    if (!currentDesignationId) {
      toast.warning('Please select a Designation');
      setCurrentStep(1);
      return false;
    }
    if (!formData.joiningDate) {
      toast.warning('Joining Date is required');
      setCurrentStep(1);
      return false;
    }
    if (!formData.employeeType) {
      toast.warning('Employee Type is required');
      setCurrentStep(1);
      return false;
    }

    // Age Check (18+)
    if (!validateAgeRequirement(formData.dob)) {
      setCurrentStep(1);
      return false;
    }

    // Step 2 Fields (Official IDs)
    if (!formData.aadhaarNo?.trim() || formData.aadhaarNo.replace(/-/g, '').length !== 12) {
      toast.warning('Valid 12-digit Aadhaar Number is required');
      setCurrentStep(2);
      return false;
    }
    if (!formData.panNo?.trim() || formData.panNo.length !== 10) {
      toast.warning('Valid 10-character PAN Number is required');
      setCurrentStep(2);
      return false;
    }

    return true;
  };

  const validateStep = (stepToValidate = currentStep) => {
    const currentRoleId = formData.roleId || selectedRole?.RoleId || selectedRole?.roleId;
    const currentShiftId = formData.shiftId || selectedShift?.ShiftId || selectedShift?.shiftId;
    const currentCompanyId =
      selectedCompany?.CompanyId || selectedCompany?.companyId || formData.companyId;
    const currentBranchId =
      selectedBranch?.BranchId || selectedBranch?.branchId || formData.branchId;
    const currentDepartmentId =
      selectedDepartment?.DepartmentId || selectedDepartment?.departmentId || formData.departmentId;
    const currentDesignationId =
      selectedDesignation?.DesignationId ||
      selectedDesignation?.designationId ||
      formData.designationId;

    switch (stepToValidate) {
      case 0:
        if (!currentRoleId) {
          toast.warning('Please select a Role');
          return false;
        }
        if (!currentShiftId) {
          toast.warning('Please select a Shift');
          return false;
        }
        if (!formData.firstName?.trim()) {
          toast.warning('First Name is required');
          return false;
        }
        if (!formData.lastName?.trim()) {
          toast.warning('Last Name is required');
          return false;
        }
        if (!formData.email?.trim()) {
          toast.warning('Email Address is required');
          return false;
        }
        if (!formData.mobileNo?.trim() || formData.mobileNo.length < 10) {
          toast.warning('Valid 10-digit Mobile Number is required');
          return false;
        }
        if (!formData.dob) {
          toast.warning('Date of Birth is required');
          return false;
        }
        if (!formData.gender) {
          toast.warning('Gender is required');
          return false;
        }
        if (!formData.userName?.trim()) {
          toast.warning('Username is required');
          return false;
        }
        if (!formData.passwordHash?.trim()) {
          toast.warning('Password is required');
          return false;
        }
        if (formData.dob && formData.joiningDate) {
          if (!validateAgeRequirement(formData.dob)) {
            return false;
          }
        }
        break;
      case 1:
        if (!currentCompanyId) {
          toast.warning('Please select a Company');
          return false;
        }
        if (!currentBranchId) {
          toast.warning('Please select a Branch');
          return false;
        }
        if (!currentDepartmentId) {
          toast.warning('Please select a Department');
          return false;
        }
        if (!currentDesignationId) {
          toast.warning('Please select a Designation');
          return false;
        }
        if (!formData.joiningDate) {
          toast.warning('Joining Date is required');
          return false;
        }
        if (!formData.employeeType) {
          toast.warning('Employee Type is required');
          return false;
        }
        if (!formData.dob) {
          toast.warning('Date of Birth is required');
          return false;
        }
        if (!validateAgeRequirement(formData.dob)) {
          return false;
        }
        break;
      case 2:
        if (!formData.aadhaarNo?.trim() || formData.aadhaarNo.replace(/-/g, '').length !== 12) {
          toast.warning('Valid 12-digit Aadhaar Number is required');
          return false;
        }
        if (!formData.panNo?.trim() || formData.panNo.length !== 10) {
          toast.warning('Valid 10-character PAN Number is required');
          return false;
        }
        break;
      case 3:
        return validateAllFields();
      default:
        return validateAllFields();
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateAllFields()) return;
    setLoading(true);
    try {
      const rawRoleId = formData.roleId || selectedRole?.RoleId || selectedRole?.roleId;
      const rawCompanyId =
        selectedCompany?.CompanyId || selectedCompany?.companyId || formData.companyId;
      const rawBranchId = selectedBranch?.BranchId || selectedBranch?.branchId || formData.branchId;
      const rawDepartmentId =
        selectedDepartment?.DepartmentId ||
        selectedDepartment?.departmentId ||
        formData.departmentId;
      const rawDesignationId =
        selectedDesignation?.DesignationId ||
        selectedDesignation?.designationId ||
        formData.designationId;
      const rawShiftId = formData.shiftId || selectedShift?.ShiftId || selectedShift?.shiftId || 1;

      const payload = {
        userName: formData.userName,
        passwordHash: formData.passwordHash,
        roleId: rawRoleId ? parseInt(rawRoleId) : '',
        companyId: rawCompanyId ? parseInt(rawCompanyId) : '',
        branchId: parseInt(rawBranchId),
        departmentId: parseInt(rawDepartmentId),
        designationId: parseInt(rawDesignationId),
        shiftId: parseInt(rawShiftId) || 1,
        reportingManagerId: null,
        firstName: formData.firstName,
        middleName: formData.middleName || null,
        lastName: formData.lastName,
        gender: formData.gender,
        dob: formData.dob,
        maritalStatus: formData.maritalStatus || null,
        bloodGroup: formData.bloodGroup || null,
        email: formData.email,
        personalEmail: formData.personalEmail || null,
        mobileNo: formData.mobileNo,
        alternateMobileNo: formData.alternateMobileNo || null,
        joiningDate: formData.joiningDate,
        confirmationDate: formData.confirmationDate || null,
        employeeType: formData.employeeType,
        employmentStatus: formData.employmentStatus,
        profilePhoto: null,
        signature: null,
        aadhaarNo: formData.aadhaarNo?.replace(/-/g, ''),
        panNo: formData.panNo,
        uanNo: formData.uanNo || null,
        pfNo: formData.pfNo || null,
        esicNo: formData.esicNo || null,
        createdBy: formData.createdBy || user?.UserId || 1,
      };

      console.log('Submitting payload:', payload);
      const response = await addemployeeApi(payload);
      console.log('AddEmployeeApi response:', response);
      if (response?.status === 1 || response?.status === '1') {
        toast.success(response?.message || 'Employee added successfully!');
        setResponseData(response?.data || null);
        setCurrentStep(4);
      } else {
        toast.error(response?.message || 'Failed to add employee');
      }
    } catch (error) {
      toast.error(error?.response?.data?.Message || error?.message || 'Something went wrong');
      console.error('Submit error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    setCurrentStep(0);
    navigate(-1);
  };

  // Step 1: Personal Information
  const renderStep1 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-800">Personal Information</h2>
        <p className="text-xs text-gray-500 mt-1">Enter the employee's personal details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <SelectTrigger
          label="Role"
          required
          value={selectedRole?.RoleName}
          placeholder="Select Role"
          onClick={() => setShowRoleModal(true)}
        />
        <SelectTrigger
          label="Shift"
          required
          value={
            selectedShift
              ? `${selectedShift.ShiftName} (${selectedShift.StartTime} - ${selectedShift.EndTime})`
              : ''
          }
          placeholder="Select Shift"
          onClick={() => setShowShiftModal(true)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="First Name"
          required
          icon={<FiUser size={18} />}
          placeholder="Enter first name"
          value={formData.firstName}
          className="capitalize w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('firstName', e.target.value)}
        />
        <FormField
          label="Middle Name"
          icon={<FiUser size={18} />}
          placeholder="Enter middle name"
          className="capitalize w-full inputBox py-1 px-2"
          value={formData.middleName}
          onChange={(e) => handleInputChange('middleName', e.target.value)}
        />
        <FormField
          label="Last Name"
          required
          icon={<FiUser size={18} />}
          placeholder="Enter last name"
          className="capitalize w-full inputBox py-1 px-2"
          value={formData.lastName}
          onChange={(e) => handleInputChange('lastName', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Email Address"
          required
          icon={<FiMail size={18} />}
          placeholder="Enter email address"
          className=" w-full inputBox py-1 px-2"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
        />
        <FormField
          label="Personal Email"
          icon={<FiMail size={18} />}
          placeholder="Enter personal email"
          className=" w-full inputBox py-1 px-2"
          type="email"
          value={formData.personalEmail}
          onChange={(e) => handleInputChange('personalEmail', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Mobile Number"
          required
          icon={<FiPhone size={18} />}
          placeholder="Enter mobile number"
          type="tel"
          maxLength={10}
          className="capitalize w-full inputBox py-1 px-2"
          value={formData.mobileNo}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/[^0-9]/g, '');
            if (cleaned.length <= 10) {
              handleInputChange('mobileNo', cleaned);
            }
          }}
        />
        <FormField
          label="Alternate Mobile"
          icon={<FiPhone size={18} />}
          placeholder="Enter alternate mobile"
          type="tel"
          maxLength={10}
          className="capitalize w-full inputBox py-1 px-2"
          value={formData.alternateMobileNo}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/[^0-9]/g, '');
            if (cleaned.length <= 10) {
              handleInputChange('alternateMobileNo', cleaned);
            }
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
          max={getMaxDobFor18()}
          value={formData.dob}
          className="capitalize w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('dob', e.target.value)}
        />

        {/* Gender Select - Radio Buttons */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">
            Gender <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-6 h-12 px-2">
            {genderOptions.map((gender) => (
              <label
                key={gender}
                className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700 hover:text-[#083a6d] transition"
              >
                <input
                  type="radio"
                  name="gender"
                  value={gender}
                  checked={(formData.gender || selectedGender) === gender}
                  onChange={(e) => {
                    setSelectedGender(e.target.value);
                    handleInputChange('gender', e.target.value);
                  }}
                  className="w-4 h-4 text-[#083a6d] border-gray-300 focus:ring-[#083a6d] cursor-pointer"
                />
                {gender}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Marital Status</label>
          <div className="flex flex-wrap gap-2">
            {maritalStatusOptions.map((status) => (
              <button
                key={status}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Username"
          required
          icon={<FiUser size={18} />}
          placeholder="Enter username"
          value={formData.userName}
          className="capitalize w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('userName', e.target.value)}
        />
        <FormField
          label="Password"
          required
          icon={<FiLock size={18} />}
          placeholder="Enter password"
          type={showPassword ? 'text' : 'password'}
          value={formData.passwordHash}
          className="capitalize w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('passwordHash', e.target.value)}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          }
        />
      </div>
    </div>
  );

  // Step 2: Employment Details
  const renderStep2 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Employment Details</h2>
        <p className="text-sm text-gray-500 mt-1">Provide employment and designation information</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Company Select - Searchable */}
        <SelectTrigger
          label="Company"
          required
          value={selectedCompany?.CompanyName}
          placeholder="Select Company"
          onClick={() => setShowCompanyModal(true)}
        />

        {/* Branch Select - Searchable */}
        <SelectTrigger
          label="Branch"
          required
          value={selectedBranch?.BranchName?.slice(0, 40)}
          placeholder="Select Branch"
          onClick={() => setShowBranchModal(true)}
        />

        {/* Department Select - Searchable */}
        <SelectTrigger
          label="Department"
          required
          value={selectedDepartment?.DepartmentName}
          placeholder="Select Department"
          onClick={() => setShowDepartmentModal(true)}
        />

        {/* Designation Select - Searchable */}
        <SelectTrigger
          label="Designation"
          required
          value={selectedDesignation?.DesignationName}
          placeholder="Select Designation"
          onClick={() => setShowDesignationModal(true)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FormField
            label="Joining Date"
            required
            icon={<FiCalendar size={18} />}
            placeholder="Select joining date"
            type="date"
            max={getTodayDate()}
            value={formData.joiningDate}
            className="w-full inputBox py-1 px-2"
            onChange={(e) => {
              const selectedJoiningDate = e.target.value;
              handleInputChange('joiningDate', selectedJoiningDate);
              if (isSameAsJoining) {
                handleInputChange('confirmationDate', selectedJoiningDate);
              }
            }}
          />
          {formData.dob &&
            formData.joiningDate &&
            (() => {
              const currentAge = calculateAgeFromCurrentDate(formData.dob);
              if (currentAge !== null && currentAge < 18) {
                return (
                  <p className="text-xs text-red-500 font-medium mt-[-10px] mb-3">
                    ⚠️ Based on Date of Birth ({formData.dob}), employee is {currentAge} years old
                    from current date. Must be 18 years or older.
                  </p>
                );
              }
              if (currentAge !== null) {
                return (
                  <p className="text-xs text-green-600 font-medium mt-[-10px] mb-3">
                    ✓ Current age: {currentAge} years
                  </p>
                );
              }
              return null;
            })()}
        </div>
        <div className="flex flex-col">
          <FormField
            label="Confirmation Date"
            icon={<FiCalendar size={18} />}
            placeholder="Select confirmation date"
            type="date"
            className="w-full inputBox py-1 px-2"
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
            <option value="Prmanent">Permanent</option>
            <option value="Probation">Probation</option>
            <option value="Contract">Contract</option>
            <option value="Trainee">Trainee</option>
          </select>
        </div>
      </div>
    </div>
  );

  // Step 3: Official IDs
  const renderStep3 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Official IDs & Documents</h2>
        <p className="text-sm text-gray-500 mt-1">
          Enter employee's official identification details
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Aadhaar Number"
          required
          icon={<FiCreditCard size={18} />}
          placeholder="Enter 12-digit Aadhaar number"
          maxLength={14}
          inputMode="numeric"
          autoComplete="off"
          value={formData.aadhaarNo}
          className="w-full inputBox py-1 px-2"
          onChange={(e) => {
            const formatted = formatAadhaar(e.target.value);
            handleInputChange('aadhaarNo', formatted);
          }}
        />

        <FormField
          label="PAN Number"
          required
          icon={<FiFileText size={18} />}
          placeholder="Enter PAN number"
          maxLength={10}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={formData.panNo}
          className="w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('panNo', e.target.value.toUpperCase())}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label="UAN Number"
          icon={<FiShield size={18} />}
          placeholder="Enter UAN number"
          value={formData.uanNo}
          className="w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('uanNo', e.target.value)}
        />
        <FormField
          label="PF Number"
          icon={<FiBriefcase size={18} />}
          placeholder="Enter PF number"
          value={formData.pfNo}
          className="w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('pfNo', e.target.value)}
        />
        <FormField
          label="ESIC Number"
          icon={<FiShield size={18} />}
          placeholder="Enter ESIC number"
          value={formData.esicNo}
          className="w-full inputBox py-1 px-2"
          onChange={(e) => handleInputChange('esicNo', e.target.value)}
        />
      </div>

      <div className="bg-[#083a6d] border border-[#083a6d] rounded-lg p-4 mt-4">
        <div className="flex items-start gap-2">
          <FiInfo className="text-[#083a6d] mt-0.5" size={16} />
          <p className="text-sm !text-white">
            Profile photo and signature can be added after employee creation
          </p>
        </div>
      </div>
    </div>
  );

  // Step 4: Review
  const renderStep4 = () => (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Review & Submit</h2>
        <p className="text-sm text-gray-500 mt-1">
          Please review all the information before submitting
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">Personal Information</h3>
          <div className="space-y-2">
            <ReviewRow
              label="Name"
              value={`${formData.firstName} ${formData.middleName || ''} ${formData.lastName}`}
            />
            <ReviewRow label="Role" value={selectedRole?.RoleName} />
            <ReviewRow
              label="Shift"
              value={
                selectedShift
                  ? `${selectedShift.ShiftName} (${selectedShift.StartTime} - ${selectedShift.EndTime})`
                  : 'N/A'
              }
            />
            <ReviewRow label="Email" value={formData.email} />
            <ReviewRow label="Mobile" value={formData.mobileNo} />
            <ReviewRow label="Gender" value={formData.gender} />
            <ReviewRow label="DOB" value={formData.dob} />
            <ReviewRow label="Marital Status" value={formData.maritalStatus} />
            <ReviewRow label="Blood Group" value={formData.bloodGroup} />
          </div>
        </div>

        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">Employment Details</h3>
          <div className="space-y-2">
            <ReviewRow label="Company" value={selectedCompany?.CompanyName} />
            <ReviewRow label="Branch" value={selectedBranch?.BranchName} />
            <ReviewRow label="Department" value={selectedDepartment?.DepartmentName} />
            <ReviewRow label="Designation" value={selectedDesignation?.DesignationName} />
            <ReviewRow label="Joining Date" value={formData.joiningDate} />
            <ReviewRow label="Employee Type" value={formData.employeeType} />
          </div>
        </div>

        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">Official IDs</h3>
          <div className="space-y-2">
            <ReviewRow label="Aadhaar" value={formData.aadhaarNo} />
            <ReviewRow label="PAN" value={formData.panNo} />
            <ReviewRow label="UAN" value={formData.uanNo} />
            <ReviewRow label="PF" value={formData.pfNo} />
            <ReviewRow label="ESIC" value={formData.esicNo} />
          </div>
        </div>
      </div>
    </div>
  );

  // Step 5: Success
  const renderStep5 = () => (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
        <FiCheck className="text-green-600" size={48} />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 text-center">Employee Added Successfully!</h2>
      <p className="text-sm text-gray-500 text-center mt-2">
        Your employee has been created successfully.
      </p>
      {responseData?.employeeCode && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6 text-center">
          <p className="text-sm text-gray-500">Employee Code</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{responseData.employeeCode}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen ">
      <div className="w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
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
            <h1 className="text-lg font-bold text-gray-800">Add Employee</h1>
          </div>
          <div className="text-sm text-gray-500">Step {Math.min(currentStep + 1, 5)} of 5</div>
        </div>

        {/* Step Indicator */}
        {currentStep < 5 && (
          <StepIndicator
            currentPosition={currentStep}
            labels={labels}
            onPress={(position) => {
              if (position > currentStep && !validateStep(currentStep)) return;
              setCurrentStep(position);
            }}
          />
        )}

        {/* Form Content */}
        <div className=" p-6">
          {currentStep === 0 && renderStep1()}
          {currentStep === 1 && renderStep2()}
          {currentStep === 2 && renderStep3()}
          {currentStep === 3 && renderStep4()}
          {currentStep === 4 && renderStep5()}
        </div>

        {/* Navigation Buttons */}
        {currentStep < 4 && (
          <div className="flex justify-between gap-4 mt-6 mx-5">
            {currentStep > 0 && (
              <button
                onClick={prevStep}
                className="px-6 py-3 border pointer border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-200 transition"
              >
                Previous
              </button>
            )}
            <button
              onClick={currentStep === 3 ? handleSubmit : nextStep}
              disabled={loading}
              className={`px-6 py-3 rounded-lg text-white addButton font-medium transition ${
                loading ? 'bg-[#083a6d] cursor-not-allowed' : 'bg-[#083a6d] hover:bg-[#083a6d]'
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
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Submitting...
                </span>
              ) : currentStep === 3 ? (
                'Submit Employee'
              ) : (
                'Continue'
              )}
            </button>
          </div>
        )}

        {/* Success Screen Button */}
        {currentStep === 4 && (
          <div className="mt-6">
            <button onClick={handleGoBack} className="w-full px-6 py-3 bg-[#083a6d] saveButton">
              OK
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      <SearchableSelect
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title="Select Role"
        searchValue={roleSearch}
        onSearchChange={setRoleSearch}
        items={getFilteredRoles()}
        onSelect={(role) => {
          setSelectedRole(role);
          handleInputChange('roleId', role.RoleId);
          setShowRoleModal(false);
          setRoleSearch('');
        }}
        searchRef={roleSearchRef}
        displayKey="RoleName"
      />

      <SearchableSelect
        isOpen={showShiftModal}
        onClose={() => setShowShiftModal(false)}
        title="Select Shift"
        searchValue={shiftSearch}
        onSearchChange={setShiftSearch}
        items={getFilteredShifts()}
        onSelect={(shift) => {
          setSelectedShift(shift);
          handleInputChange('shiftId', shift.ShiftId);
          setShowShiftModal(false);
          setShiftSearch('');
        }}
        searchRef={shiftSearchRef}
        getDisplayLabel={(shift) => `${shift.ShiftName} (${shift.StartTime} - ${shift.EndTime})`}
      />

      <SearchableSelect
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        title="Select Company"
        searchValue={companySearch}
        onSearchChange={setCompanySearch}
        items={getFilteredCompanies()}
        onSelect={(company) => {
          setSelectedCompany(company);
          handleInputChange('companyId', company.CompanyId);
          setSelectedBranch(null);
          handleInputChange('branchId', null);
          setSelectedDepartment(null);
          handleInputChange('departmentId', null);
          setSelectedDesignation(null);
          handleInputChange('designationId', null);
          fetchBranchData(company.CompanyId);
          setShowCompanyModal(false);
          setCompanySearch('');
        }}
        searchRef={companySearchRef}
        displayKey="CompanyName"
      />

      <SearchableSelect
        isOpen={showBranchModal}
        onClose={() => setShowBranchModal(false)}
        title="Select Branch"
        searchValue={branchSearch}
        onSearchChange={setBranchSearch}
        items={getFilteredBranches()}
        onSelect={(branch) => {
          setSelectedBranch(branch);
          handleInputChange('branchId', branch.BranchId);
          setSelectedDepartment(null);
          handleInputChange('departmentId', null);
          setSelectedDesignation(null);
          handleInputChange('designationId', null);
          fetchDepartmentData(selectedCompany?.CompanyId || formData.companyId, branch.BranchId);
          setShowBranchModal(false);
          setBranchSearch('');
        }}
        searchRef={branchSearchRef}
        displayKey="BranchName"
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
          setSelectedDesignation(null);
          handleInputChange('designationId', null);
          fetchDesignationsData(dept.DepartmentId);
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

export default AddEmployee;

// Search select dropdown component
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
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <FiX size={20} />
          </button>
        </div>

        {/* Search Input */}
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

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-2">
          {itemsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#083a6d]"></div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No items found</p>
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((item, idx) => (
                <button
                  key={
                    item.id ||
                    item.ShiftId ||
                    item.RoleId ||
                    item.DepartmentId ||
                    item.DesignationId ||
                    idx
                  }
                  onClick={() => onSelect(item)}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#4189d181] hover:text-white rounded-lg transition flex items-center gap-3 group"
                >
                  <span className="text-sm text-gray-700 group-hover:text-[#083a6d]">
                    {typeof item === 'string'
                      ? item
                      : getDisplayLabel
                        ? getDisplayLabel(item)
                        : item[displayKey]}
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

// Render searchable select trigger button
const SelectTrigger = ({ label, required, value, placeholder, onClick, displayValue }) => (
  <div className="mb-4">
    <label className="text-sm font-medium text-gray-700 mb-1.5 block">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <button
      onClick={onClick}
      className="w-full h-12 px-4 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-[#083a6d] transition"
    >
      <span className={value ? 'text-gray-800' : 'text-gray-400'}>{value || placeholder}</span>
      <FiChevronRight className="text-gray-400" />
    </button>
  </div>
);

// FormField component
const FormField = ({ label, required = false, icon, rightIcon, onRightIconClick, ...props }) => (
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
        className={`flex-1 h-12 px-4 border  border-gray-300 rounded-lg focus:ring-2 focus:ring-[#083a6d] focus:border-transparent outline-none transition ${
          rightIcon ? 'rounded-r-none' : ''
        }`}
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

// StepIndicator component
const StepIndicator = ({ currentPosition, labels, onPress }) => (
  <div className="flex items-center justify-between mb-2 px-4">
    {labels.map((label, index) => (
      <React.Fragment key={index}>
        <button onClick={() => onPress(index)} className="flex flex-col items-center gap-1">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
              index <= currentPosition ? 'bg-[#083a6d] text-white ' : 'bg-gray-200 text-gray-500'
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
