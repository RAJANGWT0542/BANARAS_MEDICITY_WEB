import React, { useEffect, useState } from 'react'
import Select from 'react-select'
import {
    FaLayerGroup,
    FaBars,
    FaTag,
    FaPlus,
    FaSave,
    FaTimes,
    FaInfoCircle,
} from 'react-icons/fa'
import { toast } from 'react-toastify'
import { getOrgCategoryApi, addSubCategoryApi } from '../../../Api/kaizen'
import { useKAuth } from '../../../hook/KAuthContext'

function AddSubCategory({ onClose }) {
    const [categoryList, setCategoryList] = useState([])
    const [subCategoryName, setSubCategoryName] = useState("")
    const [categoryId, setCategoryId] = useState("")
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const { refreshKey, refreshApp } = useKAuth()

    useEffect(() => {
        getCategoryList()
    }, [refreshKey])

    const getCategoryList = async () => {
        try {
            const response = await getOrgCategoryApi()
            console.log("category res:", response)
            setCategoryList(response?.data || [])
        } catch (error) {
            console.log("category error:", error)
            setCategoryList([])
        }
    }

    const categoryOptions = categoryList
        .filter((item) => item.isActive === 1)
        .map((item) => ({
            value: item.id,
            label: item.categoryName,
        }))

    const selectStyles = {
        control: (base, state) => ({
            ...base,
            minHeight: "42px",
            borderRadius: "10px",
            borderColor: state.isFocused ? "#3b82f6" : "#d1d5db",
            boxShadow: state.isFocused ? "0 0 0 1px #3b82f6" : "none",
            "&:hover": {
                borderColor: "#3b82f6",
            },
            fontSize: "14px",
            backgroundColor: "#ffffff",
        }),

        menu: (base) => ({
            ...base,
            zIndex: 9999,
            borderRadius: "10px",
            overflow: "hidden",
            boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
        }),

        menuPortal: (base) => ({
            ...base,
            zIndex: 9999,
        }),

        option: (base, state) => ({
            ...base,
            fontSize: "14px",
            padding: "10px 14px",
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

        indicatorSeparator: (base) => ({
            ...base,
            backgroundColor: "#e5e7eb",
        }),
    }

    const validate = () => {
        const newErrors = {}
        if (!categoryId) {
            newErrors.categoryId = "Please select a category"
        }
        if (!subCategoryName.trim()) {
            newErrors.subCategoryName = "Sub category name is required"
        }
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validate()) return
        const payload = {
            categoryId: categoryId,
            subCategoryName: subCategoryName.trim(),
        }
        try {
            setLoading(true)
            const response = await addSubCategoryApi(payload)
            toast.success("Sub category added successfully")
            refreshApp()
            handleReset()
            onClose?.()
        } catch (error) {
            console.log("subcategory error:", error)
            toast.error("Error while adding sub category")
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        setCategoryId("")
        setSubCategoryName("")
        setErrors({})
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full  mx-auto space-y-6"
        >
            <div className="">
                {/* BODY */}
                <div className="px-6 space-y-6">
                    {/* CATEGORY */}
                    <div>
                        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-800 mb-1.5">
                           
                            Category
                            <span className="text-red-500">*</span>
                        </label>

                        <Select
                            value={
                                categoryOptions.find(
                                    (option) => option.value === Number(categoryId)
                                ) || null
                            }
                            onChange={(selectedOption) => {
                                setCategoryId(selectedOption?.value || "")
                                setErrors((prev) => ({ ...prev, categoryId: "" }))
                            }}
                            options={categoryOptions}
                            placeholder="Select category"
                            isClearable
                            isSearchable
                            styles={selectStyles}
                            menuPortalTarget={document.body}
                            className="react-select"
                            classNamePrefix="react-select"

                        />
                    </div>

                    {/* SUB CATEGORY NAME */}
                    {categoryId &&<div>
                        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-800 mb-1.5">
                            <span className="text-gray-500">
                                <FaTag />
                            </span>
                            Sub Category Name
                            <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <input
                                type="text"
                                value={subCategoryName}
                                onChange={(e) => {
                                    setSubCategoryName(e.target.value)
                                    setErrors((prev) => ({
                                        ...prev,
                                        subCategoryName: "",
                                    }))
                                }}
                                placeholder="Enter sub category name"
                                className={`w-full rounded-lg border px-3 py-2.5 text-sm inputBox ${
                                    errors.subCategoryName
                                        ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                }`}
                            />
                        </div>

                        {errors.subCategoryName ? (
                            <p className="mt-1 text-xs text-red-500">
                                {errors.subCategoryName}
                            </p>
                        ) : (
                            <p className="mt-1 text-xs text-gray-500">
                                This name will be displayed in sub category list
                            </p>
                        )}
                    </div>}

                    {/* INFO */}
                    <div className="flex items-start gap-2 rounded-lg bg-[#042E41]/10 border-[#042E41]/40 px-3 py-2.5">
                        <FaInfoCircle className="h-3.5 w-3.5 textColor mt-0.5 shrink-0" />
                        <p className="text-xs textColor">
                            Make sure the sub category name is unique and clearly
                            related to the selected category.
                        </p>
                    </div>
                </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={() => {
                        handleReset()
                        onClose?.()
                    }}
                    className="inline-flex pointer items-center gap-2 rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    <FaTimes className="h-3.5 w-3.5" />
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 addButton px-5 py-2 text-sm font-medium text-white"
                >
                    {loading ? (
                        <>
                            <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <FaSave className="h-3.5 w-3.5" />
                            Save
                        </>
                    )}
                </button>
            </div>
        </form>
    )
}

export default AddSubCategory