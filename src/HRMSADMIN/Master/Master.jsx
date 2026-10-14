import React, { useEffect, useState } from "react";
import CompanyList from "./CompanyList";
import BrachList from "./BrachList";
import DepartmentList from "./DepartmentList";
import DesignationList from "./DesignationList";
import RoleList from "./RoleList";
import ShiftList from "./ShiftList";
import AnnouncementList from "./AnnoumentList";
import AddUpdateAppVersion from "./AddUpdateAppVersion";
import LeaveMasterList from "./LeaveMasterList";
import MasterPassword from "./MasterPassword";
import SaveVaccine from "./SaveVaccine";

const TABS = [
    {
        key: "company",
        label: "Company",
        icon: "🏢",
        component: () => <CompanyList />,
    },
    {
        key: "branch",
        label: "Branch",
        icon: "🏬",
        component: () => <BrachList />,
    },
    {
        key: "department",
        label: "Department",
        icon: "🗂️",
        component: () => <DepartmentList />,
    },
    {
        key: "designation",
        label: "Designation",
        icon: "🎯",
        component: () => <DesignationList />,
    },
    {
        key: "role",
        label: "Role",
        icon: "🛡️",
        component: () => <RoleList />,
    },
    {
        key: "shift",
        label: "Shift",
        icon: "⏰",
        component: () => <ShiftList />,
    },
     {
        key: "Announcement",
        label: "Announcement",
         icon: "📢",
        component: () => <AnnouncementList />,
    },
    {
        key: "App Version",
        label: "App Version",
        icon: "📱",
        component: () => <AddUpdateAppVersion />,
    },
    {
        key: "Leave Master",
        label: "Leave Master",
        icon: "❤️",
        component: () => <LeaveMasterList />,
    },
    {
        key: "Master Password",
        label: "Master Password",
        icon: "🔐",
        component: () => <MasterPassword />,
    },
    {
        key: "Save Vaccine",
        label: "Save Vaccine",
        icon: "💉",
        component: () => <SaveVaccine />,
    },
];

function Master() {
    const [activeTab, setActiveTab] = useState(TABS[0].key);
    const active = TABS.find((t) => t.key === activeTab);
    const ActiveComponent = active?.component;

    useEffect(()=>{
        window.scrollTo({
            top:0,
            behavior:"smooth"
        })
    },[])

    return (
        <div className="w-full h-screen overflow-hidden flex flex-col bg-slate-50">
            {/* ============ TOP TABS ============ */}
            <div className="border-b border-slate-200 bg-white flex-shrink-0">
                <nav className="flex flex-row overflow-x-auto">
                    {TABS.map((tab) => {
                        const isActive = tab.key === activeTab;

                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                className={`
                                    group pointer
                                    flex items-center gap-2
                                    px-4 py-3
                                    text-sm font-semibold
                                    border-b-2
                                    whitespace-nowrap
                                    transition
                                    ${
                                        isActive
                                            ? "border-b-[#0A5878] text-[#042E41]"
                                            : "border-b-transparent text-slate-600 hover:text-[#042E41] hover:border-b-slate-300"
                                    }
                                `}
                            >
                                <span className="text-base">{tab.icon}</span>
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* ============ CONTENT AREA ============ */}
            <main className="flex-1 p-4 md:p-6 bg-white overflow-y-auto min-w-0">
                {ActiveComponent ? (
                    <ActiveComponent />
                ) : (
                    <div className="text-slate-400 text-sm">
                        Select a tab.
                    </div>
                )}
            </main>
        </div>
    );
}

export default Master;