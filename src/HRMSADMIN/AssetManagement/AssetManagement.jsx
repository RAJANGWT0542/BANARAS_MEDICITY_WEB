
import { useEffect, useMemo, useState } from "react";
import { FiPlus } from "react-icons/fi";

import AssetSummaryCards from "./AssetSummaryCards";
import AssetOverview from "./AssetOverview";
import AssetInventory from "./AssetInventory";
import AssetFormModal from "./AssetFormModal";

import { useAuth } from "../../../hook/AuthContext";
import { getAllEmployeeListApi } from "../../../Api/hrms";


const emptyForm = {
  name: "",
  category: "Laptop",
  serialNumber: "",
  employee: "",
  employeeId: "",
  department: "",
  designation: "",
  issueDate: "",
  status: "Available",
};

export default function AssetManagement() {
  const { user } = useAuth();

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  // Asset records.
  const [assets, setAssets] = useState([]);

  // Employee API state.
  const [employees, setEmployees] = useState([]);
  const [employeeLoading, setEmployeeLoading] = useState(false);
  const [employeeError, setEmployeeError] = useState("");

  // Search and filter state.
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");

  // Modal and form state.
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  // --------------------------------------------------
  // 1. Fetch employees from the existing employee API.
  // --------------------------------------------------
  useEffect(() => {
    if (companyId == null || branchId == null) return;

    let isMounted = true;

    const fetchEmployees = async () => {
      try {
        setEmployeeLoading(true);
        setEmployeeError("");

        const response = await getAllEmployeeListApi({
          companyId,
          branchId,
        });

        console.log("EMPLOYEE API RESPONSE:", response);

        // Your API response contains:
        // { status: 1, message: "...", data: [...] }
        const employeeList = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : Array.isArray(response)
              ? response
              : [];

        if (response?.status === 0) {
          throw new Error(
            response?.message || "Failed to fetch employees."
          );
        }

        if (isMounted) {
          setEmployees(employeeList);
        }
      } catch (error) {
        console.error("All Employee List API Error:", error);

        if (isMounted) {
          setEmployees([]);
          setEmployeeError(
            error?.message || "Unable to load employees."
          );
        }
      } finally {
        if (isMounted) {
          setEmployeeLoading(false);
        }
      }
    };

    fetchEmployees();

    return () => {
      isMounted = false;
    };
  }, [companyId, branchId]);

  // --------------------------------------------------
  // 2. Calculate dashboard summary.
  // --------------------------------------------------
  const summary = useMemo(
    () => ({
      total: assets.length,
      assigned: assets.filter(
        (asset) => asset.status === "Assigned"
      ).length,
      available: assets.filter(
        (asset) => asset.status === "Available"
      ).length,
      repair: assets.filter(
        (asset) => asset.status === "Under Repair"
      ).length,
    }),
    [assets]
  );

  // --------------------------------------------------
  // 3. Search and filter assets.
  // --------------------------------------------------
  const filteredAssets = useMemo(() => {
    const query = search.toLowerCase().trim();

    return assets.filter((asset) => {
      const matchesSearch = [
        asset.name,
        asset.serialNumber,
        asset.employee,
        asset.employeeId,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      const matchesCategory =
        category === "All Categories" ||
        asset.category === category;

      const matchesStatus =
        status === "All Status" ||
        asset.status === status;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [assets, search, category, status]);

  // --------------------------------------------------
  // 4. Open modal for adding an asset.
  // --------------------------------------------------
  const handleAddAsset = () => {
    setEditingAsset(null);
    setForm({ ...emptyForm });
    setIsModalOpen(true);
  };

  // --------------------------------------------------
  // 5. Open modal for editing an existing asset.
  // --------------------------------------------------
  const handleEditAsset = (asset) => {
    setEditingAsset(asset);

    // Find the employee using the actual numeric EmployeeId.
    const selectedEmployee = employees.find(
      (employee) =>
        String(employee.EmployeeId) ===
        String(asset.employeeId)
    );

    setForm({
      ...emptyForm,
      ...asset,

      employeeId: selectedEmployee
        ? String(selectedEmployee.EmployeeId)
        : "",

      employee: selectedEmployee?.EmployeeName || "",
      department: selectedEmployee?.DepartmentName || "",
      designation: selectedEmployee?.DesignationName || "",

      issueDate: asset.issueDate === "—"
        ? ""
        : asset.issueDate,
    });

    setIsModalOpen(true);
  };

  // --------------------------------------------------
  // 6. Save asset.
  // Currently saves locally.
  // The payload is prepared for the future POST/PUT API.
  // --------------------------------------------------
  const handleSaveAsset = (e) => {
    e.preventDefault();

    // Get the selected employee from the API list.
    const selectedEmployee = employees.find(
      (employee) =>
        String(employee.EmployeeId) ===
        String(form.employeeId)
    );

    // EmployeeId must be a number in the API payload.
    const employeeId = selectedEmployee
      ? Number(selectedEmployee.EmployeeId)
      : null;

    const isAssigned = employeeId !== null;

    // Example request body for future API integration.
    const payload = {
      assetName: form.name.trim(),
      category: form.category,
      serialNumber: form.serialNumber.trim(),
      employeeId,
      issueDate: isAssigned
        ? form.issueDate || null
        : null,
      status: isAssigned
        ? "Assigned"
        : form.status === "Assigned"
          ? "Available"
          : form.status,
    };

    console.log("ADD / UPDATE ASSET PAYLOAD:", payload);

    // Prevent an invalid employee assignment.
    if (form.employeeId && !selectedEmployee) {
      console.error("Selected employee was not found.");
      return;
    }

    // Local record for displaying the dashboard.
    // Department and designation are display-only fields.
    const assetData = {
      name: form.name.trim(),
      category: form.category,
      serialNumber: form.serialNumber.trim(),

      // Employee ID in the table is a display label.
      // The API payload above contains the numeric EmployeeId.
      employee: selectedEmployee?.EmployeeName || "—",
      employeeId: selectedEmployee
        ? String(selectedEmployee.EmployeeId)
        : "—",

      department: selectedEmployee?.DepartmentName || "",
      designation: selectedEmployee?.DesignationName || "",

      issueDate: isAssigned
        ? form.issueDate || "—"
        : "—",

      status: payload.status,
    };

    // Update existing asset locally.
    if (editingAsset) {
      setAssets((previous) =>
        previous.map((asset) =>
          asset.id === editingAsset.id
            ? { ...asset, ...assetData }
            : asset
        )
      );
    } else {
      // Add a new asset locally.
      setAssets((previous) => [
        {
          id: Date.now(),
          ...assetData,
        },
        ...previous,
      ]);
    }

    setIsModalOpen(false);
    setEditingAsset(null);
    setForm({ ...emptyForm });
  };

  // --------------------------------------------------
  // 7. Show assigned assets.
  // --------------------------------------------------
  const handleViewAssigned = () => {
    setSearch("");
    setCategory("All Categories");
    setStatus("Assigned");
  };

  // --------------------------------------------------
  // 8. Export all assets to CSV.
  // --------------------------------------------------
  const exportAllAssets = () => {
    const columns = [
      "Asset Name",
      "Category",
      "Serial Number",
      "Employee",
      "Employee ID",
      "Issue Date",
      "Status",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = assets.map((asset) =>
      [
        asset.name,
        asset.category,
        asset.serialNumber,
        asset.employee,
        asset.employeeId,
        asset.issueDate,
        asset.status,
      ]
        .map(escapeCSV)
        .join(",")
    );

    const csv = [
      columns.map(escapeCSV).join(","),
      ...rows,
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "all-company-assets.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // --------------------------------------------------
  // 9. Render dashboard.
  // --------------------------------------------------
  return (
    <div className="min-h-screen bg-[#f5f7fa] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Asset Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage company assets, employee assignments and returns.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
          
            <button
              type="button"
              onClick={handleAddAsset}
              className="inline-flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#06445c]"
            >
              <FiPlus size={18} />
              Add Asset
            </button>
          </div>
        </div>

        {/* Employee API error */}
        {employeeError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {employeeError}
          </div>
        )}

        {/* Summary cards */}
        <AssetSummaryCards summary={summary} />

        {/* Overview and quick actions */}
        <AssetOverview
          summary={summary}
          onAddAsset={handleAddAsset}
          onViewAssigned={handleViewAssigned}
        />

        {/* Inventory table */}
        <AssetInventory
          assets={filteredAssets}
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          status={status}
          setStatus={setStatus}
          onEditAsset={handleEditAsset}
        />

        {/* Add / Edit Asset modal */}
        <AssetFormModal
          isOpen={isModalOpen}
          editingAsset={editingAsset}
          form={form}
          setForm={setForm}
          employees={employees}
          employeeLoading={employeeLoading}
          onSave={handleSaveAsset}
          onClose={() => setIsModalOpen(false)}
        />

      </div>
    </div>
  );
}
