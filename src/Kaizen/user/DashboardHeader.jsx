import React, { useState, useEffect } from 'react';
import { LogOut, PlusCircle, Clock, DollarSign, User } from 'lucide-react';
import { useKAuth } from '../../../hook/KAuthContext';
import Modal from '../../components/Modal';
import { getLogiTimeDetailsApi,addAttedanceApi } from '../../../Api/kaizen';
import CreateCase from './CreateCase';
import AddAttendanceMarked from './AddAttendanceMarked';
import { FaCheckCircle } from 'react-icons/fa';

function DashboardHeader() {
  const { loginUserData, logout,refreshKey } = useKAuth();
  const [createCaseModal, setCreateCaseModal] = useState(false);
  const [attendance, setAttendance] = useState(null);
  const [workingTime, setWorkingTime] = useState('00 : 00 : 00');
  const [attendanceModal,setAttendanceModal] = useState(false);

  useEffect(() => {
    getLoginTime();
  }, [refreshKey]);

  
  const getLoginTime = async () => {
    try {
      const response = await getLogiTimeDetailsApi();
      console.log('time details:', response);
      if (response?.isSuccess && response?.data) {
        setAttendance(response.data);
      }
    } catch (error) {
      console.log('time details error:', error);
    }
  };

  const handleLogout = () => {
    console.log(attendance?.id);
    logout(attendance?.id);
  };

  

  // Calculate working time from loginAt
  useEffect(() => {
    if (!attendance?.loginAt) {
      setWorkingTime('00 : 00 : 00');
      return;
    }

    const updateWorkingTime = () => {
      const loginTime = new Date(attendance.loginAt).getTime();

      // If logged out, calculate until logout time.
      // Otherwise calculate until current time.
      const endTime = attendance.logoutAt ? new Date(attendance.logoutAt).getTime() : Date.now();
      let difference = Math.max(0, endTime - loginTime);
      const totalSeconds = Math.floor(difference / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setWorkingTime(
        `${String(hours).padStart(2, '0')} : ` +
          `${String(minutes).padStart(2, '0')} : ` +
          `${String(seconds).padStart(2, '0')}`
      );
    };

    // Immediately calculate
    updateWorkingTime();

    // Continue updating only while user is logged in
    if (!attendance.logoutAt) {
      const interval = setInterval(updateWorkingTime, 1000);

      return () => clearInterval(interval);
    }
  }, [attendance]);

  // Format login time
  const getLoginTimeFormatted = () => {
    if (!attendance?.loginAt) {
      return '--';
    }

    return new Date(attendance.loginAt).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Get user name
  const userName = loginUserData?.name || attendance?.employeeName || 'Kaizen User';

  return (
    <div className="dashboard-header">
      <div className="dashboard-header-gradient">
        {/* Welcome Section */}
        <div className="flex flex-col">
          <div className="dashboard-header-welcome">
            <div className="dashboard-header-welcome-icon">
              <User size={28} className="text-white" />
            </div>

            <div>
              <h1 className="dashboard-header-title">
                Welcome, <span className="font-bold">{userName}</span>!
              </h1>

              <p className="dashboard-header-subtitle">Here's your overview for today</p>
            </div>
          </div>

          {/* Working Time */}
          {/* {!attendance?.logoutAt ? (
      <div className="dashboard-header-time mt-2">
        <div className="dashboard-header-time-display">
          
          <div className="dashboard-header-time-icon">
            <Clock size={20} className="text-white/80" />
          </div>

          <div className="dashboard-header-time-value">
            {workingTime}
          </div>

          <div className="dashboard-header-time-login">
            → Logged in at {getLoginTimeFormatted()}
          </div>

        </div>
      </div>
    ) : (
    <div className="mt-2 bg-gray-100/10 px-3 py-2 rounded-xl flex items-center gap-2">
      <FaCheckCircle className="text-green-500 text-[16px] flex-shrink-0" />

      <p className="text-green-500 text-[14px]">
        You've completed your work for today. See you tomorrow!
      </p>
    </div>
    )} */}
        </div>

        {/* Action Buttons */}
        <div className="dashboard-header-actions">
          {/* {!attendance?.logoutAt && <button onClick={()=>setAttendanceModal(true)} className="dashboard-header-btn dashboard-header-btn-third">
            <User size={18} />
            <span>Attdance marked</span>
          </button>
          } */}
          <button onClick={handleLogout} className="dashboard-header-btn dashboard-header-btn-logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          <button
            onClick={() => setCreateCaseModal(true)}
            className="dashboard-header-btn dashboard-header-btn-primary"
          >
            <PlusCircle size={18} />
            <span>Create Case</span>
          </button>

          <button className="dashboard-header-btn dashboard-header-btn-secondary">
            <Clock size={18} />
            <span>Fill Daily Work</span>
          </button>

          <button className="dashboard-header-btn dashboard-header-btn-secondary">
            <DollarSign size={18} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Create Case Modal */}
      <Modal
        isOpen={createCaseModal}
        onClose={() => setCreateCaseModal(false)}
        title="Create Case"
        subtitle="Fill in the details below to create a new case"
        maxWidth="max-w-7xl"
      >
        <CreateCase onClose={() => setCreateCaseModal(false)} />
      </Modal>

      <Modal
      isOpen={attendanceModal}
        onClose={() => setAttendanceModal(false)}
        title="Marked Attendance"
        subtitle="Mark your attendance for today"
        maxWidth="max-w-3xl"
      >
        <AddAttendanceMarked onClose={()=>setAttendanceModal(false)}/>
      </Modal>
    </div>
  );
}

export default DashboardHeader;
