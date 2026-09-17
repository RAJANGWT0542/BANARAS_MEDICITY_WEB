// src/components/.../CaseMaster.jsx
import React, { useEffect, useState } from 'react';
import MyActiveCases from '../user/MyActiveCases';
import CreateCase from '../user/CreateCase';
import CasePendingAlert from './CasePendingAlert';
import CaseDashboardSummaryNew from './CaseDashboardSummaryNew';
import { useKAuth } from '../../../hook/KAuthContext';
import KaizenDateRange from '../KaizenDateRange';

function CaseMaster() {
  const { setSearchFields } = useKAuth();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    setSearchFields([
      'projectName',
      'client',
      'manager',
      'type',
      'status',
      'id',
    ]);

    return () => {
      setSearchFields([]);
    };
  }, [setSearchFields]);

  const handleDateChange = (newFromDate, newToDate) => {
    setFromDate(newFromDate);
    setToDate(newToDate);
    console.log('From:', newFromDate, 'To:', newToDate);
  };

  return (
    <div>
      <div className="flex flex-col gap-1 mb-2">
        <div className="flex flex-row justify-between items-center">
          <div>
            <p className="text-md textColor">Case Master</p>
            <span className="text-xs">Manage all project related</span>
          </div>

          <div>
            {/* 👇 3. Pass state + handler */}
            <KaizenDateRange
              fromDate={fromDate}
              toDate={toDate}
              onDateChange={handleDateChange}
            />
          </div>
        </div>

        <div className="borderAll overflow-y-auto hide-scrollbar mt-2">
          <CaseDashboardSummaryNew fromDate={fromDate} toDate={toDate} />
        </div>
      </div>

      <div className="borderAll overflow-y-auto hide-scrollbar">
        <MyActiveCases fromDate={fromDate} toDate={toDate} />
      </div>

      <div className="borderAll overflow-y-auto hide-scrollbar mt-2 flex flex-row justify-between items-start gap-1">
        <div className="w-[80%]">
          <CreateCase />
        </div>
        <div className="w-[20%]">
          <CasePendingAlert fromDate={fromDate} toDate={toDate} />
        </div>
      </div>
    </div>
  );
}

export default CaseMaster;