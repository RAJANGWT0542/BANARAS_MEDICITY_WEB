// src/components/.../ComplaintSummaryCards.jsx
import {
  FiFileText,
  FiCheck,
  FiClock,
  FiAlertTriangle,
  FiUsers,
  FiStar,
} from 'react-icons/fi';
import { useEffect, useState } from 'react';
import { getCaseDashobardApi } from '../../../../Api/kaizen';

/* ---------- StatCard (merged into this file) ---------- */
const StatCard = ({
  icon: Icon,
  value,
  title,
  iconBg,
  valueColor,
}) => {
  
  return (
    <div className="flex min-h-[92px] flex-1 items-center gap-3 rounded-lg border border-white bg-white px-3 py-3 shadow-sm">
      {/* Icon */}
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
      >
        <Icon size={24} />
      </div>

      {/* Content */}
      <div className="min-w-0">
        <p className={`text-xl font-bold leading-none ${valueColor}`}>
          {value}
        </p>
        <p className="mt-1 text-[11px] font-medium text-[#123A70]">
          {title}
        </p>
        
      </div>
    </div>
  );
};

/* ---------- ComplaintSummaryCards ---------- */
const ComplaintSummaryCards = ({ data }) => {
 
  const cards = [
    {
      icon: FiFileText,
      value: data?.totalCases ?? 0,
      title: 'Total Complaints',
      change: '12%',
      changeType: 'up',
      comparison: 'vs. previous month',
      iconBg: 'bg-[#FFE7EF] text-[#E52B68]',
      valueColor: 'text-[#B51D50]',
    },
    {
      icon: FiCheck,
      value: data?.resolvedCases ?? 0,
      title: 'Resolved',
      change: '18%',
      changeType: 'up',
      comparison: 'vs. previous month',
      iconBg: 'bg-[#DDF8EE] text-[#13B77A]',
      valueColor: 'text-[#126E59]',
    },
    {
      icon: FiClock,
      value: data?.inProgressCases ?? 0,
      title: 'In Progress',
      change: '6%',
      changeType: 'down',
      comparison: 'vs. previous month',
      iconBg: 'bg-[#FFF0D8] text-[#F28C00]',
      valueColor: 'text-[#D66C00]',
    },
    {
      icon: FiAlertTriangle,
      value: data?.pendingCases ?? 0,
      title: 'Pending (SLA Breach)',
      change: '50%',
      changeType: 'up',
      comparison: 'vs. previous month',
      iconBg: 'bg-[#FFE3E7] text-[#F04455]',
      valueColor: 'text-[#D5233B]',
    },
    {
      icon: FiUsers,
      value: data?.totalCases ?? 0,
      title: 'Total Cases',
      change: '10%',
      changeType: 'up',
      comparison: 'vs. previous month',
      iconBg: 'bg-[#E0F0FF] text-[#1687E8]',
      valueColor: 'text-[#145EA8]',
    },
    {
      icon: FiStar,
      value: data?.avgResolutionTimeDays ?? 0,
      title: 'Avg Resolution Time (Days)',
      change: '0.3',
      changeType: 'up',
      comparison: 'out of 5',
      iconBg: 'bg-[#F0E5FF] text-[#8A42D6]',
      valueColor: 'text-[#6531A8]',
    },
  ];

  return (
    <div className="grid grid-cols-6 gap-3">
      {cards.map((card) => (
        <StatCard
          key={card.title}
          icon={card.icon}
          value={card.value}
          title={card.title}
          iconBg={card.iconBg}
          valueColor={card.valueColor}
        />
      ))}
    </div>
  );
};

export default ComplaintSummaryCards;