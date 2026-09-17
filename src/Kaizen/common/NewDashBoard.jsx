import { useEffect, useState } from "react";
import ComplaintFilters from "../nn/complaint/ComplaintFilters";
import ComplaintSummaryCards from "../nn/complaint/ComplaintSummaryCards";
import ComplaintStatusChart from "../nn/complaint/ComplaintStatusChart";
import ComplaintTrendChart from "../nn/complaint/ComplaintTrendChart";
import ComplaintCategories from "../nn/complaint/ComplaintCategories";
import RecentComplaints from '../nn/complaint/RecentComplaints'
import ClientSatisfaction from '../nn/complaint/ClientSatisfaction'
import KaizenDateRange from "../KaizenDateRange";
import { getCaseDashobardApi } from "../../../Api/kaizen";
import MyActiveCases from "../user/MyActiveCases";


const NewDashBoard = () => {
    const [statsData,setStatsData] = useState(null)

      const [fromDate, setFromDate] = useState('');
      const [toDate, setToDate] = useState('');

      const handleDateChange = (newFromDate, newToDate) => {
    setFromDate(newFromDate);
    setToDate(newToDate);
    console.log('From:', newFromDate, 'To:', newToDate);
  };

  useEffect(()=>{
getDashboardData()
  },[fromDate,toDate])

   const getDashboardData = async () => {
      try {
        const response = await getCaseDashobardApi(fromDate, toDate);
        console.log('dashboard:', response.data);
        setStatsData(response?.data);
      } catch (error) {
        console.log('dashboard error:', error);
      }
    };



  return (
    <div>
      <div className="">
         <div className="flex flex-row justify-between items-center">
          <div>
            <p className="text-md textColor font-bold">Client Complaints Status</p>
            <span className="text-[10px] font-bold textColor ">Manage all project related</span>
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
        <ComplaintSummaryCards data={statsData} />
        {/* Complaint Charts */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <ComplaintStatusChart data={statsData} />
          <ComplaintTrendChart fromDate={fromDate} toDate={toDate} />
          <ComplaintCategories fromDate={fromDate} toDate={toDate} />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)]">
          <RecentComplaints />
          <ClientSatisfaction  />
        </div>
        <div>
            <MyActiveCases/>
        </div>
      </div>
    </div>
  );
};

export default NewDashBoard;