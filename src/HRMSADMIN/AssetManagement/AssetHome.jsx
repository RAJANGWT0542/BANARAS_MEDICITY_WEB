import { useEffect, useMemo, useState } from 'react';
import { FiPlus } from 'react-icons/fi';

import AssetSummaryCards from './AssetSummaryCards';
import AssetOverview from './AssetOverview';
import AssetInventory from './AssetInventory';
import AssetFormModal from './AssetFormModal';

import { useAuth } from '../../../hook/AuthContext';
import { manageAssetAllocationApi, getAssetDashboardSummaryApi } from '../../../Api/hrms';
import { useDispatch, useSelector } from 'react-redux';
import { getEmployeesByBranchIds } from '../../app/features/adminHrSlice';
import { useQuery } from '@tanstack/react-query';
import DateRangePicker from '../../utils/DateRangePicker';

const getCurrentMonthRange = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);

  const format = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return {
    fromDate: format(start),
    toDate: format(end),
  };
};

const emptyForm = {
  allocationId: null,
  assetId: '',
  assetCode: '',
  assetName: '',
  categoryName: '',
  serialNumber: '',
  availableQty: 0,
  qty: 1,
  employeeId: '',
  employee: '',
  department: '',
  designation: '',
  allocationDate: new Date().toISOString().split('T')[0],
  expectedReturnDate: '',
  actualReturnDate: '',
  allocationStatus: 'Allocated',
  remarks: '',
};

export default function AssetHome() {
  const { user, refreshKey } = useAuth();
  const branchId = user?.BranchId;
  const departmentId = user?.DepartmentId;
  const roleName = user?.RoleName;

  // Date range state defaulting to current month (e.g. 2026-10-01 to 2026-10-31)
  const [{ fromDate, toDate }, setDateRange] = useState(() => getCurrentMonthRange());

  const handleDateChange = (newFromDate, newToDate) => {
    setDateRange({
      fromDate: newFromDate,
      toDate: newToDate,
    });
  };

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [status, setStatus] = useState('All Status');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const { allEmployees, loading } = useSelector((state) => state.adminHr);

  const dispatch = useDispatch();

  useEffect(() => {
    if (!branchId) return;

    if (roleName === 'Admin') {
      dispatch(getEmployeesByBranchIds([branchId]));
    } else if (roleName === 'Super Admin') {
      dispatch(
        getEmployeesByBranchIds({
          branchIds: [branchId],
          departmentId,
          roleName,
        })
      );
    }
  }, [dispatch, branchId, departmentId, roleName]);

  const {
    data: assetDetails = [],
    isLoading,
    isError,
    error,
    refetch: refetchAllocations,
  } = useQuery({
    queryKey: ['assetAllocationDetails', refreshKey, branchId, fromDate, toDate],
    queryFn: async () => {
      const payload = {
        action: 'GET',
        branchId,
        fromDate,
        toDate,
      };

      const response = await manageAssetAllocationApi(payload);

      console.log('Asset allocation response:', response);

      return Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];
    },
  });

  const {
    data: dashboardSummary = null,
    isLoading: isSummaryLoading,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['assetDashboardSummary', refreshKey, branchId, fromDate, toDate],
    queryFn: async () => {
      if (!branchId) return null;
      const response = await getAssetDashboardSummaryApi(branchId, fromDate, toDate);

      console.log('Asset dashboard summary response:', response);

      return response?.data ?? response;
    },
    enabled: !!branchId,
  });

  const summary = useMemo(() => {
    const list = Array.isArray(dashboardSummary)
      ? dashboardSummary
      : dashboardSummary
        ? [dashboardSummary]
        : [];

    if (list.length > 0) {
      return list.reduce(
        (acc, item) => ({
          total: acc.total + (Number(item.TotalAssets) || 0),
          assigned: acc.assigned + (Number(item.AssignedAssets) || 0),
          available: acc.available + (Number(item.AvailableAssets) || 0),
          repair: acc.repair + (Number(item.UnderRepair) || 0),
        }),
        { total: 0, assigned: 0, available: 0, repair: 0 }
      );
    }

    return {
      total: 0,
      assigned: 0,
      available: 0,
      repair: 0,
    };
  }, [dashboardSummary]);

  // --------------------------------------------------
  // Search and filter asset allocations
  // --------------------------------------------------
  const filteredAssets = useMemo(() => {
    const query = search.toLowerCase().trim();
    const list = Array.isArray(assetDetails) ? assetDetails : [];

    return list.filter((asset) => {
      const matchesSearch =
        !query ||
        [
          asset.AssetName,
          asset.AssetCode,
          asset.SerialNumber,
          asset.Model,
          asset.Brand,
          asset.EmployeeName,
          asset.EmployeeCode,
          asset.CategoryName,
        ].some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(query)
        );

      const matchesCategory =
        category === 'All Categories' ||
        String(asset.CategoryName ?? '')
          .toLowerCase()
          .includes(category.toLowerCase());

      const matchesStatus =
        status === 'All Status' ||
        asset.AllocationStatus === status ||
        asset.AssetStatus === status ||
        (status === 'Allocated' && asset.AllocationStatus === 'Assigned') ||
        (status === 'Assigned' && asset.AllocationStatus === 'Allocated');

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [assetDetails, search, category, status]);

  const handleAddAsset = () => {
    setEditingAsset(null);
    setForm({ ...emptyForm });
    setIsModalOpen(true);
  };

  const handleEditAsset = (asset) => {
    setEditingAsset(asset);
    setForm({
      allocationId: asset.AllocationId,
      assetId: String(asset.AssetId || ''),
      assetCode: asset.AssetCode || '',
      assetName: asset.AssetName || '',
      categoryName: asset.CategoryName || '',
      serialNumber: asset.SerialNumber || '',
      availableQty: asset.AvailableQty ?? 0,
      qty: asset.AllocatedQty || 1,
      employeeId: String(asset.EmployeeId || ''),
      employee: asset.EmployeeName || '',
      department: asset.DepartmentName || asset.Department || '',
      designation: asset.DesignationName || asset.Designation || '',
      allocationDate: asset.AllocationDate ? asset.AllocationDate.split('T')[0] : '',
      expectedReturnDate: asset.ExpectedReturnDate ? asset.ExpectedReturnDate.split('T')[0] : '',
      actualReturnDate: asset.ActualReturnDate ? asset.ActualReturnDate.split('T')[0] : '',
      allocationStatus: asset.AllocationStatus || 'Allocated',
      remarks: asset.Remarks || '',
    });
    setIsModalOpen(true);
  };

  const handleViewAssigned = () => {
    setSearch('');
    setCategory('All Categories');
    setStatus('Allocated');
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] p-1 sm:p-0">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-md font-bold tracking-tight text-gray-900 sm:text-md">
              Asset Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage company assets, employee assignments and returns.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <DateRangePicker fromDate={fromDate} toDate={toDate} onDateChange={handleDateChange} />
            <button
              type="button"
              onClick={handleAddAsset}
              className="inline-flex items-center gap-2 addButton px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#06445c]"
            >
              <FiPlus size={18} />
              Add Asset
            </button>
          </div>
        </div>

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
          isLoading={isLoading}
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
          employees={allEmployees}
          employeeLoading={loading}
          onClose={() => {
            setIsModalOpen(false);
            setEditingAsset(null);
            refetchAllocations();
            refetchSummary();
          }}
        />
      </div>
    </div>
  );
}
