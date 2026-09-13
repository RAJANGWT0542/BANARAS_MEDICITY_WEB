import React, { useEffect, useState } from "react";
import Select from "react-select";

import {
  getOrgCategoryApi,
  getOrgSubCategoryApi,
  getActiveUserByRoleNameApi,
  createNewExpensionApi,
} from "../../../Api/kaizen";

import {
  FaInfoCircle,
  FaTag,
  FaCalendarAlt,
  FaRupeeSign,
  FaStar,
  FaShieldAlt,
  FaList,
  FaBars,
  FaClipboardList,
  FaUser,
  FaAlignLeft,
  FaStickyNote,
  FaPlus,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { useKAuth } from "../../../hook/KAuthContext";
import Modal from '../../components/Modal'
import AddCategory from "./AddCategory";
import AddSubCategory from "./AddSubCategory";

function AddExpense({ onClose }) {
  const { refreshApp } = useKAuth();

  const [form, setForm] = useState({
    name: "",
    expensionDate: "",
    price: "",
    status: "",
    category: "",
    subCategory: "",
    currentHolder: "",
    description: "",
    remark: "",
  });

  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [users, setUsers] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [currentHolderId, setCurrentHolderId] = useState("");
  const [errors, setErrors] = useState({});
  const [addCategoryModal,setAddCategoryModal] = useState(false)
  const [addSubCategoryModal,setAddSubCategoryModal] = useState(false)

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  useEffect(() => {
    getOrgCategoryData();
    getActiveUsers();
  }, []);

  const getOrgCategoryData = async () => {
    try {
      const response = await getOrgCategoryApi();
      console.log(response, "category");
      setCategory(response?.data || []);
    } catch (error) {
      console.log(error, "category error");
      setCategory([]);
    }
  };

  const getSubCategory = async (categoryId) => {
    try {
      const response = await getOrgSubCategoryApi(categoryId);
      console.log(response, "subcategory");
      setSubCategory(response?.data || []);
    } catch (error) {
      console.log(error, "subcategory error");
      setSubCategory([]);
    }
  };

  const getActiveUsers = async () => {
    try {
      const response = await getActiveUserByRoleNameApi("all");
      console.log(response, "active users");
      setUsers(response?.data || []);
    } catch (error) {
      console.log(error, "active users error");
      setUsers([]);
    }
  };

  const categoryOptions = category
    .filter((item) => item.isActive === 1)
    .map((item) => ({
      value: item.id,
      label: item.categoryName,
    }));

  const subCategoryOptions = subCategory
    .filter((item) => item.isActive === 1)
    .map((item) => ({
      value: item.id,
      label: item.subCategoryName,
    }));

  const userOptions = users
    .filter((user) => user.isActive === 1)
    .map((user) => ({
      value: user.id,
      label: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      user: user,
    }));

  const statusOptions = [
    {
      value: "In Use (Working Condition)",
      label: "In Use (Working Condition)",
    },
    {
      value: "Intact/Unused",
      label: "Intact/Unused",
    },
    {
      value: "Used",
      label: "Used",
    },
    {
      value: "Expired",
      label: "Expired",
    },
  ];

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "40px",
      borderRadius: "8px",
      borderColor: state.isFocused ? "#3b82f6" : "#d1d5db",
      boxShadow: state.isFocused ? "0 0 0 1px #3b82f6" : "none",
      "&:hover": {
        borderColor: "#3b82f6",
      },
      fontSize: "14px",
    }),

    menu: (base) => ({
      ...base,
      zIndex: 9999,
    }),

    menuPortal: (base) => ({
      ...base,
      zIndex: 9999,
    }),

    option: (base, state) => ({
      ...base,
      fontSize: "14px",
      padding: "10px 12px",
      backgroundColor: state.isSelected
        ? "#2563eb"
        : state.isFocused
        ? "#eff6ff"
        : "#ffffff",
      color: state.isSelected ? "#ffffff" : "#1f2937",
      cursor: "pointer",
    }),

    placeholder: (base) => ({
      ...base,
      color: "#9ca3af",
    }),

    singleValue: (base) => ({
      ...base,
      color: "#1f2937",
    }),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) {
      newErrors.name = "This field is required";
    }
    if (!form.expensionDate) {
      newErrors.expensionDate = "This field is required";
    }
    if (!form.price) {
      newErrors.price = "This field is required";
    }
    if (!form.status) {
      newErrors.status = "This field is required";
    }

    if (!form.category) {
      newErrors.category = "This field is required";
    }

    if (!form.subCategory) {
      newErrors.subCategory = "This field is required";
    }

    if (!form.currentHolder) {
      newErrors.currentHolder = "This field is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      name: form.name,
      expensionDate: form.expensionDate,
      price: form.price,
      status: form.status,
      category: form.category,
      subCategory: form.subCategory,
      currentHolder: form.currentHolder,
      description: form.description,
      remark: form.remark,
    };

    try {
      const response = await createNewExpensionApi(payload);
      toast.success("New Expense Added Successfully");
      refreshApp();
      handleReset();
      onClose();
      console.log(response);
    } catch (error) {
      toast.error("Error while adding new expense");
    }
  };

  const handleReset = () => {
    setForm({
      name: "",
      expensionDate: "",
      price: "",
      status: "",
      category: "",
      subCategory: "",
      currentHolder: "",
      description: "",
      remark: "",
    });

    setCategoryId("");
    setSubCategoryId("");
    setCurrentHolderId("");

    setSubCategory([]);
    setErrors({});
  };

  return (
    <div>

    
    <form onSubmit={handleSubmit} className="w-full  mx-auto space-y-2" >
      {/* BASIC INFORMATION */}
      <SectionCard
        title="Basic Information"
        icon={<FaInfoCircle />}
        iconBg="bg-green-100 text-green-600"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* NAME */}
          <Field
            label="Name"
            required
            icon={<FaTag />}
            hint="Product or expense name"
            error={errors.name}
          >
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Enter name of product"
              className={`w-full inputBox px-3 ${
                errors.name
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              }`}
            />

            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <FaStar />
            </span>
          </Field>

          {/* EXPENSE DATE */}
          <Field
            label="Expense Date"
            required
            icon={<FaCalendarAlt />}
            hint="Date of expense"
            error={errors.expensionDate}
          >
            <input
              type="date"
              value={form.expensionDate}
              onChange={(e) => handleChange("expensionDate", e.target.value)}
              className={`w-full inputBox px-3 ${
                errors.expensionDate
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              }`}
            />
          </Field>

          {/* PRICE */}
          <Field
            label="Price"
            required
            icon={<FaRupeeSign />}
            hint="Price in INR"
            error={errors.price}
          >
            <input
              type="number"
              value={form.price}
              onChange={(e) => handleChange("price", e.target.value)}
              placeholder="0"
              className={`w-full inputBox px-3 ${
                errors.price
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              }`}
            />

            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <FaRupeeSign />
            </span>
          </Field>

          {/* STATUS */}
          <Field
            label="Status"
            required
            icon={<FaShieldAlt />}
            error={errors.status}
          >
            <Select
              value={
                statusOptions.find((option) => option.value === form.status) ||
                null
              }
              onChange={(selectedOption) => {
                handleChange("status", selectedOption?.value || "");
              }}
              options={statusOptions}
              placeholder="Select status"
              isClearable
              isSearchable
              className="react-select"
              classNamePrefix="react-select"
            />
          </Field>
        </div>
      </SectionCard>

      {/* CATEGORY DETAILS */}
      <SectionCard
        title="Category Details"
        icon={<FaList />}
        iconBg="bg-green-100 text-green-600"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CATEGORY */}
          <Field
            label="Category"
            required
            icon={<FaBars />}
            error={errors.category}
          >
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <Select
                  value={
                    categoryOptions.find(
                      (option) => option.value === Number(categoryId)
                    ) || null
                  }
                  onChange={(selectedOption) => {
                    const selectedId = selectedOption?.value || "";
                    const selectedName = selectedOption?.label || "";

                    setCategoryId(selectedId);
                    handleChange("category", selectedName);

                    setSubCategoryId("");
                    handleChange("subCategory", "");
                    setSubCategory([]);

                    if (selectedId) {
                      getSubCategory(selectedId);
                    }
                  }}
                  options={categoryOptions}
                  placeholder="Select category"
                  isClearable
                  isSearchable
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              <button
              onClick={()=>setAddCategoryModal(true)}
                type="button"
                className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-full addButton"
                title="Add new category"
              >
                <FaPlus className="h-4 w-4" />
              </button>
            </div>
          </Field>

          {/* SUB CATEGORY */}
          <Field
            label="Sub Category"
            required
            icon={<FaBars />}
            hint="Select category first"
            error={errors.subCategory}
          >
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <Select
                  value={
                    subCategoryOptions.find(
                      (option) => option.value === Number(subCategoryId)
                    ) || null
                  }
                  onChange={(selectedOption) => {
                    const selectedId = selectedOption?.value || "";
                    const selectedName = selectedOption?.label || "";

                    setSubCategoryId(selectedId);
                    handleChange("subCategory", selectedName);
                  }}
                  options={subCategoryOptions}
                  placeholder={
                    categoryId ? "Select sub category" : "Select category first"
                  }
                  isDisabled={!categoryId}
                  isClearable
                  isSearchable
                  className="react-select"
                  classNamePrefix="react-select"
                />
              </div>

              <button
                onClick={()=>setAddSubCategoryModal(true)}
                type="button"
                // disabled={!categoryId}
                className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-full addButton"
                title="Add new sub category"
              >
                <FaPlus className="h-4 w-4" />
              </button>
            </div>
          </Field>
        </div>
      </SectionCard>

      {/* ADDITIONAL DETAILS */}
      <SectionCard
        title="Additional Details"
        icon={<FaClipboardList />}
        iconBg="bg-green-100 text-green-600"
      >
        <div className="space-y-6">
          {/* CURRENT HOLDER */}
          <Field
            label="Current Holder"
            required
            icon={<FaUser />}
            hint="Person responsible"
            error={errors.currentHolder}
          >
            <Select
              value={
                userOptions.find(
                  (option) => option.value === Number(currentHolderId)
                ) || null
              }
              onChange={(selectedOption) => {
                const selectedId = selectedOption?.value || "";
                const selectedName = selectedOption?.label || "";

                setCurrentHolderId(selectedId);
                handleChange("currentHolder", selectedName);
              }}
              options={userOptions}
              placeholder="Select holder"
              isClearable
              isSearchable
              styles={selectStyles}
              className="react-select"
              classNamePrefix="react-select"
              formatOptionLabel={(option) => (
                <div>
                  <div className="font-medium text-gray-800">
                    {option.user.firstName} {option.user.lastName}
                  </div>

                  <div className="text-xs text-gray-500">
                    {option.user.role}
                    {option.user.email ? ` • ${option.user.email}` : ""}
                  </div>
                </div>
              )}
            />
          </Field>

          {/* DESCRIPTION */}
          <Field
            label="Description"
            icon={<FaAlignLeft />}
            hint="Detailed expense description"
          > 
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Enter detailed description"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm textarea resize-y"
            />
          </Field>

          {/* REMARK */}
          <Field
            label="Remark"
            icon={<FaStickyNote />}
            hint="Additional notes or comments"
          >
            <textarea
              rows={4}
              value={form.remark}
              onChange={(e) => handleChange("remark", e.target.value)}
              placeholder="Enter any remarks"
              className="w-full  textarea px-3 py-2 text-sm resize-y"
            />
          </Field>
        </div>
      </SectionCard>

      {/* FOOTER */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-lg addButton px-5 py-2 text-sm font-medium "
        >
          Save Expense
        </button>
      </div>
    </form>
    <Modal
    isOpen={addCategoryModal}
    onClose={()=>setAddCategoryModal(false)}
    title="Add Category"
    subtitle='fill all the fields'
    maxWidth="max-w-2xl"
    >
      <AddCategory onClose={()=>setAddCategoryModal(false)} onSelect={(data)=>{
        setAddCategoryModal(false)
        refreshApp()
      }}/>

    </Modal>
    <Modal
    isOpen={addSubCategoryModal}
    onClose={()=>setAddSubCategoryModal(false)}
    title="Add Sub Category"
    maxWidth="max-w-2xl"
    subtitle="Create a new sub category under an existing category"
    
    >
      <AddSubCategory onClose={()=>setAddSubCategoryModal(false)} onSelect={(data)=>{
        setAddSubCategoryModal(false)
        refreshApp()
      }}/>

    </Modal>
    </div>
  );
}

/* SECTION CARD */
function SectionCard({ title, icon, iconBg, children }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
        <span
          className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${iconBg}`}
        >
          {icon}
        </span>

        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>

      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

/* FIELD */
function Field({ label, required, icon, hint, error, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-medium text-gray-800 mb-1.5">
        {icon && <span className="text-gray-500">{icon}</span>}

        {label}

        {required && <span className="text-red-500">*</span>}
      </label>

      <div className="relative">{children}</div>

      {hint && !error && (
        <p className="mt-1 text-xs text-gray-500">{hint}</p>
      )}

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default AddExpense;