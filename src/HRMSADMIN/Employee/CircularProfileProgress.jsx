import React from 'react';

/**
 * Circular progress ring displaying employee profile completion percentage.
 * @param {{ percentage: number, size?: number, strokeWidth?: number, className?: string }} props
 */
function CircularProfileProgress({
  percentage = 0,
  size = 52,
  strokeWidth = 4,
  className = '',
}) {
  const pct = Math.min(100, Math.max(0, Math.round(Number(percentage) || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  // Determine color scheme based on completion percentage
  let progressColor = '#ef4444'; // Red < 40%
  let textColor = 'text-red-600';
  let bgColor = '#fee2e2';

  if (pct >= 100) {
    progressColor = '#10b981'; // Emerald 100%
    textColor = 'text-emerald-700';
    bgColor = '#d1fae5';
  } else if (pct >= 70) {
    progressColor = '#0284c7'; // Sky blue >= 70%
    textColor = 'text-sky-700';
    bgColor = '#e0f2fe';
  } else if (pct >= 40) {
    progressColor = '#f59e0b'; // Amber >= 40%
    textColor = 'text-amber-700';
    bgColor = '#fef3c7';
  }

  // Calculate proportional font size
  const fontSize = Math.max(10, Math.round(size * 0.24));

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
      title={`Profile Completion: ${pct}%`}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Animated progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          style={{
            transition: 'stroke-dashoffset 0.6s ease-in-out',
          }}
        />
      </svg>
      {/* Percentage label in center */}
      <span
        className={`absolute font-bold tracking-tight select-none ${textColor}`}
        style={{ fontSize: `${fontSize}px` }}
      >
        {pct}%
      </span>
    </div>
  );
}

export default CircularProfileProgress;
