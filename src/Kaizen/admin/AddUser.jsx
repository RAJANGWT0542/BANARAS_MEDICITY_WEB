import React, { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";

import { useKAuth } from "../../../hook/KAuthContext";
import {
  createNewUserApi,
  getAllBranchMasterApi,
  getAllProfilesApi,
  getAllRolesApi,
} from "../../../Api/kaizen";

function AddUser({ onClose }) {
  const { refreshApp } = useKAuth();

  const [roles, setRoles] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // 👇 NEW STATE FOR PASSWORD VISIBILITY
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");

  // =====================================================
  // FORM STATE
  // =====================================================
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "Male",
    roleId: null,
    profileId: null,
    isActive: 1,
    isLoginAllowed: 1,
    branchId: null,
  });

  // =====================================================
  // INITIAL API CALLS FOR DROPDOWNS
  // =====================================================
  useEffect(() => {
    fetchDropdownData();
  }, []);

  const fetchDropdownData = async () => {
    try {
      setLoadingData(true);
      const [rolesRes, profilesRes, branchesRes] = await Promise.all([
        getAllRolesApi(),
        getAllProfilesApi(),
        getAllBranchMasterApi(),
      ]);

      setRoles(rolesRes?.data || []);
      setProfiles(profilesRes?.data || []);
      setBranches(branchesRes?.data || []);
    } catch (error) {
      console.error("Error fetching dropdown data:", error);
      toast.error("Failed to load form data");
    } finally {
      setLoadingData(false);
    }
  };

  // =====================================================
  // PASSWORD STRENGTH LOGIC
  // =====================================================
  const calculatePasswordStrength = (password) => {
    if (!password) {
      setPasswordStrength("");
      return;
    }

    let score = 0;
    if (password.length >= 6) score++; // Minimum length
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++; // Upper & Lower case
    if (/\d/.test(password)) score++; // Numbers
    if (/[^A-Za-z0-9]/.test(password)) score++; // Special characters

    if (score <= 1) setPasswordStrength("Low");
    else if (score === 2 || score === 3) setPasswordStrength("Medium");
    else setPasswordStrength("Strong");
  };

  // =====================================================
  // HANDLERS
  // =====================================================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));

    // Trigger strength check only when password field changes
    if (name === "password") {
      calculatePasswordStrength(value);
    }
  };

  const handleSelectChange = (name, selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      [name]: selectedOption ? selectedOption.value : null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.firstName || !formData.userName || !formData.email) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (passwordStrength === "Low") {
      toast.error("Password is too weak. Please use a stronger password.");
      return;
    }
    if (!formData.roleId || !formData.profileId || !formData.branchId) {
      toast.error("Please select Role, Profile, and Branch");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        userName: formData.userName,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        gender: formData.gender,
        roleId: parseInt(formData.roleId, 10),
        profileId: parseInt(formData.profileId, 10),
        isActive: parseInt(formData.isActive, 10),
        isLoginAllowed: parseInt(formData.isLoginAllowed, 10),
        branchId: parseInt(formData.branchId, 10),
      };

      await createNewUserApi(payload);
      refreshApp();
      toast.success("User created successfully");
      onClose();
    } catch (error) {
      console.error("Error creating user:", error);
      toast.error(error?.response?.data?.message || "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================================
  // REACT-SELECT OPTIONS
  // =====================================================
  const roleOptions = roles.map((role) => ({
    value: role.id,
    label: role.name,
  }));

  const profileOptions = profiles.map((profile) => ({
    value: profile.id,
    label: profile.name,
  }));

  const branchOptions = branches.map((branch) => ({
    value: branch.id,
    label: branch.branchName,
  }));

  const genderOptions = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" },
  ];

  // =====================================================
  // CUSTOM STYLES FOR REACT-SELECT
  // =====================================================
  const customSelectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "42px",
      borderRadius: "1rem",
      border: state.isFocused ? "1px solid #042e41" : "1px solid #cbd5e1",
      padding: "0 0.5rem",
      backgroundColor: "#ffffff",
      boxShadow: state.isFocused ? "0 0 0 3px rgba(4, 46, 65, 0.12)" : "none",
      fontSize: "0.875rem",
      cursor: "pointer",
      transition: "all 0.2s ease",
      "&:hover": {
        borderColor: "#042e41",
      },
    }),
    placeholder: (base) => ({
      ...base,
      color: "#64748b",
    }),
    singleValue: (base) => ({
      ...base,
      color: "#042e41",
      fontSize: "0.875rem",
      fontWeight: "500",
    }),
    input: (base) => ({
      ...base,
      color: "#042e41",
      fontSize: "0.875rem",
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 99999,
    }),
    menu: (base) => ({
      ...base,
      zIndex: 99999,
      marginTop: "4px",
      border: "1px solid rgba(4, 46, 65, 0.12)",
      borderRadius: "0.5rem",
      overflow: "hidden",
      backgroundColor: "#ffffff",
      boxShadow: "0 10px 25px rgba(4, 46, 65, 0.15)",
    }),
    menuList: (base) => ({
      ...base,
      maxHeight: "200px",
      overflowY: "auto",
    }),
    option: (base, state) => ({
      ...base,
      padding: "10px 12px",
      fontSize: "0.875rem",
      color: state.isSelected ? "#ffffff" : "#1e293b",
      backgroundColor: state.isSelected
        ? "#042e41"
        : state.isFocused
        ? "rgba(4, 46, 65, 0.06)"
        : "#ffffff",
      cursor: "pointer",
      transition: "all 0.15s ease",
      "&:hover": {
        backgroundColor: state.isSelected
          ? "#042e41"
          : "rgba(4, 46, 65, 0.06)",
        color: state.isSelected ? "#ffffff" : "#042e41",
      },
    }),
    indicatorSeparator: (base) => ({
      ...base,
      backgroundColor: "#cbd5e1",
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: "#042e41",
      transition: "color 0.2s ease",
      "&:hover": {
        color: "#042e41",
      },
    }),
    clearIndicator: (base) => ({
      ...base,
      color: "#64748b",
      "&:hover": {
        color: "#042e41",
      },
    }),
    loadingIndicator: (base) => ({
      ...base,
      color: "#042e41",
    }),
  };

  const commonSelectProps = {
    styles: customSelectStyles,
    menuPortalTarget: document.body,
    menuPosition: "fixed",
    menuShouldScrollIntoView: false,
  };

  // =====================================================
  // SVG EYE ICONS
  // =====================================================
  const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );

  return (
    <div 
      className="w-full max-w-4xl mx-auto"
      onClick={(e) => e.stopPropagation()} 
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Personal Information */}
        <div>
        
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
                className="w-full h-12 px-4 inputBox text-sm capitalize"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
                className="w-full h-12 px-4 inputBox text-sm capitalize"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="userName"
                value={formData.userName}
                onChange={handleChange}
                placeholder="Enter username"
                className="w-full h-12 px-4 inputBox text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                className="w-full h-12 px-4 inputBox text-sm"
              />
            </div>
            
            {/* 👇 PASSWORD FIELD WITH SHOW/HIDE AND STRENGTH METER */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  className="w-full h-12 px-4 pr-10 inputBox text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#042E41] focus:outline-none"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {formData.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        passwordStrength === "Low" ? "w-1/3 bg-red-500" :
                        passwordStrength === "Medium" ? "w-2/3 bg-yellow-500" :
                        "w-full bg-green-500"
                      }`}
                    />
                  </div>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider ${
                    passwordStrength === "Low" ? "text-red-500" :
                    passwordStrength === "Medium" ? "text-yellow-600" :
                    "text-green-600"
                  }`}>
                    {passwordStrength}
                  </span>
                </div>
              )}
            </div>

            {/* 👇 CONFIRM PASSWORD FIELD WITH SHOW/HIDE AND MATCH VALIDATION */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className={`w-full h-12 px-4 pr-10 inputBox text-sm ${
                    formData.confirmPassword && formData.password !== formData.confirmPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:border-[#042E41] focus:ring-[#042E41]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#042E41] focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {formData.confirmPassword && (
                <p className={`text-xs mt-1 font-medium ${
                  formData.password === formData.confirmPassword ? "text-green-600" : "text-red-500"
                }`}>
                  {formData.password === formData.confirmPassword
                    ? "✓ Passwords match"
                    : "✗ Passwords do not match"}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Role & Assignment */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3 border-b pb-2 border-gray-200">
            Role & Assignment
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Gender
              </label>
              <Select
                {...commonSelectProps}
                value={genderOptions.find((opt) => opt.value === formData.gender)}
                onChange={(opt) => handleSelectChange("gender", opt)}
                options={genderOptions}
                isClearable={false}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Role <span className="text-red-500">*</span>
              </label>
              <Select
                {...commonSelectProps}
                value={roleOptions.find((opt) => opt.value === formData.roleId) || null}
                onChange={(opt) => handleSelectChange("roleId", opt)}
                options={roleOptions}
                isLoading={loadingData}
                placeholder="Select role"
                isClearable
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Profile <span className="text-red-500">*</span>
              </label>
              <Select
                {...commonSelectProps}
                value={profileOptions.find((opt) => opt.value === formData.profileId) || null}
                onChange={(opt) => handleSelectChange("profileId", opt)}
                options={profileOptions}
                isLoading={loadingData}
                placeholder="Select profile"
                isClearable
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Branch <span className="text-red-500">*</span>
              </label>
              <Select
                {...commonSelectProps}
                value={branchOptions.find((opt) => opt.value === formData.branchId) || null}
                onChange={(opt) => handleSelectChange("branchId", opt)}
                options={branchOptions}
                isLoading={loadingData}
                placeholder="Select branch"
                isClearable
              />
            </div>
          </div>
        </div>

        {/* Section 3: Permissions */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3 border-b pb-2 border-gray-200">
            Account Settings
          </h3>
          <div className="flex items-center gap-8">
  <div className="flex items-center gap-3">
    <input
      type="checkbox"
      id="isActive"
      name="isActive"
      checked={formData.isActive === 1}
      onChange={handleChange}
      className="w-4 h-4 accent-[#042E41] rounded focus:ring-[#042E41]"
    />
    <label
      htmlFor="isActive"
      className="text-sm font-medium text-[#042E41] cursor-pointer"
    >
      Active Account
    </label>
  </div>

  <div className="flex items-center gap-3">
    <input
      type="checkbox"
      id="isLoginAllowed"
      name="isLoginAllowed"
      checked={formData.isLoginAllowed === 1}
      onChange={handleChange}
      className="w-4 h-4 accent-[#042E41] rounded focus:ring-[#042E41]"
    />
    <label
      htmlFor="isLoginAllowed"
      className="text-sm font-medium text-[#042E41] cursor-pointer"
    >
      Allow Login
    </label>
  </div>
</div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-3 ">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 addButton disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </>
            ) : (
              "Create User"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddUser;