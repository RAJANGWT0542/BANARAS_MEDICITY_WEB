import React, { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";

import {
  createNewClientApi,
  getActiveUserByRoleNameApi,
  getAllBranchMasterApi,
  getAllLocationApi,
  getFullLocationApi,
} from "../../../Api/kaizen";
import { useKAuth } from "../../../hook/KAuthContext";

function AddClient({ onClose }) {
  const [locations, setLocations] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [users, setUsers] = useState([]);
  const { refreshApp } = useKAuth();

  const [selectedState, setSelectedState] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedType, setSelectedType] = useState(null);

  const [loadingDistrict, setLoadingDistrict] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);

  const typeOptions = [
    { value: "his", label: "HIS" },
    { value: "lis", label: "LIS" },
    { value: "ris", label: "RIS" },
    { value: "amc", label: "AMC" },
  ];

  // =====================================================
  // FORM DATA
  // =====================================================
  const [formData, setFormData] = useState({
    amcDate: "",
    branchId: 0,
    contactPersonDesignation: "",
    contactPersonEmail: "",
    contactPersonMobile: "",
    contactPersonName: "",
    district: "",
    email: "",
    gstinNumber: "",
    isActive: 1,
    mobile: "",
    name: "",
    numberOfBeds: "",
    ownerId: 0,
    state: "",
    type: "",
  });

  // =====================================================
  // INITIAL API CALLS
  // =====================================================
  useEffect(() => {
    getLocation();
    getAllBranchMaster();
    getAllActiveUser();
  }, []);

  // =====================================================
  // GET ALL STATES
  // =====================================================
  const getLocation = async () => {
    try {
      const response = await getAllLocationApi();
      const locationData = response?.data || [];
      setLocations(Array.isArray(locationData) ? locationData : []);
    } catch (error) {
      console.error("Error fetching locations:", error);
      setLocations([]);
    }
  };

  const getAllBranchMaster = async () => {
    try {
      setLoadingBranches(true);
      const response = await getAllBranchMasterApi();
      const branchData = response?.data || [];
      setBranches(Array.isArray(branchData) ? branchData : []);
    } catch (error) {
      console.error("Error fetching branches:", error);
      setBranches([]);
    } finally {
      setLoadingBranches(false);
    }
  };

  const getAllActiveUser = async () => {
    try {
      const response = await getActiveUserByRoleNameApi("all");
      const userData = response?.data || [];
      setUsers(Array.isArray(userData) ? userData : []);
    } catch (error) {
      setUsers([]);
    }
  };

  const stateOptions = locations.map((location) => ({
    value: location.id,
    label: location.name,
  }));

  const handleTypeChange = (selectedOption) => {
    setSelectedType(selectedOption);
    setFormData((previous) => ({
      ...previous,
      type: selectedOption?.value || "",
    }));
  };

  const handleStateChange = async (selectedOption) => {
    setSelectedState(selectedOption);
    // Reset dependent selections
    setSelectedDistrict(null);
    setSelectedBranch(null);
    setDistricts([]);
    setFormData((previous) => ({
      ...previous,
      state: selectedOption?.label || "",
      district: "",
      branchId: 0,
    }));

    if (!selectedOption?.value) return;

    try {
      setLoadingDistrict(true);
      const response = await getFullLocationApi(selectedOption.value);
      const districtData = response?.data || [];
      setDistricts(Array.isArray(districtData) ? districtData : []);
    } catch (error) {
      console.error("Error fetching full location:", error);
      setDistricts([]);
    } finally {
      setLoadingDistrict(false);
    }
  };

  const districtOptions = districts
    .map((district) => {
      const districtName =
        district?.name || district?.districtName || district?.district || "";

      return {
        value: district?.id,
        label: districtName,
      };
    })
    .filter((district) => district.label);

  const handleDistrictChange = (selectedOption) => {
    setSelectedDistrict(selectedOption);
    // Reset branch selection
    setSelectedBranch(null);

    setFormData((previous) => ({
      ...previous,
      district: selectedOption?.label || "",
      branchId: 0,
    }));
  };

  const branchOptions = branches.map((branch) => ({
    value: branch?.id,
    label: branch?.branchName || "Unnamed Branch",
    branch,
  }));

  const handleBranchChange = (selectedOption) => {
    setSelectedBranch(selectedOption);
    setFormData((previous) => ({
      ...previous,
      branchId: selectedOption?.value || 0,
    }));
  };

  const userOptions = users.map((user) => ({
    value: user?.id,
    label:
      `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
      user?.userName ||
      "User",
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // SHARED REACT-SELECT PROPS
  // =====================================================
  const selectProps = {
    isClearable: true,
    isSearchable: true,
    className: "react-select",
    classNamePrefix: "react-select",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createNewClientApi(formData);
      refreshApp();
      onClose();
      toast.success("Add Client Successfully");
    } catch (e) {
      toast.error("Failed To Add Client");
    }
  };

  return (
    <div className="">
      <div className="mx-auto">
        
        <form
          onSubmit={handleSubmit}
          className=""
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter client name"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Type
              </label>
              <Select
                {...selectProps}
                value={selectedType}
                onChange={handleTypeChange}
                options={typeOptions}
                placeholder="Select client type"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Beds
              </label>
              <input
                type="number"
                name="numberOfBeds"
                value={formData.numberOfBeds}
                onChange={handleChange}
                placeholder="Enter number of beds"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State
              </label>
              <Select
                {...selectProps}
                value={selectedState}
                onChange={handleStateChange}
                options={stateOptions}
                placeholder="Select state"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                District
              </label>
              <Select
                {...selectProps}
                value={selectedDistrict}
                onChange={handleDistrictChange}
                options={districtOptions}
                isDisabled={!selectedState}
                isLoading={loadingDistrict}
                placeholder={
                  selectedState ? "Select district" : "First select state"
                }
                noOptionsMessage={() =>
                  selectedState ? "No district found" : "First select state"
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Branch
              </label>
              <Select
                {...selectProps}
                value={selectedBranch}
                onChange={handleBranchChange}
                options={branchOptions}
                isLoading={loadingBranches}
                isDisabled={!selectedState}
                placeholder={
                  !selectedState ? "First select state" : "Select branch"
                }
                noOptionsMessage={() => "No branch found"}
              />

              {branchOptions.length > 0 && (
                <p className="text-xs text-green-600 mt-2">
                  {branchOptions.length} branch
                  {branchOptions.length > 1 ? "es" : ""} available
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Owner
              </label>
              <Select
                {...selectProps}
                value={
                  userOptions.find((item) => item.value === formData.ownerId) ||
                  null
                }
                onChange={(option) => {
                  setFormData((previous) => ({
                    ...previous,
                    ownerId: option?.value || 0,
                  }));
                }}
                options={userOptions}
                placeholder="Select owner"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                GSTIN Number
              </label>
              <input
                type="text"
                name="gstinNumber"
                value={formData.gstinNumber}
                onChange={handleChange}
                placeholder="Enter GSTIN"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile
              </label>
              <input
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Enter mobile"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AMC Date
              </label>
              <input
                type="date"
                name="amcDate"
                value={formData.amcDate}
                onChange={handleChange}
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Person Name
              </label>
              <input
                type="text"
                name="contactPersonName"
                value={formData.contactPersonName}
                onChange={handleChange}
                placeholder="Contact person name"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Person Designation
              </label>
              <input
                type="text"
                name="contactPersonDesignation"
                value={formData.contactPersonDesignation}
                onChange={handleChange}
                placeholder="Designation"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Person Mobile
              </label>
              <input
                type="text"
                name="contactPersonMobile"
                value={formData.contactPersonMobile}
                onChange={handleChange}
                placeholder="Contact mobile"
                className="w-full h-12 px-4 inputBox"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Person Email
              </label>
              <input
                type="email"
                name="contactPersonEmail"
                value={formData.contactPersonEmail}
                onChange={handleChange}
                placeholder="Contact email"
                className="w-full h-12 px-4 inputBox"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
  <input
    type="checkbox"
    checked={formData.isActive === 1}
    onChange={(e) => {
      setFormData((previous) => ({
        ...previous,
        isActive: e.target.checked ? 1 : 0,
      }));
    }}
    className="w-4 h-4 accent-[#042E41]"
  />

  <label className="text-sm font-medium text-[#042E41]">
    Active
  </label>
</div>

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 addButton"
            >
              Add Client
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddClient;