import React, { useState } from 'react';
import Select from 'react-select';
import {
  User,
  Hash,
  CalendarDays,
  Building2,
  FolderKanban,
  PieChart,
  Flag,
  RotateCcw,
  Filter,
  ChevronDown,
  ChevronUp,
  Calendar,
  PlusCircle,
} from 'lucide-react';
import DateRangePicker from '../../utils/DateRangePicker'; // Ensure this path is correct
import Modal from '../../components/Modal';
import CreateCase from './CreateCase';

// Helper component for Filter Inputs
const FilterInput = ({ label, icon: Icon, children }) => (
  <div className="flex flex-col gap-1.5 w-full">
    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wider">
      {Icon && <Icon size={14} className="text-gray-400" />}
      {label}
    </label>
    {children}
  </div>
);

// Custom styles for react-select to match Tailwind theme
const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: '#f9fafb', // bg-gray-50
    borderColor: state.isFocused ? '#042E41' : '#d1d5db', // border-gray-300
    boxShadow: state.isFocused ? '0 0 0 2px rgba(4, 46, 65, 0.2)' : 'none',
    '&:hover': {
      borderColor: '#9ca3af',
    },
    minHeight: '38px',
    fontSize: '14px',
  }),
  menu: (base) => ({
    ...base,
    zIndex: 50,
    fontSize: '14px',
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#042E41' : state.isFocused ? '#f3f4f6' : 'white',
    color: state.isSelected ? 'white' : '#1f2937',
    '&:active': {
      backgroundColor: '#042E41',
    },
  }),
  placeholder: (base) => ({
    ...base,
    color: '#9ca3af',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#1f2937',
  }),
};

