import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getDashoardCasesByTypeApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import { formatDate } from '../../utils/kaizenFormate';
import { FileText } from 'lucide-react';

function DashboardSummaryCaseTypeNew() {
  const { globalSearch,setSearchFields } = useKAuth();
  const location = useLocation();
  const todayFromDate = location?.state?.fromDate;
  const todayToDate = location?.state?.toDate;
  const caseType = location?.state?.caseType;
  const caseTitle = location?.state?.caseTitle;

  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


   useEffect(() => {
      setSearchFields([
        "Client Name",
        "Subject",
        "Type",
        "Priority",
        "Severity",
        "Status",
        "Assign To",
        "Created By",
      ]);
  
      return () => {
        setSearchFields([]);
      };
    }, [setSearchFields]);

  useEffect(() => {
    if (caseType) {
      handleCaseDataByCaseStatus(caseType);
    }
  }, [caseType]);

  const handleCaseDataByCaseStatus = async (type) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDashoardCasesByTypeApi(type, todayFromDate, todayToDate);
      console.log("response", response);
      if (response?.isSuccess && Array.isArray(response.data)) {
        setCases(response.data);
      } else {
        setCases([]);
      }
    } catch (error) {
      console.log("error", error);
      setError("Failed to fetch cases.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Global Search Filter ----------
  const filteredCases = useMemo(() => {
    const searchText = String(globalSearch || '').trim().toLowerCase();
    if (!searchText) return cases;

    return cases.filter((c) =>
      [
        c.id,
        c.accountName,
        c.subject,
        c.details,
        c.priority,
        c.severity,
        c.status,
        c.assignToName,
        c.seniorMentorName,
        c.type,
        c.reportedBy,
        c.createdByFirstName,
        c.createdByLastName,
      ].some((value) =>
        String(value ?? '').toLowerCase().includes(searchText)
      )
    );
  }, [cases, globalSearch]);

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
            <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center textColor">
              <FileText size={20} />
            </div>
            <div>
              <h1 className="text-md md:text-md font-bold text-gray-900 capitalize">
                {caseTitle ? `${caseTitle}` : 'Case List'}
              </h1>
              <p className="text-sm text-gray-500">
                Showing {filteredCases.length} of {cases.length} entries
                {globalSearch?.trim() ? ' (filtered)' : ''}
              </p>
            </div>
          </div>
        </div>

        {/* ===== TABLE ===== */}
        {loading ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="w-8 h-8 border-4 border-[#042E41] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="text-center text-red-500 py-10 bg-white rounded-xl border border-gray-200 shadow-sm">
            <p>{error}</p>
            <button
              onClick={() => handleCaseDataByCaseStatus(caseType)}
              className="mt-4 px-4 py-2 bg-[#042E41] text-white rounded hover:bg-[#063a4f]"
            >
              Retry
            </button>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
            <FileText size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">
              {cases.length === 0 ? 'No Cases Found' : 'No Matching Cases'}
            </h3>
            <p className="text-sm text-gray-500">
              {cases.length === 0
                ? 'There are currently no cases to display for this type.'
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
                    <th className="px-4 py-3 text-left whitespace-nowrap">Case ID</th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Client Name</th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Subject</th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Type</th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Priority</th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Severity</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Assign To</th>
                    <th className="px-4 py-3 text-left">Due Date</th>
                    <th className="px-4 py-3 text-left">Created On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm bg-white">
                  {filteredCases.map((c, index) => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">
                        {c.id || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[150px] truncate" title={c.accountName}>
                        {c.accountName || '—'}
                      </td>
                      <td 
                        className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[200px] truncate"
                        title={c.subject}
                      >
                        {c.subject || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 capitalize">
                        {c.type || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(c.priority)}`}>
                          {c.priority || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getSeverityColor(c.severity)}`}>
                          {c.severity || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(c.status)}`}>
                          {c.status || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[150px] truncate" title={c.assignToName}>
                        {c.assignToName || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                        {formatDate(c.estimatedClosedDate)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                        {formatDate(c.createdAt)}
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

export default DashboardSummaryCaseTypeNew;