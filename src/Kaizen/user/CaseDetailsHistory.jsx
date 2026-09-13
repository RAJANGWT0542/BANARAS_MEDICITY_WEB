import React, { useEffect, useState } from 'react';
import { getCaseHistoryApi } from '../../../Api/kaizen';

function CaseDetailsHistory({ caseData }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const caseId = caseData?.id ?? caseData?.caseId;

  useEffect(() => {
    if (!caseId) return;

    let cancelled = false;

    const getCaseHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getCaseHistoryApi(caseId);
        if (!cancelled && response?.isSuccess) {
          setHistory(response.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.log('case history error:', err);
          setError('Failed to load case history.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    getCaseHistory();
    return () => {
      cancelled = true;
    };
  }, [caseId]);

  // Format date as DD-MM-YYYY like the image
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-10 text-gray-500">
          <span className="text-sm">Loading history...</span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && <div className="p-4 text-sm text-red-600 bg-red-50">{error}</div>}

      {/* Empty State */}
      {!loading && !error && history.length === 0 && (
        <div className="py-10 text-center text-sm text-gray-400">
          No history available for this case.
        </div>
      )}

      {/* Table State */}
      {!loading && !error && history.length > 0 && (
        <div className="w-full overflow-x-auto scrollbar-hide">
          <table className="w-full min-w-max text-left text-sm text-gray-700">
            <thead className="border-b border-gray-200 text-xs font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-4 whitespace-nowrap">Id</th>
                <th className="px-4 py-4 min-w-[150px]">Client/Project</th>
                {/* <th className="px-4 py-4 min-w-[150px]">Project</th> */}
                <th className="px-4 py-4 whitespace-nowrap">Type</th>
                <th className="px-4 py-4 whitespace-nowrap">Status</th>
                <th className="px-4 py-4 min-w-[180px]">Subject</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Created On</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Create By</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Assign To</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Updated At</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Updated By</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Estimated Closed Date</th>
                <th className="px-4 py-4 whitespace-nowrap text-center">Actual Closed Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.map((item, index) => (
                <tr key={item.id ?? index} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap font-medium text-gray-900">
                    {item.id || '-'}
                  </td>
                  <td className="px-4 py-4 flex flex-col">
                    <li>{item.clientName || '-'}</li>
                    <li> {item.projectName || '-'}</li>
                  </td>
                  {/* <td className="px-4 py-4">
                                        {item.projectName || "-"}
                                    </td> */}
                  <td className="px-4 py-4 whitespace-nowrap capitalize">{item.type || '-'}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {item.status ? (
                      <span className="inline-flex items-center rounded-full bg-[#8b93ff] px-3 py-1 text-xs font-semibold text-white">
                        {item.status}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-4 py-4">{item.subject || '-'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {formatDate(item.createdAt || item.loggedOn)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {item.createdBy || '-'}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {item.assignTo || '-'}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {formatDate(item.updatedAt || item.loggedOn)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {item.updatedBy || '-'}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {formatDate(item.estimatedClosedDate)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {formatDate(item.actualClosedDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CaseDetailsHistory;
