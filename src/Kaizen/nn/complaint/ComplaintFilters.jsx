
import { useState } from "react";
import { FiCalendar, FiChevronDown } from "react-icons/fi";

const ComplaintFilters = ({ dateRange, onDateChange }) => {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleStartDateChange = (event) => {
    onDateChange({
      ...dateRange,
      startDate: event.target.value,
    });
  };

  const handleEndDateChange = (event) => {
    onDateChange({
      ...dateRange,
      endDate: event.target.value,
    });
  };

  const handleApply = () => {
    console.log("Applied Date Range:", dateRange);
  };

  const formatDate = (date) => {
    if (!date) return "";

    const [year, month, day] = date.split("-");

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    return `${day} ${months[Number(month) - 1]} ${year}`;
  };

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {/* Date Range */}
      <div className="relative lg:col-span-1">
        <label className="mb-1 block text-[10px] font-semibold text-[#123A70]">
          Date Range
        </label>

        {/* Date Range Button */}
        <button
          type="button"
          onClick={() => setShowDatePicker(!showDatePicker)}
          className="flex h-9 w-full items-center justify-between rounded-md border border-blue-100 bg-white px-2.5 transition hover:border-blue-200"
        >
          <div className="flex min-w-0 items-center">
            <FiCalendar
              size={13}
              className="mr-2 shrink-0 text-[#123A70]"
            />

            <span className="truncate text-[10px] text-[#52729A]">
              {formatDate(dateRange.startDate)} -{" "}
              {formatDate(dateRange.endDate)}
            </span>
          </div>

          <FiChevronDown
            size={13}
            className={`ml-1 shrink-0 text-[#123A70] transition-transform ${
              showDatePicker ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Date Picker Dropdown */}
        {showDatePicker && (
          <div className="absolute left-0 top-full z-50 mt-1 w-full min-w-[250px] rounded-md border border-blue-100 bg-white p-3 shadow-lg">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Start Date */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-[#123A70]">
                  Start Date
                </label>

                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={handleStartDateChange}
                  className="h-8 w-full rounded-md border border-blue-100 bg-white px-2 text-[10px] text-[#52729A] outline-none focus:border-[#1687E8]"
                />
              </div>

              {/* End Date */}
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-[#123A70]">
                  End Date
                </label>

                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={handleEndDateChange}
                  className="h-8 w-full rounded-md border border-blue-100 bg-white px-2 text-[10px] text-[#52729A] outline-none focus:border-[#1687E8]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDatePicker(false)}
              className="mt-3 h-8 w-full rounded-md bg-[#0879D9] text-[10px] font-semibold text-white transition hover:bg-[#0669BD]"
            >
              Done
            </button>
          </div>
        )}
      </div>

      {/* Client */}
      <div>
        <label className="mb-1 block text-[10px] font-semibold text-[#123A70]">
          Client
        </label>

        <button
          type="button"
          className="flex h-9 w-full items-center justify-between rounded-md border border-blue-100 bg-white px-3"
        >
          <span className="text-[10px] text-gray-600">
            All Clients
          </span>

          <FiChevronDown
            size={13}
            className="text-[#123A70]"
          />
        </button>
      </div>

      {/* Complaint Type */}
      <div>
        <label className="mb-1 block text-[10px] font-semibold text-[#123A70]">
          Complaint Type
        </label>

        <button
          type="button"
          className="flex h-9 w-full items-center justify-between rounded-md border border-blue-100 bg-white px-3"
        >
          <span className="text-[10px] text-gray-600">
            All
          </span>

          <FiChevronDown
            size={13}
            className="text-[#123A70]"
          />
        </button>
      </div>

      {/* Status */}
      <div>
        <label className="mb-1 block text-[10px] font-semibold text-[#123A70]">
          Status
        </label>

        <button
          type="button"
          className="flex h-9 w-full items-center justify-between rounded-md border border-blue-100 bg-white px-3"
        >
          <span className="text-[10px] text-gray-600">
            All
          </span>

          <FiChevronDown
            size={13}
            className="text-[#123A70]"
          />
        </button>
      </div>

      {/* Apply */}
      <div className="flex items-end">
        <button
          type="button"
          onClick={handleApply}
          className="h-9 w-full rounded-md bg-[#0879D9] px-6 text-[11px] font-semibold text-white transition hover:bg-[#0669BD]"
        >
          Apply
        </button>
      </div>
    </div>
  );
};

export default ComplaintFilters;