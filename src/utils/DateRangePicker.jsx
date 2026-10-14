// src/components/DateRangePicker.jsx
import React, { useState, useRef, useEffect } from 'react';
import { DateRangePicker as ReactDateRangePicker } from 'react-date-range';
import { format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { Calendar } from 'lucide-react';

const DateRangePicker = ({ fromDate, toDate, onDateChange, modal = false }) => {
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

    // Call the onDateChange callback with the new dates
    onDateChange(formattedFromDate, formattedToDate);

    // Close the picker after selection
    setShowPicker(false);
  };

  const handleTogglePicker = () => {
    setShowPicker(!showPicker);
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

      {showPicker && (
        <div
          className={
            modal
              ? 'fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'
              : 'absolute top-full left-0 z-50 mt-2 rounded-lg border border-gray-200 bg-white shadow-lg'
          }
          onMouseDown={
            modal
              ? (event) => {
                  if (event.target === event.currentTarget) {
                    setShowPicker(false);
                  }
                }
              : undefined
          }
        >
          <div className={modal ? 'max-w-full overflow-auto rounded-lg bg-white shadow-2xl' : ''}>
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

export default DateRangePicker; 


