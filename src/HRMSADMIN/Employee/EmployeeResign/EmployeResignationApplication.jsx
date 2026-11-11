import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getResinationLast30daysApi, readResignationApplicationApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";
import Modal from '../../../components/Modal';
import { getProfileImage } from "../../../utils/imgeUtils";
import { formatDate } from '../../../utils/dateUtils';

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700 border border-amber-200",
  Approved: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  Rejected: "bg-rose-100 text-rose-700 border border-rose-200",
  Cancelled: "bg-slate-200 text-slate-600 border border-slate-300",
};

function EmployeResignationApplication({ data: propData }) {
  const location = useLocation();
  const navStateData = location.state?.data || propData;

  const { user, refreshApp,selectedDepartment } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const departmentId = user?.DepartmentId || selectedDepartment?.DepartmentId;
  const roleName= user?.RoleName;
  const fromDate = formatDate(new Date(new Date().setDate(new Date().getDate() - 30)));
  const toDate = formatDate(new Date());  

  // Track unread items from location state
  const [unreadList, setUnreadList] = useState(() => {
    if (Array.isArray(navStateData)) {
      return navStateData.filter((item) => item.IsRead !== true);
    }
    return [];
  });



  const [activeTab, setActiveTab] = useState(() => {
    return unreadList.length > 0 ? 'unread' : 'all';
  });

  const [resignations, setResignations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const fetchResignations = async () => {
    if (!companyId || !branchId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await getResinationLast30daysApi(companyId, branchId,fromDate,toDate,departmentId,roleName);
      console.log("getResinationLast30daysApi response:", response);

      if (response?.status === 1 && Array.isArray(response?.data)) {
        setResignations(response.data);
      } else {
        setResignations([]);
      }
    } catch (err) {
      console.error("fetchResignations error:", err);
      setError("Failed to load resignations.");
      setResignations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'all') {
      fetchResignations();
    } else if (activeTab === 'unread') {
      setResignations(unreadList);
      setLoading(false);
    } else {
      fetchResignations();
    }
  }, [activeTab, companyId, branchId,selectedDepartment?.DepartmentId]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    if (tab === 'all') {
      fetchResignations();
    } else if (tab === 'unread') {
      setResignations(unreadList);
      setLoading(false);
    }
  };

  const handleRowClick = async (item) => {
    if (!item) return;

    setSelected(item);
    setIsModalOpen(true);

    if (item?.ResignationId) {
      try {
        await readResignationApplicationApi(item.ResignationId);
        if (typeof refreshApp === "function") {
          refreshApp();
        }

        // Update local unread list and switch tab if all are read
        setUnreadList((prev) => {
          const updated = prev.filter((r) => r.ResignationId !== item.ResignationId);
          if (updated.length === 0) {
            setActiveTab("all");
          }
          return updated;
        });
      } catch (err) {
        console.error("Error marking resignation application as read:", err);
      }
    }
  };

  const displayedList = activeTab === 'unread' ? unreadList : resignations;

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      {/* HEADER & FILTER TABS */}
      <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Employee Resignation Applications
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeTab === 'unread' && unreadList.length > 0
              ? `Showing ${unreadList.length} unread notification(s)`
              : `Showing ${resignations.length} resignation application(s)`}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {unreadList.length > 0 && (
            <button
              type="button"
              onClick={() => handleTabClick('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                activeTab === 'unread'
                  ? 'bg-[#0A5878] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Notifications ({unreadList.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => handleTabClick('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition addButton !text-white ${
              activeTab === 'all'
                ? 'bg-[#0A5878] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Resignations
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-500">
          Loading resignations…
        </div>
      ) : error ? (
        <div className="py-8 text-center text-xs text-rose-500">{error}</div>
      ) : displayedList.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          No resignation applications found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-2 py-2 font-semibold">Employee</th>
                <th className="px-2 py-2 font-semibold">Department</th>
                <th className="px-2 py-2 font-semibold">Designation</th>
                <th className="px-2 py-2 font-semibold">Resignation Date</th>
                <th className="px-2 py-2 font-semibold">Requested LWD</th>
                <th className="px-2 py-2 font-semibold">Reason</th>
                {/* <th className="px-2 py-2 font-semibold">Status</th> */}
              </tr>
            </thead>
            <tbody>
              {displayedList.map((item) => {
                const avatar = getProfileImage(item?.ProfileImageBase64);
                return (
                  <tr
                    key={item.ResignationId}
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                    onClick={() => handleRowClick(item)}
                  >
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 text-[11px] font-bold text-sky-700">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={item.EmployeeName}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <span>
                              {item.EmployeeName?.charAt(0)?.toUpperCase() || "?"}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-700">
                            {item.EmployeeName}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {item.EmployeeCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-slate-600">
                      {item.DepartmentName || "—"}
                    </td>
                    <td className="px-2 py-2 text-slate-600">
                      {item.DesignationName || "—"}
                    </td>
                    <td className="px-2 py-2 text-slate-600">
                      {formatDate(item.ResignationDate)}
                    </td>
                    <td className="px-2 py-2 text-slate-600">
                      {formatDate(item.RequestedLastWorkingDate)}
                    </td>
                    <td className="px-2 py-2 text-slate-600">
                      <span className="line-clamp-2" title={item.Reason}>
                        {item.Reason || "—"}
                      </span>
                    </td>
                    {/* <td className="px-2 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${statusStyles[item.Status] || 'bg-slate-100 text-slate-600'}`}>
                        {item.Status || "Pending"}
                      </span>
                    </td> */}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Resignation Application Details"
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-xs text-slate-700">
            {/* Header Profile Card */}
            <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 border border-slate-100">
              {(() => {
                const avatar = getProfileImage(selected?.ProfileImageBase64);
                return (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 text-base font-bold text-sky-700">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={selected?.EmployeeName || ""}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>
                        {selected?.EmployeeName?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    )}
                  </div>
                );
              })()}
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-800">
                  {selected?.EmployeeName}
                </h4>
                <p className="text-slate-500 text-[11px]">
                  Code: <span className="font-semibold text-slate-700">{selected?.EmployeeCode || "N/A"}</span>
                </p>
              </div>
              {/* <div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[selected?.Status] || 'bg-slate-100 text-slate-600'}`}>
                  {selected?.Status || "Pending"}
                </span>
              </div> */}
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-100 p-3 bg-white">
              <div>
                <span className="block text-[11px] font-semibold text-slate-500">Department</span>
                <span className="font-medium text-slate-800">{selected?.DepartmentName || "N/A"}</span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-500">Designation</span>
                <span className="font-medium text-slate-800">{selected?.DesignationName || "N/A"}</span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-500">Resignation Date</span>
                <span className="font-medium text-slate-800">{formatDate(selected?.ResignationDate)}</span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-500">Requested Last Working Date</span>
                <span className="font-medium text-slate-800">{formatDate(selected?.RequestedLastWorkingDate)}</span>
              </div>
            </div>

            {/* Reason Box */}
            <div className="rounded-lg border border-slate-100 p-3 bg-white">
              <span className="block text-[11px] font-semibold text-slate-500 mb-1">Reason for Resignation</span>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                {selected?.Reason || "No reason provided."}
              </p>
            </div>

            {/* Approval Info if available */}
            {(selected?.ApprovedLastWorkingDate || selected?.ApprovalRemarks || selected?.NoticePeriodDays) && (
              <div className="rounded-lg border border-slate-100 p-3 bg-slate-50/50 space-y-2">
                <span className="block text-[11px] font-bold text-slate-700">Approval Details</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  {selected?.ApprovedLastWorkingDate && (
                    <div>
                      <span className="text-slate-500">Approved LWD: </span>
                      <span className="font-semibold text-slate-800">{formatDate(selected?.ApprovedLastWorkingDate)}</span>
                    </div>
                  )}
                  {selected?.NoticePeriodDays !== undefined && selected?.NoticePeriodDays !== null && (
                    <div>
                      <span className="text-slate-500">Notice Period Days: </span>
                      <span className="font-semibold text-slate-800">{selected?.NoticePeriodDays}</span>
                    </div>
                  )}
                </div>
                {selected?.ApprovalRemarks && (
                  <div className="text-[11px]">
                    <span className="text-slate-500">Remarks: </span>
                    <span className="text-slate-800">{selected?.ApprovalRemarks}</span>
                  </div>
                )}
              </div>
            )}

            {/* Close Button */}
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

export default EmployeResignationApplication;