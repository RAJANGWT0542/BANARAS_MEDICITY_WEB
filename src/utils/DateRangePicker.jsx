// src/components/DateRangePicker.jsx
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { DateRangePicker as ReactDateRangePicker } from 'react-date-range';
import { format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { Calendar, X } from 'lucide-react';

const DateRangePicker = ({ fromDate, toDate, onDateChange }) => {
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);

  // Parse dates or use defaults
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

  // Close picker on Escape key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowPicker(false);
      }
    };
    if (showPicker) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showPicker]);

  const handleSelect = (ranges) => {
    const selection = ranges.selection;
    setSelectionRange(selection);

    // Format dates as YYYY-MM-DD
    const formattedFromDate = format(selection.startDate, 'yyyy-MM-dd');
    const formattedToDate = format(selection.endDate, 'yyyy-MM-dd');

    // Call the onDateChange callback with the new dates
    if (typeof onDateChange === 'function') {
      onDateChange(formattedFromDate, formattedToDate);
    }

    // Close the picker after selection
    setShowPicker(false);
  };

  const handleTogglePicker = () => {
    setShowPicker((prev) => !prev);
  };

  // Format display date
  const displayDate = `${format(startDate, 'MMM dd, yyyy')} - ${format(endDate, 'MMM dd, yyyy')}`;

  return (
    <div className="relative" ref={pickerRef}>
      {/* Custom styles to override react-date-range selected color */}
      <style>{`
        .react-date-range-custom .rdrSelected,
        .react-date-range-custom .rdrStartEdge,
        .react-date-range-custom .rdrEndEdge,
        .react-date-range-custom .rdrInRange {
          background-color: #042e41 !important;
        }
        .react-date-range-custom .rdrDayStartPreview,
        .react-date-range-custom .rdrDayEndPreview,
        .react-date-range-custom .rdrDayInPreview {
          border-color: #042e41 !important;
        }
        .react-date-range-custom .rdrDayNumber span {
          color: inherit;
        }
        .react-date-range-custom .rdrDayToday .rdrDayNumber span:after {
          background-color: #042e41 !important;
        }
        .react-date-range-custom .rdrDayPassive .rdrDayNumber span {
          color: #d5dce0;
        }
        .react-date-range-custom .rdrDayStartEdge .rdrDayNumber span,
        .react-date-range-custom .rdrDayEndEdge .rdrDayNumber span,
        .react-date-range-custom .rdrDayInRange .rdrDayNumber span {
          color: #ffffff !important;
        }
        .react-date-range-custom .rdrDateDisplayItemActive {
          border-color: #042e41 !important;
        }
        .react-date-range-custom .rdrDateDisplayItemActive input {
          color: #042e41 !important;
        }
      `}</style>

      <button
        type="button"
        onClick={handleTogglePicker}
        className="flex items-center pointer gap-2 px-4 py-2 inputBox text-sm text-gray-700 w-full"
      >
        <Calendar size={16} className="text-gray-500" />
        <span>{displayDate}</span>
      </button>

      {showPicker &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowPicker(false);
              }
            }}
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
              onClick={() => setShowPicker(false)}
            />

            {/* Centered Modal Card */}
            <div
              className="relative z-10 max-h-[95vh] max-w-[95vw] overflow-auto rounded-2xl bg-white shadow-2xl border border-gray-100 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-gray-100 bg-[#042e41] text-white rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-white" />
                  <span className="text-sm font-semibold">Select Date Range</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPicker(false)}
                  className="rounded-full p-1 text-gray-200 hover:text-white hover:bg-white/10 transition"
                  title="Close"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Calendar Container */}
              <div className="p-2 sm:p-4 overflow-auto flex items-center justify-center">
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
          </div>,
          document.body
        )}
    </div>
  );
};

export default DateRangePicker;


