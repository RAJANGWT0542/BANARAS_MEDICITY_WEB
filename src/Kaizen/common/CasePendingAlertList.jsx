import React, { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, AlertCircle, FileText, ArrowLeft } from 'lucide-react';
import { useKAuth } from '../../../hook/KAuthContext';
import { formatDate } from '../../utils/kaizenFormate';

function CasePendingAlertList() {
  const location = useLocation();
  const navigate = useNavigate();
  const pendingCases = location.state?.pendingCases || [];
  const { setSearchFields, globalSearch } = useKAuth();

 useEffect(() => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}, []);

  useEffect(() => {
    setSearchFields([
      "projectName",
      "client",
      "manager",
      "type",
      "status",
      "id",
    ]);

    return () => {
      setSearchFields([]);
    };
  }, [setSearchFields]);

  // ---------- Global Search Filter ----------
  const filteredCases = useMemo(() => {
    const searchText = String(globalSearch || '').trim().toLowerCase();
    if (!searchText) return pendingCases;

    return pendingCases.filter((c) =>
      [
        c.Id,
        c.AccountName,
        c.Subject,
        c.Details,
        c.Priority,
        c.Severity,
        c.Status,
        c.AssignToName,
        c.SeniorMentorName,
        c.Type,
        c.CaseOwnerId,
        c.ReportedBy,
        c.FirstName,
        c.LastName,
      ].some((value) =>
        String(value ?? '').toLowerCase().includes(searchText)
      )
    );
  }, [pendingCases, globalSearch]);

  // ---------- Helpers ----------
  const getPriorityColor = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'P0': return 'bg-red-100 text-red-700 border border-red-200';
      case 'P1': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'P2': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'P3': return 'bg-green-100 text-green-700 border border-green-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'show stopper': return 'bg-red-100 text-red-700 border border-red-200';
      case 'critical': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border border-green-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'closed': return 'bg-green-100 text-green-700 border border-green-200';
      case 'assigned to dev': return 'bg-purple-100 text-purple-700 border border-purple-200';
      case 'in process': return 'bg-blue-100 text-blue-700 border border-blue-200';
      case 'hold': return 'bg-gray-100 text-gray-700 border border-gray-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'reassigned': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'resolved': return 'bg-teal-100 text-teal-700 border border-teal-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto">
        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-2 py-2 bg-white border border-gray-300 text-gray-700 rounded-full pointer text-sm font-semibold hover:bg-gray-50 transition-colors shadow-sm"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              <AlertCircle size={20} />
            </div>
            <div>
              <h1 className="text-md md:text-md font-bold text-gray-900">Pending Cases</h1>
              <p className="text-sm text-gray-500">
                Showing {filteredCases.length} of {pendingCases.length}{' '}
                {pendingCases.length === 1 ? 'case' : 'cases'}
                {globalSearch?.trim() ? ' (filtered)' : ''}
              </p>
            </div>
          </div>
        </div>

        {/* ===== TABLE ===== */}
        {filteredCases.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
            <FileText size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">
              {pendingCases.length === 0 ? 'No Pending Cases' : 'No Matching Cases'}
            </h3>
            <p className="text-sm text-gray-500">
              {pendingCases.length === 0
                ? 'There are currently no pending cases to display.'
                : `No cases match your search "${globalSearch}".`}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto scrollbar-hide">
              <table className="min-w-full">
                <thead className="bg-[#F8F9FA] text-gray-600 text-xs font-semibold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">#</th>
                    <th className="px-4 py-3 text-left">C ID</th>
                    <th className="px-4 py-3 text-left">Client Name</th>
                    <th className="px-4 py-3 text-left">Subject</th>
                    <th className="px-4 py-3 text-left">Details</th>
                    <th className="px-4 py-3 text-left">Priority</th>
                    <th className="px-4 py-3 text-left">Severity</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Assign To</th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Senior Mentor</th>
                    <th className="px-4 py-3 text-left">Due Date</th>
                    <th className="px-4 py-3 text-left">Created On</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm bg-white">
                  {filteredCases.map((c, index) => (
                    <tr key={c.Id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">
                        {c.Id || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[150px] truncate" title={c.AccountName}>
                        {c.AccountName || '—'}
                      </td>
                      <td 
                        className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[180px] truncate"
                        title={c.Subject}
                      >
                        {c.Subject || '—'}
                      </td>
                      <td 
                        className="px-4 py-3 text-gray-700 max-w-[250px] truncate"
                        title={c.Details}
                      >
                        {c.Details || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(c.Priority)}`}>
                          {c.Priority || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getSeverityColor(c.Severity)}`}>
                          {c.Severity || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(c.Status)}`}>
                          {c.Status || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[150px] truncate" title={c.AssignToName}>
                        {c.AssignToName || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[150px] truncate" title={c.SeniorMentorName}>
                        {c.SeniorMentorName?.trim() || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                        {formatDate(c.EstimatedClosedDate)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                        {formatDate(c.CreatedAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        <button 
                          onClick={() => navigate('/kaizen/case-details', { state: { caseData: c } })}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="View Case Details"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CasePendingAlertList;