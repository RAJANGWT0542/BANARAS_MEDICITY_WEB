import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BriefcaseBusiness,
  FolderOpen,
  FolderCheck,
  BarChart3,
  BookOpen,
  Clock,
  MessageSquare,
  DollarSign,
  UserCheck,
  ChevronRight as ChevronRightIcon,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useKAuth } from '../../hook/KAuthContext';

function KsideBar() {
  const [collapsed, setCollapsed] = useState(true);
  const [expandedMenus, setExpandedMenus] = useState({});
  const [isHovered, setIsHovered] = useState(false);
  const { logout, loginUserData } = useKAuth();
  const location = useLocation();

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/kaizen/user-dashboard',
    },
    {
      name: 'Cases',
      icon: FolderOpen,
      subItems: [
        // { name: "Create Case", icon: PlusCircle },
        { name: 'My Cases', icon: FolderCheck, path: '/kaizen/my-active-casses' },
        { name: 'Mentor Cases', icon: Users },
      ],
    },
    {
      name: 'Analytics',
      icon: BarChart3,
      subItems: [{ name: 'Reports', icon: FileText }],
    },
    {
      name: 'Resources',
      icon: BookOpen,
      subItems: [
        { name: 'Fill Time Sheet', icon: Clock },
        { name: 'Meeting', icon: MessageSquare, path: '/kaizen/user-meetings' },
        { name: 'Expansion', icon: DollarSign, path: '/kaizen/user-expansion' },
        { name: 'Attendance', icon: UserCheck,path: '/kaizen/user-attendance' },
      ],
    },
    {
      name: 'Settings',
      icon: Settings,
    },
  ];

  const effectiveCollapsed = collapsed && !isHovered;

  const toggleMenu = (menuName) => {
    if (collapsed && !isHovered) return;
    setExpandedMenus((prev) => ({
      ...prev,
      [menuName]: !isMenuExpanded(menuName),
    }));
  };

  const isMenuExpanded = (menuName) => {
    if (expandedMenus[menuName] !== undefined) {
      return expandedMenus[menuName];
    }
    const item = menuItems.find((m) => m.name === menuName);
    if (item?.subItems) {
      return item.subItems.some((sub) => sub.path && location.pathname === sub.path);
    }
    return false;
  };

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative flex flex-col bg-white border-r border-gray-200
        transition-all duration-300 ease-in-out shrink-0
        ${effectiveCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo / Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {!effectiveCollapsed && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#042E41] flex items-center justify-center">
              <BriefcaseBusiness className="text-white w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800">Kaizen</h2>
              <p className="text-xs text-gray-500">Management</p>
            </div>
          </div>
        )}

        {effectiveCollapsed && (
          <div className="w-9 h-9 mx-auto rounded-lg bg-[#042E41] flex items-center justify-center">
            <BriefcaseBusiness className="text-white w-5 h-5" />
          </div>
        )}
      </div>

      {/* Collapse Toggle Button */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="
          absolute -right-3 top-6
          w-6 h-6
          bg-white border border-gray-300
          rounded-full
          flex items-center justify-center
          text-gray-600
          hover:bg-gray-100
          shadow-sm
          z-20
          transition-transform duration-300 ease-in-out
          hover:scale-110
        "
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Menu */}
      <nav className="min-h-0 flex-1 overflow-y-auto p-3 space-y-1">
        {!effectiveCollapsed && (
          <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Main Menu
          </p>
        )}

        {menuItems.map((item) => {
          const Icon = item.icon;
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isExpanded = isMenuExpanded(item.name);
          const isItemActive = item.path
            ? location.pathname === item.path
            : hasSubItems &&
              item.subItems.some((sub) => sub.path && location.pathname === sub.path);
          const MenuItem = item.path ? Link : 'button';

          return (
            <div key={item.name}>
              {/* Parent Menu Item */}
              <MenuItem
                {...(item.path
                  ? { to: item.path }
                  : {
                      onClick: () => {
                        if (hasSubItems) {
                          toggleMenu(item.name);
                        }
                      },
                    })}
                className={`pointer
                    group w-full flex items-center
                    ${effectiveCollapsed ? 'justify-center' : 'gap-3'}
                    px-3 py-3 rounded-lg
                    text-sm font-medium
                    transition-all duration-200
                    ${
                      isItemActive
                        ? 'bg-[#042E41]/10 text-[#042E41]'
                        : 'text-gray-600 hover:bg-[#042E41]/5 hover:text-[#042E41]'
                    }
                    ${hasSubItems ? 'cursor-pointer' : ''}
                  `}
                title={effectiveCollapsed ? item.name : ''}
              >
                <Icon
                  size={20}
                  className={`
                      shrink-0 transition-colors duration-200
                      ${
                        isItemActive ? 'text-[#042E41]' : 'text-gray-500 group-hover:text-[#042E41]'
                      }
                    `}
                />

                {!effectiveCollapsed && (
                  <>
                    <span className="flex-1 text-left">{item.name}</span>
                    {hasSubItems && (
                      <span className="ml-auto transition-transform duration-300 ease-in-out">
                        <ChevronRightIcon
                          size={16}
                          className={`
                                                        transform transition-transform duration-300
                                                        ${isExpanded ? 'rotate-90' : 'rotate-0'}
                                                    `}
                        />
                      </span>
                    )}
                  </>
                )}
              </MenuItem>

              {/* Sub Menu Items with smooth height/opacity animation */}
              {hasSubItems && !effectiveCollapsed && (
                <div
                  className="overflow-hidden transition-all duration-300 ease-in-out"
                  style={{
                    maxHeight: isExpanded ? '500px' : '0',
                    opacity: isExpanded ? 1 : 0,
                  }}
                >
                  <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#042E41]/20 pl-2">
                    {item.subItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const isSubActive = subItem.path && location.pathname === subItem.path;
                      const SubMenuItem = subItem.path ? Link : 'button';
                      return (
                        <SubMenuItem
                          key={subItem.name}
                          {...(subItem.path ? { to: subItem.path } : {})}
                          className={`
                                      w-full flex items-center gap-3
                                      px-3 py-2 rounded-lg
                                      text-sm font-medium
                                      transition-all duration-200
                                      ${
                                        isSubActive
                                          ? 'bg-[#042E41]/10 text-[#042E41] font-semibold'
                                          : 'text-gray-600 hover:bg-[#042E41]/5 hover:text-[#042E41]'
                                      }
                                    `}
                        >
                          <SubIcon
                            size={18}
                            className={`shrink-0 transition-colors duration-200 ${isSubActive ? 'text-[#042E41]' : 'text-gray-400 group-hover:text-[#042E41]'}`}
                          />
                          <span>{subItem.name}</span>
                        </SubMenuItem>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="shrink-0 p-3 border-t border-gray-200 bg-white">
        <button
          onClick={logout}
          className={`
            w-full flex items-center
            ${effectiveCollapsed ? 'justify-center' : 'gap-3'}
            px-3 py-3 rounded-lg
            text-sm font-medium
            text-red-500
            hover:bg-red-50
            transition-all duration-200
          `}
          title={effectiveCollapsed ? 'Logout' : ''}
        >
          <LogOut size={20} />
          {!effectiveCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default KsideBar;
