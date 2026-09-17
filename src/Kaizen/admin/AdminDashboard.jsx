import React, { useEffect, useState } from 'react';
import { useKAuth } from '../../../hook/KAuthContext';
import { getCaseDetailsApi } from '../../../Api/kaizen';
import {
  ShieldCheck,
  Users,
  Briefcase,
  FileCheck,
  BriefcaseMedical,
  TrendingUp,
  UserPlus,
  FolderOpen,
  Handshake,
  Building2,
} from 'lucide-react';
import AdminDashBoardHeader from './AdminDashBoardHeader';
import Modal from '../../components/Modal';
import CreateCase from '../user/CreateCase';
import AddExpense from '../user/AddExpense';
import AddUser from './AddUser';
import AddProject from './AddProject';
import AddDeal from './AddDeal';
import AddClient from './AddClient';
import AdminClientDashboard from './AdminlientDashboard';
import AdminHISClientOverview from './AdminHISClientOverview';
import AdminGetEmployeeAttendance from './AdminGetEmployeeAttendance';

function AdminDashboard() {
  const [caseData, setCaseData] = useState(null);
  const { refreshKey, loginUserData,adminAllow } = useKAuth();
  const [isModalOpen,setIsModalOpen]= useState(false)
  const [isModalOpenExpansion,setIsModalOpenExpansion]= useState(false)
  const [isModalOpenAddUser,setIsModalOpenAddUser]= useState(false)
  const [isModalOpenAddProject,setIsModalOpenAddProject]= useState(false)
  const [isModalOpenAddDeal,setIsModalOpenAddDeal]= useState(false)
  const [isModalOpenAddClient,setIsModalOpenAddClient]= useState(false)


  useEffect(() => {
    getAdminCaseDetails();
  }, [refreshKey]);

  const getAdminCaseDetails = async () => {
    try {
      const response = await getCaseDetailsApi();
      setCaseData(response);
    } catch (error) {
      console.log('Admin case details error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Welcome Banner */}
      {adminAllow && <div className="rounded-2xl bg-gradient-to-r from-[#042E41] to-[#0A5474] p-6 text-white shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* LEFT: Text */}
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md mb-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Admin Portal</span>
            </div>
            <h1 className="text-2xl font-bold">
              Welcome back, {loginUserData?.firstName || 'Admin'}!
            </h1>
            <p className="text-sm text-gray-200 mt-1">
              Here is your Kaizen admin overview for overall system activity, active cases, and team performance.
            </p>
          </div>

          {/* RIGHT: Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Create Case */}
            <button
             onClick={()=>setIsModalOpen(true)}
              type="button"
              className="inline-flex pointer items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
            >
              <BriefcaseMedical className="h-4 w-4" />
              Create Case
            </button>

            {/* Add Expansion */}
            <button
            onClick={()=>setIsModalOpenExpansion(true)}
              type="button"
              className="inline-flex pointer items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
            >
              <TrendingUp className="h-4 w-4" />
              Add Expansion
            </button>

            {/* Add User */}
            <button
            onClick={()=>{setIsModalOpenAddUser(true)}}
              type="button"
              className="inline-flex pointer items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4" />
              Add User
            </button>

            {/* Add Project */}
            <button
            onClick={()=>setIsModalOpenAddProject(true)}
              type="button"
              className="inline-flex pointer items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
            >
              <FolderOpen className="h-4 w-4" />
              Add Project
            </button>

            {/* Add Deal */}
            <button
            onClick={()=>setIsModalOpenAddDeal(true)}
              type="button"
              className="inline-flex pointer items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
            >
              <Handshake className="h-4 w-4" />
              Add Deal
            </button>

            {/* Add Client */}
            <button
            onClick={()=>setIsModalOpenAddClient(true)}
              type="button"
              className="inline-flex pointer items-center gap-2 rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/30 active:scale-[0.98]"
            >
              <Building2 className="h-4 w-4" />
              Add Client
            </button>
          </div>
        </div>
        <Modal
        title="Create Case"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        >
          <CreateCase/>
        </Modal>
        <Modal
        title="Add Expansion"
        isOpen={isModalOpenExpansion}
        onClose={() => setIsModalOpenExpansion(false)}
        >
          <AddExpense/>
        </Modal>
        <Modal
        title="Add User"
        isOpen={isModalOpenAddUser}
        onClose={() => setIsModalOpenAddUser(false)}
        >
          <AddUser/>
        </Modal>
        <Modal
        title="Add Project"
        isOpen={isModalOpenAddProject}
        onClose={() => setIsModalOpenAddProject(false)}
        >
          <AddProject/>
        </Modal>

        <Modal
        title="Add Deal"
        isOpen={isModalOpenAddDeal}
        onClose={() => setIsModalOpenAddDeal(false)}
        >
          <AddDeal/>
        </Modal>
        <Modal
        title="Add Client"
        isOpen={isModalOpenAddClient}
        onClose={() => setIsModalOpenAddClient(false)}
        >
          <AddClient/>
        </Modal>
      </div>}
      <AdminClientDashboard/>
      <AdminHISClientOverview/>
      {/* <AdminGetEmployeeAttendance/> */}
      {/* <UserPerformanceRecentActivity /> */}
    </div>
  );
}

export default AdminDashboard;