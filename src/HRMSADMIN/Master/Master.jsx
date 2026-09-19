import React, { useState } from "react";
import CompanyList from "./CompanyList";
import BrachList from "./BrachList";
import DepartmentList from "./DepartmentList";
import DesignationList from "./DesignationList";
import RoleList from "./RoleList";
import ShiftList from "./ShiftList";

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
];

function Master() {
    const [activeTab, setActiveTab] = useState(TABS[0].key);
    const active = TABS.find((t) => t.key === activeTab);
    const ActiveComponent = active?.component;

    return (
        <div className="w-full h-screen overflow-hidden flex flex-col">
            <div className="flex flex-col md:flex-row flex-1 min-h-0">
                
                {/* SIDEBAR */}
                <aside className="md:w-60 w-full md:border-r border-b md:border-b-0 border-slate-200 bg-slate-50 md:h-full md:overflow-y-auto overflow-x-auto flex-shrink-0">
                    <nav className="flex md:flex-col flex-row md:overflow-visible overflow-x-auto">
                        {TABS.map((tab) => {
                            const isActive = tab.key === activeTab;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`
                                        group
                                        flex items-center gap-3
                                        px-4 py-3
                                        text-sm font-semibold
                                        border-l-4
                                        whitespace-nowrap
                                        transition
                                        ${
                                            isActive
                                                ? "bg-white border-l-[#0A5878] text-[#042E41]"
                                                : "border-l-transparent text-slate-600 hover:bg-white hover:text-[#042E41]"
                                        }
                                    `}
                                >
                                    <span className="text-base">{tab.icon}</span>
                                    <span>{tab.label}</span>

                                    {isActive && (
                                        <span className="ml-auto hidden md:inline text-[#0A5878]">
                                            ▸
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </aside>

                {/* CONTENT AREA */}
                <main className="flex-1 p-4 md:p-6 bg-white h-full overflow-y-auto min-w-0">
                    {ActiveComponent ? (
                        <ActiveComponent />
                    ) : (
                        <div className="text-slate-400 text-sm">
                            Select a tab.
                        </div>
                    )}
                </main>
                
            </div>
        </div>
    );
}

export default Master;