const MyActiveCasesFilter = ({
  filters,
  handleFilterChange,
  showFilters,
  setShowFilters,
  isDateRangeEnabled,
  setIsDateRangeEnabled,
  handleResetFilters,
  clientOptions,
  activeUserOptions,
  projectOptions,
}) => {
  const [createCaseModal, setCreateCaseModal] = useState(false);

  // Handler for react-select changes
  const handleSelectChange = (selectedOption, actionMeta) => {
    const name = actionMeta.name;
    const value = selectedOption ? selectedOption.value : 'null';
    // Simulate an event object for handleFilterChange
    handleFilterChange({ target: { name, value } });
  };

  // Convert standard options to react-select format if not already
  const formatOptions = (options) => {
    return options.map((opt) => ({
      value: opt.value,
      label: opt.label,
    }));
  };

  return (
    <>
      {/* Header & Controls */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <h1 className="text-md font-bold text-[#042E41]">My Active Cases</h1>
        <div className="flex items-center gap-3">
          {/* Reset Button */}
          {showFilters && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition-colors shadow-sm"
            >
              <RotateCcw size={16} /> Reset
            </button>
          )}

          <button
            onClick={() => setCreateCaseModal(true)}
            className="dashboard-header-btn dashboard-header-btn-primary"
          >
            <PlusCircle size={18} />
            <span>Create Case</span>
          </button>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-sm px-4 py-2.5 pointer text-white bg-[#042E41] rounded-lg hover:bg-[#063a4f] transition-colors shadow-md"
          >
            <Filter size={16} />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
            {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Enable Date Range & DateRangePicker Toggle */}
      <div className="flex flex-row justify-start items-center gap-4">
        <div>
          <label className="relative inline-flex items-center cursor-pointer gap-3 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
            <input
              type="checkbox"
              checked={isDateRangeEnabled}
              onChange={(e) => setIsDateRangeEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-2.5 after:left-4.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#042E41]"></div>
            <span className="text-sm font-medium text-gray-700">Enable Date Range</span>
          </label>
        </div>

        <div className="w-64 pb-5">
          <FilterInput label="Date Range" icon={Calendar}>
            <div className={isDateRangeEnabled ? '' : 'pointer-events-none opacity-60'}>
              <DateRangePicker
                fromDate={filters.fromDate}
                toDate={filters.toDate}
                modal
                onDateChange={(fromDate, toDate) => {
                  handleFilterChange({
                    target: { name: 'fromDate', value: fromDate },
                  });
                  handleFilterChange({
                    target: { name: 'toDate', value: toDate },
                  });
                }}
              />
            </div>
          </FilterInput>
        </div>
      </div>

      {/* Collapsible Filter Area */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          showFilters ? 'grid-rows-[1fr] opacity-100 mb-6' : 'grid-rows-[0fr] opacity-0 mb-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
              {/* Case ID */}
              <FilterInput label="Case ID" icon={Hash}>
                <div className="relative">
                  <input
                    type="number"
                    name="caseId"
                    value={filters.caseId}
                    onChange={handleFilterChange}
                    placeholder="0"
                    className="w-full bg-gray-50 border border-gray-300 text-gray-800 rounded-md py-2 pl-3 pr-8 text-sm outline-none focus:ring-2 focus:ring-[#042E41] focus:bg-white transition-colors placeholder-gray-400"
                  />
                  <Hash size={14} className="absolute right-3 top-2.5 text-gray-400" />
                </div>
              </FilterInput>

              {/* Closed Date */}
              <FilterInput label="Closed Date" icon={CalendarDays}>
                <input
                  type="date"
                  name="closedDate"
                  value={filters.closedDate}
                  onChange={handleFilterChange}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 rounded-md py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-[#042E41] focus:bg-white transition-colors"
                />
              </FilterInput>

              {/* Assign To (React Select) */}
              <FilterInput label="Assign To" icon={User}>
                <Select
                  name="assignTo"
                  value={activeUserOptions.find((opt) => opt.value === filters.assignTo) || null}
                  onChange={handleSelectChange}
                  options={formatOptions(activeUserOptions)}
                  styles={customSelectStyles}
                  placeholder="All Users"
                  isClearable
                />
              </FilterInput>

              {/* Client (React Select) */}
              <FilterInput label="Client" icon={Building2}>
                <Select
                  name="client"
                  value={clientOptions.find((opt) => opt.value === filters.client) || null}
                  onChange={handleSelectChange}
                  options={formatOptions(clientOptions)}
                  styles={customSelectStyles}
                  placeholder="All Clients"
                  isClearable
                />
              </FilterInput>

              {/* Project (React Select) */}
              <FilterInput label="Project" icon={FolderKanban}>
                <Select
                  name="project"
                  value={projectOptions.find((opt) => opt.value === filters.project) || null}
                  onChange={handleSelectChange}
                  options={formatOptions(projectOptions)}
                  styles={customSelectStyles}
                  placeholder="All Projects"
                  isClearable
                />
              </FilterInput>

              {/* Type */}
              <FilterInput label="Type" icon={PieChart}>
                <select
                  name="type"
                  value={filters.type}
                  onChange={handleFilterChange}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 rounded-md py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-[#042E41] focus:bg-white transition-colors"
                >
                  <option value="null">All Types</option>
                  <option value="change request">Change Request</option>
                  <option value="training">Training</option>
                  <option value="feedback">Feedback</option>
                  <option value="backup">Backup</option>
                  <option value="merge from other code">Merge from other code</option>
                  <option value="bug">Bug</option>
                  <option value="testing">Testing</option>
                </select>
              </FilterInput>

              {/* Status */}
              <FilterInput label="Status" icon={Flag}>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-800 rounded-md py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-[#042E41] focus:bg-white transition-colors"
                >
                  <option value="open">Open</option>
                  <option value="QA Testing">QA Testing</option>
                  <option value="In Process">In Process</option>
                  <option value="Closed">Closed</option>
                  <option value="Pending">Pending</option>
                </select>
              </FilterInput>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={createCaseModal}
        onClose={() => setCreateCaseModal(false)}
        title="Create Case"
        subtitle="Fill in the details below to create a new case"
        maxWidth="max-w-7xl"
      >
        <CreateCase onClose={() => setCreateCaseModal(false)} />
      </Modal>
    </>
  );
};

export default MyActiveCasesFilter;
