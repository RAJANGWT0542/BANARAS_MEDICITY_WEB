import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAllActiveUsresApi,
  getAllClientApi,
  getmyActiveCasesApi,
  getclientsProject,
} from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import NoDataFound from '../../components/NoDataFound';
import MyActiveCasesFilter from './MyActiveCasesFilter'; // Adjust path if needed

function MyActiveCases() {
  const navigate = useNavigate();
  const { todayFromDate, todayToDate, globalSearch, refreshKey } = useKAuth();
  const [activeCases, setActiveCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Toggle states
  const [isDateRangeEnabled, setIsDateRangeEnabled] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Dropdown Options State
  const [clientOptions, setClientOptions] = useState([]);
  const [activeUserOptions, setActiveUserOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]); // Added project options

  // Filter State
  const [filters, setFilters] = useState({
    caseId: '',
    closedDate: '',
    assignTo: 'null',
    client: 'null',
    project: 'null',
    type: 'null',
    status: 'open',
    fromDate: todayFromDate || '',
    toDate: todayToDate || '',
  });

  // Hover modal state
  const [hoverData, setHoverData] = useState(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const hoverTimeout = useRef(null);

  useEffect(() => {
    getActiveCases();
  }, [filters, isDateRangeEnabled, refreshKey]);

  useEffect(() => {
    getAllClient();
    getAllactiveUsers();
    getAllProjects();
  }, [refreshKey]);

  const getAllClient = async () => {
    try {
      const response = await getAllClientApi();
      const clients = response?.data || [];
      const options = clients.map((client) => ({
        value: client.id,
        label: client.name,
        ...client,
      }));
      setClientOptions(options);
    } catch (error) {
      console.log('client list error:', error);
    }
  };

  const getAllactiveUsers = async () => {
    try {
      const response = await getAllActiveUsresApi();
      const users = response?.data || [];
      const options = users.map((user) => ({
        value: user.id,
        label: `${user.firstName} ${user.lastName}`,
        image: user.profileUrl,
        ...user,
      }));
      setActiveUserOptions(options);
    } catch (error) {
      console.log('all active users error list:', error);
      setActiveUserOptions([]);
    }
  };

  // New function to fetch projects
  const getAllProjects = async () => {
    try {
      const response = await getclientsProject();
      const projects = response?.data || [];
      const options = projects.map((project) => ({
        value: project.id ?? project.projectId,
        label: project.projectName ?? project.name ?? project.client,
        ...project,
      }));
      // Remove duplicates based on value
      const uniqueOptions = Array.from(new Map(options.map((item) => [item.value, item])).values());
      setProjectOptions(uniqueOptions);
    } catch (error) {
      console.log('client project list error:', error);
      setProjectOptions([]);
    }
  };

  const getActiveCases = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getmyActiveCasesApi({
        caseId: filters.caseId ? parseInt(filters.caseId) : 0,
        closedDate: filters.closedDate || 'null',
        accountId: 0,
        projectId: 0,
        assignTo: filters.assignTo || 'null',
        client: filters.client || 'null',
        project: filters.project || 'null',
        type: filters.type || 'null',
        status: filters.status || 'null',
        fromDate: isDateRangeEnabled ? filters.fromDate : null,
        toDate: isDateRangeEnabled ? filters.toDate : null,
      });
      if (response?.isSuccess) {
        setActiveCases(response.data || []);
      } else {
        setError('Failed to fetch active cases.');
      }
    } catch (err) {
      console.error('Error fetching active cases:', err);
      setError('An error occurred while fetching cases.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      caseId: '',
      closedDate: '',
      assignTo: 'null',
      client: 'null',
      project: 'null',
      type: 'null',
      status: 'open',
      fromDate: todayFromDate || '',
      toDate: todayToDate || '',
    });
    setIsDateRangeEnabled(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const truncate = (text, max = 20) => {
    if (!text) return '—';
    return text.length > max ? text.slice(0, max) + '...' : text;
  };

  const searchText = String(globalSearch || '')
    .trim()
    .toLowerCase();
  const filteredCases = searchText
    ? activeCases.filter((caseItem) =>
        [
          caseItem.id,
          caseItem.caseId,
          caseItem.clientName,
          caseItem.subject,
          caseItem.status,
          caseItem.type,
          caseItem.assignTo,
          caseItem.priority,
          caseItem.severity,
          caseItem.projectName,
        ].some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(searchText)
        )
      )
    : activeCases;

  // ---------- Hover Modal Handlers ----------
  const handleMouseEnter = (e, label, value) => {
    if (!value || value === '—') return;
    const rect = e.currentTarget.getBoundingClientRect();
    hoverTimeout.current = setTimeout(() => {
      setHoverPos({
        x: rect.left + rect.width / 2,
        y: rect.bottom + 8,
      });
      setHoverData({ label, value });
    }, 250);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current);
      hoverTimeout.current = null;
    }
    setHoverData(null);
  };

  return (
    <div className="min-h-screen">
      {/* Separated Filter Component */}
      <MyActiveCasesFilter
        filters={filters}
        handleFilterChange={handleFilterChange}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        isDateRangeEnabled={isDateRangeEnabled}
        setIsDateRangeEnabled={setIsDateRangeEnabled}
        handleResetFilters={handleResetFilters}
        clientOptions={clientOptions}
        activeUserOptions={activeUserOptions}
        projectOptions={projectOptions} // Passed project options
      />

      {/* Data Table Area */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 border-4 border-[#042E41] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-10">
          <p>{error}</p>
          <button
            onClick={getActiveCases}
            className="mt-4 px-4 py-2 bg-[#042E41] text-white rounded hover:bg-[#063a4f]"
          >
            Retry
          </button>
        </div>
      ) : filteredCases.length === 0 ? (
        <NoDataFound />
      ) : (
        <div className="overflow-x-auto shadow-sm border border-gray-200 rounded-lg bg-white">
          <table className="min-w-full">
            <thead className="bg-[#042E41] text-gray-50 text-sm font-semibold">
              <tr>
                <th className="px-4 py-3 text-left whitespace-nowrap">Case Id</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Subject/Client</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Status/Type</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Assign To</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Priority</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Severity</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Project</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Est. Closed</th>
                <th className="px-4 py-3 text-left whitespace-nowrap">Actual Closed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {filteredCases.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => navigate('/kaizen/case-details', { state: { caseData: c } })}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">{c.id}</td>

                  <td
                    className="px-4 py-3 text-sm font-medium capitalize text-gray-900 whitespace-nowrap cursor-help"
                    onMouseEnter={(e) => handleMouseEnter(e, 'Subject', c.subject)}
                    onMouseLeave={handleMouseLeave}
                  >
                    <li className="text-[12px] font-semibold"> {truncate(c.clientName, 20)}</li>
                    <li className="text-[12px]">{truncate(c.subject, 25)}</li>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap flex flex-col justify-center items-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        c.status === 'Closed'
                          ? 'bg-green-100 text-green-800'
                          : c.status === 'In Process'
                            ? 'bg-red-100 text-red-800'
                            : c.status === 'Assigned to Dev'
                              ? 'bg-violet-300 text-violet-800'
                              : c.status === 'Pending'
                                ? 'bg-yellow-200 text-yellow-600'
                                : c.status === 'QA Testing'
                                  ? 'bg-pink-200 text-pink-600'
                                  : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {c.status || '—'}
                    </span>
                    <span className="capitalize text-[10px] font-semibold text-gray-500 mt-1">
                      {c?.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">{c.assignTo || '—'}</td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        c.priority === 'P0'
                          ? 'bg-red-100 text-red-800'
                          : c.priority === 'P1'
                            ? 'bg-orange-100 text-orange-800'
                            : c.priority === 'P2'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {c.priority || '—'}
                    </span>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">{c.severity || '—'}</td>
                  <td
                    className="px-4 py-3 whitespace-nowrap cursor-help text-[12px] font-semibold text-gray-700"
                    onMouseEnter={(e) => handleMouseEnter(e, 'Project', c.projectName)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {truncate(c.projectName, 20)}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {formatDate(c.estimatedClosedDate)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {formatDate(c.actualClosedDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------- HOVER MODAL ---------- */}
      {hoverData && (
        <div
          className="fixed z-9999 pointer-events-none"
          style={{
            left: hoverPos.x,
            top: hoverPos.y,
            transform: 'translateX(-50%)',
          }}
        >
          <div className="bg-white border border-gray-200 shadow-2xl rounded-lg p-4 min-w-70 max-w-105 animate-in fade-in duration-150">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
              <span className="text-xs font-semibold text-[#042E41] uppercase tracking-wide">
                {hoverData.label}
              </span>
              <span className="text-[10px] text-gray-400">
                {hoverData.value?.length || 0} chars
              </span>
            </div>
            <p className="text-sm text-gray-700 wrap-break-word whitespace-normal leading-relaxed">
              {hoverData.value}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyActiveCases;
