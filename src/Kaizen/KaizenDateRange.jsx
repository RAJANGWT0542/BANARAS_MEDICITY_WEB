// src/components/KaizenDateRange.jsx
import React, { useState, useRef, useEffect } from 'react';
import { DateRangePicker as ReactDateRangePicker } from 'react-date-range';
import { format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { Calendar } from 'lucide-react';

const KaizenDateRange = ({ fromDate, toDate, onDateChange }) => {
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);

  // Has the user selected a range yet?
  const hasSelection = Boolean(fromDate && toDate);

  // Parse dates or fall back to today (only used internally by the picker)
  const startDate = fromDate ? new Date(fromDate) : new Date();
  const endDate = toDate ? new Date(toDate) : new Date();

  const [selectionRange, setSelectionRange] = useState({
    startDate: startDate,
    endDate: endDate,
    key: 'selection',
  });

  // Update selection when props change
  useEffect(() => {
    if (fromDate && toDate) {
      setSelectionRange({
        startDate: new Date(fromDate),
        endDate: new Date(toDate),
        key: 'selection',
      });
    }
  }, [fromDate, toDate]);

  // Close picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setShowPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (ranges) => {
    const selection = ranges.selection;
    setSelectionRange(selection);

    // Format dates as YYYY-MM-DD
    const formattedFromDate = format(selection.startDate, 'yyyy-MM-dd');
    const formattedToDate = format(selection.endDate, 'yyyy-MM-dd');

    // Pass dates up to parent
    onDateChange(formattedFromDate, formattedToDate);

    // Close the picker after selection
    setShowPicker(false);
  };

  const handleTogglePicker = () => {
    setShowPicker(!showPicker);
  };

  // Display text: placeholder first, then the chosen range
  const displayDate = hasSelection
    ? `${format(new Date(fromDate), 'MMM dd, yyyy')} - ${format(new Date(toDate), 'MMM dd, yyyy')}`
    : 'Select Date';

  return (
    <div className="relative" ref={pickerRef}>
      {/* Custom accent color for react-date-range */}
      <style>{`
        .react-date-range-custom .rdrDateDisplayItemActive,
        .react-date-range-custom .rdrDateDisplayItemActive input {
          color: #042E41;
        }
        .react-date-range-custom .rdrDayToday .rdrDayNumber span:after {
          background: #042E41;
        }
        .react-date-range-custom .rdrDayStartPreview,
        .react-date-range-custom .rdrDayInPreview,
        .react-date-range-custom .rdrDayEndPreview {
          border-color: #042E41;
          color: #042E41;
        }
        .react-date-range-custom .rdrStartEdge,
        .react-date-range-custom .rdrEndEdge {
          background: #042E41 !important;
        }
        .react-date-range-custom .rdrInRange {
          background: rgba(4, 46, 65, 0.12) !important;
          color: #042E41 !important;
        }
        .react-date-range-custom .rdrStartEdge,
        .react-date-range-custom .rdrEndEdge {
          color: #ffffff !important;
        }
        .react-date-range-custom .rdrDayNumber span {
          color: #042E41;
        }
        .react-date-range-custom .rdrDayPassive .rdrDayNumber span {
          color: #9ca3af;
        }
        .react-date-range-custom .rdrMonthAndYearWrapper,
        .react-date-range-custom .rdrMonthPicker select,
        .react-date-range-custom .rdrYearPicker select {
          color: #042E41;
        }
        .react-date-range-custom .rdrNextPrevButton {
          background: #042E41;
        }
        .react-date-range-custom .rdrNextPrevButton i,
        .react-date-range-custom .rdrPprevButton i {
          border-color: #ffffff;
        }
        .react-date-range-custom .rdrWeekDay {
          color: #042E41;
          font-weight: 600;
        }
      `}</style>

      <button
        type="button"
        onClick={handleTogglePicker}
        style={{ color: '#042E41' }}
        className="flex items-center addButton gap-2 px-4 py-2 inputBox text-sm w-full border border-[#042E41] rounded-md hover:bg-[#042E41] hover:text-white transition-colors"
      >
        <Calendar size={16} />
        <span>{displayDate}</span>
      </button>

      {showPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPicker(false);
            }
          }}
        >
          <div className="max-w-full overflow-auto rounded-lg bg-white shadow-2xl">
            <ReactDateRangePicker
              ranges={[selectionRange]}
              onChange={handleSelect}
              moveRangeOnFirstSelection={false}
              months={2}
              direction="horizontal"
              className="react-date-range-custom"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default KaizenDateRange;