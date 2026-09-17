import React, { useEffect, useState } from 'react';
import { AlertTriangle, Send } from 'lucide-react';
import { getCaseAlertApi } from '../../../Api/kaizen';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/kaizenFormate';

function CasePendingAlert() {
  const [pendingCases, setPendingCases] = useState([]);

  useEffect(() => {
    getPendingCaseAlert();
  }, []);

  const getPendingCaseAlert = async () => {
    try {
      const response = await getCaseAlertApi();
      console.log("response alert:", response);
      if (response?.isSuccess && Array.isArray(response.data)) {
        setPendingCases(response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const timelineEvents = [
    {
      id: 1,
      time: '25/05/2024 02:15 PM',
      user: 'Rahul Dev',
      avatar: 'https://i.pravatar.cc/150?u=rahul',
      action: 'Status changed from Pending to In Progress',
      isActive: true,
    },
    {
      id: 2,
      time: '25/05/2024 01:40 PM',
      user: 'Rahul Dev',
      avatar: 'https://i.pravatar.cc/150?u=rahul',
      action: 'Comment added',
      isActive: true,
    },
  ];

  return (
    <div className="w-full border-l border-gray-200 pl-1 space-y-4">
      
      {/* ===== CARD 1: ALERTS & SLA (Dynamic) ===== */}
      <div className="bg-red-200/10 rounded-lg border border-red-200 p-4">
        <h2 className="text-sm font-bold text-red-700 mb-2">Alerts & SLA</h2>
        
        <div className="flex items-center gap-2 text-red-600 mb-3">
          <AlertTriangle size={14} />
          <span className='text-xs font-semibold'>
            Total Pending Cases: {pendingCases.length}
          </span>
        </div>

        {pendingCases.length > 0 ? (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
            {pendingCases.map((c) => (
              <Link
                to='/kaizen/pending-case-list'
                state={{ pendingCases }}
                key={c.Id}
                className="block text-xs bg-white p-2.5 rounded border border-red-100 shadow-sm hover:border-red-300 hover:shadow transition-all"
              >
                {/* Row 1: Client Name & Priority */}
                <div className="flex justify-between items-center mb-1 gap-2">
                  <span
                    className="font-semibold text-gray-800 truncate max-w-[70%] text-[11px]"
                    title={c.AccountName}
                  >
                    {c.AccountName || '—'}
                  </span>

                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                      c.Priority === "P0" || c.Priority === "P1"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {c.Priority || '—'}
                  </span>
                </div>

                {/* Row 2: Subject & Assign To */}
                <div className="flex justify-between items-center text-[10px] text-gray-700 mb-1 gap-2">
                  <span className="truncate max-w-[60%]" title={c.Subject}>
                    {c.Subject || '—'}
                  </span>
                  <span className="truncate max-w-[40%] text-gray-500 text-right" title={c.AssignToName}>
                    {c.AssignToName || '—'}
                  </span>
                </div>

                {/* Row 3: Status & Due Date */}
                <div className="flex justify-between items-center text-[9px] text-gray-500 border-t border-gray-100 pt-1 mt-1">
                  <span className="truncate">Status: {c.Status || '—'}</span>
                  <span className="shrink-0">
                    Due: {c.EstimatedClosedDate ? formatDate(c.EstimatedClosedDate) : "N/A"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-600 text-center py-2">No pending cases at the moment.</p>
        )}

        {/* SLA Progress Bar (Optional: can be calculated dynamically if needed) */}
        <div className="w-full bg-red-100 h-1 rounded-full mt-3 overflow-hidden">
          <div className="bg-red-500 h-full rounded-full w-3/4"></div>
        </div>
      </div>

      {/* ===== CARD 2: CASE ACTIVITY TIMELINE ===== */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
        <h2 className="text-xs font-bold textColor mb-6">Case Activity Timeline</h2>
        
        

        <button className="text-sm font-medium text-blue-600 hover:text-blue-800 mt-2 focus:outline-none">
          View All Activities
        </button>
      </div>

      

    </div>
  );
}

export default CasePendingAlert;