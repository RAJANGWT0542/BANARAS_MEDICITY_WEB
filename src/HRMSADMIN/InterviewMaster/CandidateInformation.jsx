

import React, { useState, useEffect } from "react";
import { getDepartments, getDesignations } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const CandidateInformation = ({ formData, handleChange }) => {
  const { user } = useAuth();
  const companyId = user?.CompanyId || user?.CopanyId;
  const branchId = user?.BranchId;

  const [departmentList, setDepartmentList] = useState([]);
  const [designationList, setDesignationList] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [loadingDesigs, setLoadingDesigs] = useState(false);

  // Fetch departments on mount / companyId / branchId change
  useEffect(() => {
    fetchDepartments();
  }, [companyId, branchId]);

  // Fetch designations whenever departmentId changes
  useEffect(() => {
    if (formData.departmentId) {
      fetchDesignations(formData.departmentId);
    } else {
      setDesignationList([]);
    }
  }, [formData.departmentId]);

  const fetchDepartments = async () => {
    try {
      setLoadingDepts(true);
      const res = await getDepartments(companyId, branchId);
      let list = [];
      if (Array.isArray(res)) {
        list = res;
      } else if (res?.status === 1 || res?.status === "1" || res?.statusCode === 200) {
        list = res?.data || [];
      } else if (res?.data && Array.isArray(res.data)) {
        list = res.data;
      }
      setDepartmentList(list);
    } catch (err) {
      console.error("Error fetching departments:", err);
      setDepartmentList([]);
    } finally {
      setLoadingDepts(false);
    }
  };

  const fetchDesignations = async (deptId) => {
    try {
      setLoadingDesigs(true);
      const res = await getDesignations(deptId);
      let list = [];
      if (Array.isArray(res)) {
        list = res;
      } else if (res?.status === 1 || res?.status === "1" || res?.statusCode === 200) {
        list = res?.data || [];
      } else if (res?.data && Array.isArray(res.data)) {
        list = res.data;
      }
      setDesignationList(list);
    } catch (err) {
      console.error("Error fetching designations:", err);
      setDesignationList([]);
    } finally {
      setLoadingDesigs(false);
    }
  };

  const handleDepartmentChange = (e) => {
    const selectedDeptId = e.target.value;
    handleChange({ target: { name: "departmentId", value: selectedDeptId } });
    handleChange({ target: { name: "designationId", value: "" } });
    handleChange({ target: { name: "positionAppliedFor", value: "" } });
  };

  const handleDesignationChange = (e) => {
    const selectedDesigId = e.target.value;
    const desigObj = designationList.find(
      (item) => String(item.DesignationId ?? item.designationId) === String(selectedDesigId)
    );
    const desigName = desigObj ? (desigObj.DesignationName ?? desigObj.designationName) : "";

    handleChange({ target: { name: "designationId", value: selectedDesigId } });
    handleChange({ target: { name: "positionAppliedFor", value: desigName } });
  };

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
      {/* Section Header */}
      <div
        className="px-4 py-2 text-sm font-semibold text-white"
        style={{ backgroundColor: "#042e41" }}
      >
        1. Candidate Information
      </div>

      {/* Section Content */}
      <div className="p-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[90px_1fr]">
          {/* ================= PHOTO ================= */}
          <div className="flex flex-col items-center">
            <div className="flex h-[75px] w-[75px] items-center justify-center overflow-hidden rounded-full bg-slate-200">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
              </svg>
            </div>

            <button
              type="button"
              className="mt-2 rounded border border-blue-500 bg-white px-2 py-1 text-[11px] font-medium text-blue-600 hover:bg-blue-50"
            >
              Upload Photo
            </button>

            <span className="mt-1 text-[9px] text-slate-400">
              JPG/PNG (Max 2 MB)
            </span>
          </div>

          {/* ================= FORM FIELDS ================= */}
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2 lg:grid-cols-5">
            {/* Candidate Name */}
            <div className="lg:col-span-2">
              <FormLabel label="Candidate Name" required />

              <input
                type="text"
                name="candidateName"
                value={formData.candidateName}
                onChange={handleChange}
                placeholder="Enter full name"
                className="inputBox w-full px-4 capitalize"
              />
            </div>

            {/* Gender */}
            <div>
              <FormLabel label="Gender" required />
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="inputBox w-full px-4"
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Date of Birth */}
            <div>
              <FormLabel label="Date of Birth" required />
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full inputBox px-4"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <FormLabel label="Mobile Number" required />

              <input
                type="tel"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="Enter mobile number"
                className="inputBox px-4 w-full"
                maxLength={10}
              />
            </div>

            {/* Email */}
            <div className="lg:col-span-2">
              <FormLabel label="Email ID" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email ID"
                className="inputBox px-4 w-full"
              />
            </div>

            {/* Department (Rearranged: First) */}
            <div>
              <FormLabel label="Department" required />

              <select
                name="departmentId"
                value={formData.departmentId || ""}
                onChange={handleDepartmentChange}
                className="inputBox px-4 w-full"
                disabled={loadingDepts}
              >
                <option value="">
                  {loadingDepts ? "Loading departments..." : "Select Department"}
                </option>
                {departmentList.map((dept) => {
                  const dId = dept.DepartmentId ?? dept.departmentId;
                  const dName = dept.DepartmentName ?? dept.departmentName;
                  return (
                    <option key={dId} value={dId}>
                      {dName}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Position Applied For / Designation (Rearranged: Immediately After Department) */}
            <div>
              <FormLabel label="Position Applied For" required />

              <select
                name="designationId"
                value={formData.designationId || ""}
                onChange={handleDesignationChange}
                className="inputBox px-4 w-full"
                disabled={!formData.departmentId || loadingDesigs}
              >
                <option value="">
                  {loadingDesigs
                    ? "Loading positions..."
                    : !formData.departmentId
                    ? "Select Department First"
                    : "Select Position"}
                </option>
                {designationList.map((desig) => {
                  const desigId = desig.DesignationId ?? desig.designationId;
                  const desigName = desig.DesignationName ?? desig.designationName;
                  return (
                    <option key={desigId} value={desigId}>
                      {desigName}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Application Date */}
            <div>
              <FormLabel label="Application Date" required />

              <input
                type="date"
                name="applicationDate"
                value={formData.applicationDate}
                onChange={handleChange}
                className="inputBox px-4 w-full"
              />
            </div>

            {/* Interview Date */}
            <div>
              <FormLabel label="Interview Date" required />

              <input
                type="date"
                name="interviewDate"
                value={formData.interviewDate}
                onChange={handleChange}
                className="inputBox px-4 w-full"
              />
            </div>

            {/* Interview Time */}
            <div>
              <FormLabel label="Interview Time" required />

              <input
                type="time"
                name="interviewTime"
                value={formData.interviewTime}
                onChange={handleChange}
                className="inputBox px-4 w-full"
              />
            </div>

            {/* Source of Application */}
            <div>
              <FormLabel label="Source of Application" />

              <select
                name="sourceOfApplication"
                value={formData.sourceOfApplication}
                onChange={handleChange}
                className="inputBox px-4 w-full"
              >
                <option value="">Select Source</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Indeed">Indeed</option>
                <option value="Naukri">Naukri</option>
                <option value="Referral">Referral</option>
                <option value="Walk-in">Walk-in</option>
              </select>
            </div>

            {/* Current Location */}
            <div>
              <FormLabel label="Current Location" />

              <input
                type="text"
                name="currentLocation"
                value={formData.currentLocation}
                onChange={handleChange}
                placeholder="Enter current location"
                className="inputBox px-4 w-full"
              />
            </div>

            {/* Expected CTC */}
            <div>
              <FormLabel label="Expected CTC (₹)" />

              <input
                type="number"
                name="expectedCTC"
                value={formData.expectedCTC}
                onChange={handleChange}
                placeholder="Enter expected CTC"
                className="inputBox px-4 w-full"
              />
            </div>

            {/* Notice Period */}
            <div>
              <FormLabel label="Notice Period" />

              <select
                name="noticePeriod"
                value={formData.noticePeriod}
                onChange={handleChange}
                className="inputBox px-4 w-full"
              >
                <option value="">Select</option>
                <option value="Immediate">Immediate</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
              </select>
            </div>

            {/* Total Experience */}
            <div>
              <FormLabel label="Total Experience" />

              <div className="flex gap-2">
                <input
                  type="number"
                  name="totalExperienceYears"
                  value={formData.totalExperienceYears}
                  onChange={handleChange}
                  placeholder="Years"
                  className="inputBox px-4 w-full"
                />

                <input
                  type="number"
                  name="totalExperienceMonths"
                  value={formData.totalExperienceMonths}
                  onChange={handleChange}
                  placeholder="Months"
                  className="inputBox px-4 w-full"
                />
              </div>
            </div>

            {/* Current CTC */}
            <div>
              <FormLabel label="Current CTC (₹)" />

              <input
                type="number"
                name="currentCTC"
                value={formData.currentCTC}
                onChange={handleChange}
                placeholder="Enter current CTC"
                className="inputBox px-4 w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* Reusable label */

const FormLabel = ({ label, required = false }) => {
  return (
    <label className="mb-1 block text-[12px] font-medium text-slate-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
  );
};

export default CandidateInformation;