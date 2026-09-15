import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBell, FiEye, FiEdit2, FiMoreVertical } from 'react-icons/fi';
import {
  getAllActiveUsresApi,
  getAllClientApi,
  getmyActiveCasesApi,
  getclientsProject,
} from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import NoDataFound from '../../components/NoDataFound';
import { FaRightLeft } from 'react-icons/fa6';
import { Check, X } from 'lucide-react';

function MyActiveCases() {
  const navigate = useNavigate();
  const { todayFromDate, todayToDate, globalSearch, refreshKey } = useKAuth();
  const [activeCases, setActiveCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Toggle states
  const [isDateRangeEnabled, setIsDateRangeEnabled] = useState(true);

  // Dropdown Options State
  const [clientOptions, setClientOptions] = useState([]);
  const [activeUserOptions, setActiveUserOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);

  // Filter State
  const [filters, setFilters] = useState({
    caseId: '',
    closedDate: '',
    assignTo: 'null',
    client: 'null',
    project: 'null',
    type: 'null',
    status: 'null',
    priority: 'null', 
    fromDate: todayFromDate || '',
    toDate: todayToDate || '',
  });

  // Hover modal state
  const [hoverData, setHoverData] = useState(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const hoverTimeout = useRef(null);

  // Reset page to 1 when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, globalSearch]);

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

  const getAllProjects = async () => {
    try {
      const response = await getclientsProject();
      const projects = response?.data || [];
      const options = projects.map((project) => ({
        value: project.id ?? project.projectId,
        label: project.projectName ?? project.name ?? project.client,
        ...project,
      }));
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
        priority: filters.priority || 'null',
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
      status: 'null',
      priority: 'null',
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

  // ---------- Pagination Logic ----------
  const totalPages = Math.ceil(filteredCases.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCases.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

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

  // ---------- Dynamic Color Helpers based on JSON Data ----------

  // Priority: P0, P1, P2, P3
  const getPriorityColor = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'P0': return 'bg-red-100 text-red-700 border border-red-200';
      case 'P1': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'P2': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'P3': return 'bg-green-100 text-green-700 border border-green-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  // Severity: Show Stopper, Critical, Medium, Low
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'show stopper': return 'bg-red-100 text-red-700 border border-red-200';
      case 'critical': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border border-green-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  // Status: Assigned to Dev, Closed, Hold, In Process, etc.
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
    <div className="min-h-[50vh] ">
      {/* Top Filters Section */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 border border-gray-200">
  <div className="flex items-end gap-3 overflow-x-auto">

    {/* Project */}
    <div className="flex flex-col gap-1 min-w-[170px] flex-1">
      <label className="text-xs font-semibold text-gray-600">
        Project
      </label>

      <select
        name="project"
        value={filters.project}
        onChange={handleFilterChange}
        className="border border-gray-300 rounded px-3 py-1.5 text-sm w-full focus:outline-none focus:border-[#042E41] bg-white"
      >
        <option value="null">All Projects</option>

        {projectOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>

    {/* Status */}
    <div className="flex flex-col gap-1 min-w-[160px] flex-1">
      <label className="text-xs font-semibold text-gray-600">
        Status
      </label>

      <select
        name="status"
        value={filters.status}
        onChange={handleFilterChange}
        className="border border-gray-300 rounded px-3 py-1.5 text-sm w-full focus:outline-none focus:border-[#042E41] bg-white"
      >
        <option value="null">All Status</option>
        <option value="open">Open</option>
        <option value="Assigned to Dev">Assigned to Dev</option>
        <option value="In Process">In Process</option>
        <option value="Hold">Hold</option>
        <option value="Pending">Pending</option>
        <option value="Resolved">Resolved</option>
        <option value="Closed">Closed</option>
      </select>
    </div>

    {/* Priority */}
    <div className="flex flex-col gap-1 min-w-[140px] flex-1">
      <label className="text-xs font-semibold text-gray-600">
        Priority
      </label>

      <select
        name="priority"
        value={filters.priority}
        onChange={handleFilterChange}
        className="border border-gray-300 rounded px-3 py-1.5 text-sm w-full focus:outline-none focus:border-[#042E41] bg-white"
      >
        <option value="null">All Priority</option>
        <option value="P0">P0</option>
        <option value="P1">P1</option>
        <option value="P2">P2</option>
        <option value="P3">P3</option>
      </select>
    </div>

    {/* Assigned To */}
    <div className="flex flex-col gap-1 min-w-[160px] flex-1">
      <label className="text-xs font-semibold text-gray-600">
        Assigned To
      </label>

      <select
        name="assignTo"
        value={filters.assignTo}
        onChange={handleFilterChange}
        className="border border-gray-300 rounded px-3 py-1.5 text-sm w-full focus:outline-none focus:border-[#042E41] bg-white"
      >
        <option value="null">All Users</option>

        {activeUserOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>

    {/* Due Date */}
    <div className="flex flex-col gap-1 min-w-[270px] flex-[1.5]">
      <label className="text-xs font-semibold text-gray-600">
        Due Date
      </label>

      <div className="flex items-center gap-2">
        <input
          type="date"
          name="fromDate"
          value={filters.fromDate}
          onChange={handleFilterChange}
          className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full focus:outline-none focus:border-[#042E41]"
        />

        <input
          type="date"
          name="toDate"
          value={filters.toDate}
          onChange={handleFilterChange}
          className="border border-gray-300 rounded px-2 py-1.5 text-sm w-full focus:outline-none focus:border-[#042E41]"
        />
      </div>
    </div>

    {/* Actions */}
    <div className="flex items-center gap-2 flex-shrink-0 ">
      <button
        type="button"
        onClick={getActiveCases}
        className="addButton w-9 h-9 flex items-center justify-center text-white rounded-lg transition-colors"
        title="Apply Filter"
      >
        <Check size={18} />
      </button>

      <button
        type="button"
        onClick={handleResetFilters}
        className="w-9 h-9 pointer flex items-center justify-center bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg transition-colors"
        title="Reset Filter"
      >
        <X size={18} />
      </button>
    </div>

  </div>
</div>

      {/* Data Table Area */}
      {loading ? (
        <div className="flex justify-center items-center h-64 bg-white rounded-lg border border-gray-200">
          <div className="w-8 h-8 border-4 border-[#042E41] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-10 bg-white rounded-lg border border-gray-200">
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
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-[#F8F9FA] text-gray-600 text-xs font-semibold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">C Id</th>
                  <th className="px-4 py-3 text-left">Case Title</th>
                  <th className="px-4 py-3 text-left">Project Name</th>
                  <th className="px-4 py-3 text-left">Priority</th>
                  <th className="px-4 py-3 text-left">Severity</th> {/* Added Severity Header */}
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Assigned To</th>
                  <th className="px-4 py-3 text-left">Due Date</th>
                  <th className="px-4 py-3 text-left">Created On</th>
                  <th className="px-4 py-3 text-center">Alerts</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm bg-white">
                {currentItems.map((c, index) => (
                  <tr
                    key={c.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                      {indexOfFirstItem + index + 1}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">
                      {c.caseId || c.id || '—'}
                    </td>
                    <td 
                      className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[200px] truncate"
                      onMouseEnter={(e) => handleMouseEnter(e, 'Case Title', c.subject)}
                      onMouseLeave={handleMouseLeave}
                    >
                      {c.subject || '—'}
                    </td>
                    <td 
                      className="px-4 py-3 whitespace-nowrap text-gray-700 max-w-[180px] truncate"
                      onMouseEnter={(e) => handleMouseEnter(e, 'Project Name', c.projectName)}
                      onMouseLeave={handleMouseLeave}
                    >
                      {c.projectName || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(c.priority)}`}>
                        {c.priority || '—'}
                      </span>
                    </td>
                    {/* New Severity Column */}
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
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                          {c.assignTo ? c.assignTo.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <span>{c.assignTo || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                      {formatDate(c.estimatedClosedDate)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      <FiBell 
                        size={18} 
                        className={`mx-auto cursor-pointer ${c.hasAlert ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'}`} 
                      />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <FiEye 
                          size={16} 
                          className="textColor hover:text-[#02202e] cursor-pointer" 
                          onClick={() => navigate('/kaizen/case-details', { state: { caseData: c } })}
                        />
                        <FiEdit2 
                          size={16} 
                          className="textColor  cursor-pointer" 
                        />
                        <FiMoreVertical 
                          size={16} 
                          className="text-gray-500 hover:text-gray-700 cursor-pointer" 
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Section */}
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white border-t border-gray-200 gap-4">
            <span className="text-sm text-gray-600">
              Showing {filteredCases.length > 0 ? indexOfFirstItem + 1 : 0} to {Math.min(indexOfLastItem, filteredCases.length)} of {filteredCases.length} entries
            </span>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => handlePageChange(1)} 
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
              >
                &laquo;
              </button>
              <button 
                onClick={() => handlePageChange(currentPage - 1)} 
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
              >
                &lt;
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                    currentPage === page
                      ? 'bgColor !text-white'
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button 
                onClick={() => handlePageChange(currentPage + 1)} 
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
              >
                &gt;
              </button>
              <button 
                onClick={() => handlePageChange(totalPages)} 
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
              >
                &raquo;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- HOVER MODAL ---------- */}
      {hoverData && (
        <div
          className="fixed z-[9999] pointer-events-none"
          style={{
            left: hoverPos.x,
            top: hoverPos.y,
            transform: 'translateX(-50%)',
          }}
        >
          <div className="bg-white border border-gray-200 shadow-2xl rounded-lg p-4 min-w-[280px] max-w-[420px] animate-in fade-in duration-150">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
              <span className="text-xs font-semibold text-[#042E41] uppercase tracking-wide">
                {hoverData.label}
              </span>
              <span className="text-[10px] text-gray-400">
                {hoverData.value?.length || 0} chars
              </span>
            </div>
            <p className="text-sm text-gray-700 break-words whitespace-normal leading-relaxed">
              {hoverData.value}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyActiveCases;