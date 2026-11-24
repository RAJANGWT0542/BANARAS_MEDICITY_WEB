import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  getAllBranchbyconpanyId,
  getAllCompanyApi,
  updateGeoLocationServiceApi,
} from '../../../Api/hrms';
import Modal from '../../components/Modal';
import AddBranch from './AddBranch';
import { FiSearch, FiX, FiEdit } from 'react-icons/fi';
import { toast } from 'react-toastify';

function BrachList() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(user?.CompanyId || '');
  const [branchList, setBranchList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editBranchData, setEditBranchData] = useState(null);
  const [search, setSearch] = useState('');
  const [togglingBranchId, setTogglingBranchId] = useState(null);

  useEffect(() => {
    getAllCompanyList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getAllCompanyList = async () => {
    try {
      setLoadingCompanies(true);
      const response = await getAllCompanyApi();
      console.log('================== getAllCompanyList ==================', response);
      const compData = response?.data || [];
      setCompanies(compData);

      if (compData.length > 0) {
        const initialCompId = compData.find((c) => c.CompanyId === user?.CompanyId)
          ? user.CompanyId
          : compData[0].CompanyId;

        setSelectedCompanyId(initialCompId);
        getBranchList(initialCompId);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.log('================== getAllCompanyList error ==================', error);
      setLoading(false);
    } finally {
      setLoadingCompanies(false);
    }
  };

  const getBranchList = async (compId) => {
    const targetCompanyId = compId !== undefined ? compId : selectedCompanyId;
    if (!targetCompanyId) return;

    const payload = { companyId: targetCompanyId };
    try {
      setLoading(true);
      const response = await getAllBranchbyconpanyId(payload);
      if (response.status === 1) {
        setBranchList(response.data || []);
      } else {
        setBranchList([]);
      }
    } catch (error) {
      console.log(error, 'error');
      setBranchList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyChange = (e) => {
    const newCompId = Number(e.target.value);
    setSelectedCompanyId(newCompId);
    getBranchList(newCompId);
  };

  const handleOpenAddModal = () => {
    setEditBranchData(null);
    setIsModalOpen(true);
  };

  const handleEditBranch = (branch) => {
    setEditBranchData(branch);
    setIsModalOpen(true);
  };

  const handleToggleGeoLocation = async (branch) => {
    const bId = branch?.BranchId ?? branch?.branchId;
    if (!bId) {
      toast.error('Branch ID is missing.');
      return;
    }

    const currentGeoStatus = Boolean(
      branch.GeloLocationServie ??
      branch.geloLocationServie ??
      branch.GeoLocationService ??
      branch.geoLocationService
    );
    const targetStatus = !currentGeoStatus;

    const payload = {
      branchId: Number(bId),
      geloLocationServie: targetStatus,
    };

    console.log('updateGeoLocationServiceApi payload:', payload);

    try {
      setTogglingBranchId(bId);
      const response = await updateGeoLocationServiceApi(payload);
      console.log('updateGeoLocationServiceApi response:', response);

      const isSuccess =
        response?.status === 1 ||
        response?.success === true ||
        response?.isSuccess === true ||
        response?.data !== null;

      if (isSuccess) {
        toast.success(
          response?.message ||
            `Geo Location Service ${targetStatus ? 'enabled' : 'disabled'} for ${
              branch.BranchName || 'branch'
            } successfully!`
        );

        // Optimistically update the local branch list
        setBranchList((prevList) =>
          prevList.map((item) =>
            (item.BranchId ?? item.branchId) === bId
              ? {
                  ...item,
                  GeloLocationServie: targetStatus,
                  geloLocationServie: targetStatus,
                }
              : item
          )
        );

        // Refresh branch list from server
        if (selectedCompanyId) {
          getBranchList(selectedCompanyId);
        }
      } else {
        toast.error(response?.message || 'Failed to update Geo Location Service.');
      }
    } catch (error) {
      console.error('Error updating Geo Location Service:', error);
      const errMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Failed to update Geo Location Service.';
      toast.error(errMsg);
    } finally {
      setTogglingBranchId(null);
    }
  };

  const filteredBranches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return branchList;

    return branchList.filter(
      (b) =>
        b.BranchName?.toLowerCase().includes(q) ||
        b.BranchShortName?.toLowerCase().includes(q) ||
        b.BranchCode?.toLowerCase().includes(q) ||
        b.BranchType?.toLowerCase().includes(q) ||
        b.ManagerName?.toLowerCase().includes(q) ||
        b.Email?.toLowerCase().includes(q) ||
        b.PhoneNo?.toLowerCase().includes(q) ||
        b.City?.toLowerCase().includes(q) ||
        b.State?.toLowerCase().includes(q) ||
        b.Country?.toLowerCase().includes(q)
    );
  }, [branchList, search]);

  return (
    <div className="w-full">
      {/* ============ HEADER ============ */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg font-bold text-[#042E41]">Branch List</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Total: {filteredBranches.length} of {branchList.length} branch
            {branchList.length !== 1 ? 'es' : ''}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Select Company Dropdown */}
          <div className="min-w-[200px]">
            <select
              value={selectedCompanyId}
              onChange={handleCompanyChange}
              disabled={loadingCompanies}
              className="w-full h-9 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042E41] text-[#042E41] transition cursor-pointer disabled:bg-slate-100"
            >
              {loadingCompanies ? (
                <option value="">Loading Companies...</option>
              ) : companies.length === 0 ? (
                <option value="">No Companies Available</option>
              ) : (
                companies.map((company) => (
                  <option key={company.CompanyId} value={company.CompanyId}>
                    {company.CompanyName}{' '}
                    {company.CompanyShortName ? `(${company.CompanyShortName})` : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Search Bar */}
          <div className="relative min-w-[200px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search branch..."
              className="w-full h-9 pl-9 pr-8 text-xs bg-gray-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042E41] focus:bg-white transition"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <FiX className="text-xs" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition whitespace-nowrap h-9 flex items-center justify-center"
          >
            <span className="text-base leading-none mr-1">+</span>
            Add Branch
          </button>
        </div>
      </div>

      {/* ============ TABLE ============ */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-slate-500 text-sm">
          Loading branches...
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">#</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Branch Name</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Code</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Type</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Manager</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Email</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Phone</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">City</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">State</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Country</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Head Office</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBranches.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-4 py-8 text-center text-slate-400">
                    No branches found.
                  </td>
                </tr>
              ) : (
                filteredBranches.map((branch, index) => (
                  <tr key={branch.BranchId} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3 font-semibold text-[#042E41] whitespace-nowrap">
                      {branch.BranchName || '-'}
                      {branch.BranchShortName && (
                        <span className="ml-2 text-xs text-slate-400">
                          ({branch.BranchShortName})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{branch.BranchCode || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="inline-block px-2 whitespace-nowrap py-0.5 text-xs font-medium rounded bg-slate-100 text-slate-700">
                        {branch.BranchType || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{branch.ManagerName || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{branch.Email || '-'}</td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {branch.PhoneNo || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{branch.City || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{branch.State || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{branch.Country || '-'}</td>
                    <td className="px-4 py-3">
                      {branch.IsHeadOffice ? (
                        <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                          Yes
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${
                          branch.IsActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {branch.IsActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {(() => {
                        const isGeoActive = Boolean(
                          branch.GeloLocationServie ??
                          branch.geloLocationServie ??
                          branch.GeoLocationService ??
                          branch.geoLocationService
                        );
                        const isToggling =
                          togglingBranchId === (branch.BranchId ?? branch.branchId);

                        return (
                          <div className="flex items-center justify-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleEditBranch(branch)}
                              className="p-1.5 textColor pointer hover:bg-blue-50 rounded-md transition"
                              title="Edit Branch"
                            >
                              <FiEdit className="text-sm" />
                            </button>

                            {/* Geo Location Switch Button */}
                            <div
                              className="inline-flex items-center gap-1.5 bg-slate-50 px-2 py-1  "
                              title={`Geo-Location Service: ${
                                isGeoActive
                                  ? 'Active (Click to disable)'
                                  : 'Disabled (Click to enable)'
                              }`}
                            >
                              <button
                                type="button"
                                role="switch"
                                aria-checked={isGeoActive}
                                disabled={isToggling}
                                onClick={() => handleToggleGeoLocation(branch)}
                                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-1 focus:ring-[#042E41] disabled:opacity-50 disabled:cursor-wait ${
                                  isGeoActive ? 'bg-emerald-600' : 'bg-slate-300'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                    isGeoActive ? 'translate-x-4' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                              <span
                                className={`text-[10px] font-bold select-none min-w-[22px] text-left ${
                                  isGeoActive ? 'text-emerald-700' : 'text-slate-400'
                                }`}
                              >
                                {isGeoActive ? 'ON' : 'OFF'}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditBranchData(null);
        }}
        title={editBranchData ? 'Edit Branch' : 'Add New Branch'}
      >
        <AddBranch
          editData={editBranchData}
          onClose={() => {
            getBranchList(selectedCompanyId);
            setIsModalOpen(false);
            setEditBranchData(null);
          }}
        />
      </Modal>
    </div>
  );
}

export default BrachList;
