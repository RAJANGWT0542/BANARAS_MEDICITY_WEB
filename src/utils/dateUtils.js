// =========================================================
// FORMAT DATE - YYYY-MM-DD
// =========================================================
export const formatDate = (date) => {
  if (!date) return '';

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return '';

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// =========================================================
// FORMAT DISPLAY DATE
// Example: Aug 25, 2026
// =========================================================
export const formatDisplayDate = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// =========================================================
// FORMAT DATE TIME
// Example: Aug 25, 2026, 02:03 PM
// =========================================================
export const formatDateTime = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};



export const formatTime = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};
// =========================================================
// CALCULATE EXPERIENCE DURATION (e.g. "1 Y 11 M")
// =========================================================
export const calculateExperienceDuration = (fromDateStr, toDateStr) => {
  if (!fromDateStr || !toDateStr) return '';
  const start = new Date(fromDateStr);
  const end = new Date(toDateStr);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return '';

  // Add 1 day to end date to make date range inclusive of the end date
  const endInclusive = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1);

  let years = endInclusive.getFullYear() - start.getFullYear();
  let months = endInclusive.getMonth() - start.getMonth();
  let days = endInclusive.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years <= 0 && months <= 0) {
    return '0 M';
  }

  const parts = [];
  if (years > 0) {
    parts.push(`${years} Y`);
  }
  if (months > 0) {
    parts.push(`${months} M`);
  }

  return parts.join(' ');
};


export const formatDateForDOB = (date) => {
  if (!date) return '';

  const d = new Date(date);

  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
};