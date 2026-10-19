import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiUsers,
  FiMessageCircle,
  FiChevronLeft,
  FiChevronRight,
  FiLogOut,
  FiSearch,
  FiX,
  FiUserPlus,
  FiCalendar,
  FiDollarSign,
  FiFileText,
  FiFramer,
  FiCheckCircle, // for Allocate Leave (exists)
  FiShield, // for Allow Permission
  FiBarChart2, // for Attendance Report
  FiBriefcase, // for WFH Applications
  FiUserCheck, // for Client Side Employee
  FiClipboard,
  FiCreditCard,
  FiPackage,
  FiBookOpen,
  FiAward,
} from 'react-icons/fi';
import { useAuth } from '../../../hook/AuthContext.jsx';
import {
  Angle,
  ChessKnightIcon,
  Circle,
  Crown,
  MarsStroke,
  Monitor,
  PaperBag,
  ReceiptText,
  Timeline,
  Workflow,
} from 'lucide-react';
// import logo from '../../assets/RDLOGO.png'
import logo from '../../assets/logotrsp.png';

// ============================================================
// CONSTANTS
// ============================================================

export const MENU_ITEMS = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: FiHome,
    // path: '/admin-dashboard',
    path: '/new-admin-dashboard',
  },
  {
    id: 'Employees',
    name: 'Employees',
    icon: FiUsers,
    path: '/all-employees',
  },
  {
    id: 'Add Employee',
    name: 'Add Employee',
    icon: FiUserPlus,
    path: '/add-employee',
  },
  {
    id: 'Attendance',
    name: 'Attendance',
    icon: FiCalendar,
    path: '/employee-attendance',
  },
  {
    id: 'Leaves',
    name: 'Leaves',
    icon: FiMessageCircle,
    path: '/employee-leave-application',
  },
  {
    id: 'Create Salary Structure',
    name: 'Create Salary Structure',
    icon: FiDollarSign,
    path: '/create-salary-structure',
  },
  {
    id: 'Salary Slip',
    name: 'Salary Slip',
    icon: PaperBag,
    path: '/employee-salary-structure',
  },
  // {
  //   id: 'Generate Salary',
  //   name: 'Generate Salary',
  //   icon: FiFileText,
  //   path: '/generate-salary',
  // },
  {
    id: 'Allocate Leave',
    name: 'Allocate Leave',
    icon: FiCheckCircle, // ✓ allocation/confirmation
    path: '/allocate-leave',
  },
  {
    id: 'Allow Permission',
    name: 'Allow Permission',
    icon: FiShield, // 🔒 permissions
    path: '/allow-permission',
  },
  {
    id: 'Attendance Report',
    name: 'Attendance Report',
    icon: FiBarChart2, // 📊 report
    path: '/attendance-report',
  },
  {
    id: 'WFH Applications',
    name: 'WFH Applications',
    icon: FiBriefcase, // 💼 work from home
    path: '/work-from-home-applications',
  },
  {
    id: 'Client Side Employee',
    name: 'Client Side Employee',
    icon: FiUserCheck, // ✅ client employee
    path: '/client-side-employee',
  },
  {
    id: 'Duty Roaster',
    name: 'Duty Roaster',
    icon: Workflow, // ✅ client employee
    path: '/duty-roaster',
  },
  {
    id: 'Branch Setting Master',
    name: 'Branch Setting Master',
    icon: MarsStroke, // ✅ client employee
    path: '/master',
  },
  {
    id: 'Interview Master',
    name: 'Interview Master',
    icon: Circle,
    path: '/interview-master',
  },
  {
    id: 'Interview',
    name: 'Interview',
    icon: Timeline,
    path: '/interview',
  },
  {
    id: 'Employee 360',
    name: 'Employee 360',
    icon: Angle,
    path: '/employee360',
  },
  {
    id: 'OT master',
    name: 'OT master',
    icon: FiClipboard,
    path: '/ot-master',
  },
  {
    id: 'Advance Payment',
    name: 'Advance Payment',
    icon: FiCreditCard,
    path: '/advance-payment',
  },
  {
    id: 'Asset Management',
    name: 'Asset Management',
    icon: FiPackage,
    path: '/asset-management',
  },
  {
    id: 'Expense Master',
    name: 'Expense Master',
    icon: FiFileText,
    path: '/expense-master',
  },
  {
    id: 'Training Master',
    name: 'Training Master',
    icon: FiBookOpen,
    path: '/training-master',
  },
  {
    id: 'Training Certificate',
    name: 'Training Certificate',
    icon: FiAward,
    path: '/training-certificate',
  },
];


const MENU_SECTIONS = [
  {
    title: 'MAIN MENU',
    items: ['dashboard', 'Employees', 'Add Employee', 'Attendance', 'Leaves'],
  },
  {
    title: 'PAYROLL & FINANCE',
    items: [
      'Create Salary Structure',
      'Salary Slip',
      'Allocate Leave',
      'Advance Payment',
      'Expense Master',
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      'Allow Permission',
      'Attendance Report',
      'WFH Applications',
      'Client Side Employee',
      'Duty Roaster',
      'Branch Setting Master',
      'Interview Master',
      'Interview',
      'Employee 360',
      'OT master',
      'Asset Management',
    ],
  },
  {
  title: "LEARNING & DEVELOPMENT",
  items: [
    "Training Master",
    "Training Certificate"
  ],
},
];

function SideBar({ isCollapsed, setIsCollapsed }) {
  const { logout, user, profileData } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ============================================================
  // STATE
  // ============================================================

  const [activeItem, setActiveItem] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredItems, setFilteredItems] = useState(MENU_ITEMS);

  const activeItemRef = useRef(null);

  // ============================================================
  // MEMOIZED VALUES
  // ============================================================

  const userInitial = useMemo(() => {
    return user?.EmployeeName?.charAt(0)?.toUpperCase() || 'U';
  }, [user?.EmployeeName]);

  const profileImage = useMemo(() => {
    if (!profileData?.ProfileImage) return null;
    return profileData.ProfileImage.startsWith('data:image')
      ? profileData.ProfileImage
      : `data:image/jpeg;base64,${profileData.ProfileImage}`;
  }, [profileData?.ProfileImage]);

  // ============================================================
  // EFFECTS
  // ============================================================

  // Set active item based on current route
  useEffect(() => {
    const activeMenu = MENU_ITEMS.find((item) => item.path === location.pathname);
    if (activeMenu) {
      setActiveItem(activeMenu.id);
    }
  }, [location.pathname]);

  // Scroll active item into view automatically when active item changes
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeItem, isCollapsed]);

  // Filter menu items based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredItems(MENU_ITEMS);
      return;
    }

    const filtered = MENU_ITEMS.filter((item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredItems(filtered);
  }, [searchTerm]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const toggleSidebar = useCallback(() => {
    setIsCollapsed(!isCollapsed);
    setSearchTerm(''); // Clear search when collapsing
  }, [isCollapsed, setIsCollapsed]);

  const handleNavigation = useCallback(
    (item) => {
      setActiveItem(item.id);
      navigate(item.path);
      setSearchTerm(''); // Clear search after navigation
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      }
    },
    [navigate, setIsCollapsed]
  );

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  const handleLogout = useCallback(
    async (userId) => {
      try {
        const response = await logout(userId);
        return response;
      } catch (error) {
        return error;
      }
    },
    [logout]
  );

  // ============================================================
  // RENDER HELPERS
  // ============================================================

  const renderProfileImage = () => {
    if (profileImage) {
      return (
        <img
          src={profileImage}
          alt={user?.EmployeeName || 'Profile'}
          className="w-full h-full object-cover"
        />
      );
    }
    return <span>{userInitial}</span>;
  };

  const renderMenuItem = (item) => {
    const Icon = item.icon;
    const isActive = activeItem === item.id;

    return (
      <li key={item.id} ref={isActive ? activeItemRef : null}>
        <button
          onClick={() => handleNavigation(item)}
          // className={`
          //   pointer
          //   w-full
          //   flex
          //   items-center
          //   ${isCollapsed ? 'justify-center' : 'gap-3'}
          //   px-4
          //   py-3.5
          //   rounded-2xl
          //   transition-all
          //   duration-200
          //   group
          //   relative
          //   ${
          //     isActive
          //       ? 'bg-[#032e40] text-white font-semibold shadow-md shadow-[#032e40]/20'
          //       : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
          //   }
          // `}

          className={`
          cursor-pointer
          w-full
          flex
          items-center
          ${isCollapsed ? 'justify-center' : 'gap-3'}
          px-4
          py-3.5
          rounded-2xl
          transition-all
          duration-200
          ease-in-out
          group
          relative
          ${
            isActive
              ? 'bg-[#042e41] text-white font-semibold shadow-md shadow-[#042e41]/20'
              : 'text-gray-600 hover:bg-[#eaf1f4] hover:text-[#042e41]'
          }
        `}
        >
          {/* Active Indicator on Left */}
          {isActive && (
            <div
              className={`
                absolute 
                left-1.5 
                top-1/2 
                transform -translate-y-1/2 
                w-1.5 
                h-7 
                bg-white 
                rounded-full
                shadow-sm
              `}
            />
          )}

          {/* Icon */}
          {/* <Icon
            className={`
              text-xl 
              transition-all 
              duration-200
              ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}
            `}
          /> */}

          <Icon
            className={`
              shrink-0
              text-xl
              transition-colors
              duration-200
              ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-[#042e41]'}
            `}
          />

          {/* Menu Text */}
          <span
            className={`
              ${!isCollapsed ? 'opacity-100' : 'opacity-0 w-0'} 
              transition-all 
              duration-300 
              font-medium 
              text-sm
              whitespace-nowrap 
              overflow-hidden
              ${isActive ? 'text-white font-semibold' : 'text-gray-700'}
              flex-1
              text-left
            `}
          >
            {item.name}
          </span>

          {/* Tooltip for collapsed state */}
          {isCollapsed && (
            <div
              className="
                absolute 
                left-full 
                ml-4 
                px-3 
                py-2 
                bg-gray-800 
                text-white 
                text-xs 
                font-medium 
                rounded-lg 
                opacity-0 
                group-hover:opacity-100 
                pointer-events-none 
                transition-all 
                duration-200 
                whitespace-nowrap 
                shadow-xl 
                z-50
                transform 
                group-hover:translate-x-0 
                -translate-x-1
              "
            >
              {item.name}
              <div className="absolute -left-1.5 top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-gray-800" />
            </div>
          )}
        </button>
      </li>
    );
  };

  const renderNoResults = () => (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <FiSearch className="text-4xl text-gray-300 mb-3" />
      <p className="text-sm font-medium text-gray-600">No menus found</p>
      <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
    </div>
  );

  const renderSearchBar = () => {
    if (isCollapsed) return null;

    return (
      <div className="px-5 py-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search menus..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 inputBox"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FiX className="text-sm" />
            </button>
          )}
          {searchTerm && (
            <div className="absolute -bottom-6 right-0 text-xs text-gray-400">
              {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderUserProfile = () => (
    <button
      onClick={() => handleLogout(user?.UserId)}
      className={`
        pointer
        w-full 
        flex 
        items-center 
        ${isCollapsed ? 'justify-center' : 'gap-3'} 
        px-4 
        py-3 
        rounded-2xl 
        hover:bg-red-50
        transition-all 
        duration-200 
        group 
        relative
      `}
    >
      {/* Profile Image */}
      <div
        className="
          w-11 h-11
          rounded-full
          bg-gradient-to-br from-[#073950] to-[#022231]
          flex items-center justify-center
          text-sm font-bold text-white
          shadow-lg shadow-blue-500/20
          shrink-0
          relative
          overflow-hidden
        "
      >
        {renderProfileImage()}
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-white/10 to-transparent pointer-events-none" />
      </div>

      {/* User Info */}
      <div
        className={`
          ${!isCollapsed ? 'opacity-100' : 'opacity-0 w-0'} 
          transition-all 
          duration-300 
          overflow-hidden 
          text-left
          flex-1
        `}
      >
        <p className="text-[10px] text-gray-800 font-bold flex-nowrap capitalize">
          {user?.EmployeeName || 'User'}
        </p>
        <p className="text-[10px] text-gray-400">{user?.DepartmentName}</p>
      </div>

      {/* Logout Icon */}
      {!isCollapsed && (
        <FiLogOut className="text-gray-400 text-lg opacity-0 group-hover:opacity-100 transition-opacity" />
      )}

      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <div
          className="
            absolute 
            left-full 
            ml-4 
            px-3 
            py-2 
            bg-gray-800 
            text-white 
            text-xs 
            font-medium 
            rounded-lg 
            opacity-0 
            group-hover:opacity-100 
            pointer-events-none 
            transition-all 
            duration-200 
            whitespace-nowrap 
            shadow-xl 
            z-50
            transform 
            group-hover:translate-x-0 
            -translate-x-1
          "
        >
          <p className="text-[8px]">{user?.EmployeeName || 'User Name'}</p>
          <div className="absolute -left-1.5 top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-gray-800" />
        </div>
      )}
    </button>
  );

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div
        className={`
          ${isCollapsed ? 'w-20' : 'w-72'} 
          h-full 
          bg-white 
          border-r border-gray-200/80 
          shadow-xl shadow-gray-200/30
          relative 
          transition-all 
          duration-300 
          ease-in-out
          flex 
          flex-col
        `}
      >
        {/* Logo Section */}
        <div className="relative flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3 overflow-hidden">
                      {/* <div
                className="
                  w-10 h-10 
                  rounded-2xl 
                  bg-gradient-to-br from-[#073950] to-[#022231]
                  flex items-center justify-center 
                  text-xl font-bold text-white 
                  shadow-lg shadow-blue-500/30 
                  shrink-0
                  relative
                "
              >
                <span className="relative z-10 uppercase text-[10px]">R.D</span>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400/20 to-transparent" />
              </div> */}
            <img src={logo} alt="logo" className="w-[60px] h-[60px] object-contain" />
          </div>

          {/* Toggle Button */}
          <button
            onClick={toggleSidebar}
            className={`
      p-2.5 pointer
      rounded-xl 
      hover:bg-gray-100 
      transition-all 
      duration-200 
      hover:scale-105 
      text-gray-500 
      hover:text-gray-700
      ${isCollapsed ? 'absolute -right-3 top-6 bg-white shadow-md border border-gray-200' : ''}
    `}
          >
            {isCollapsed ? (
              <FiChevronRight className="text-lg" />
            ) : (
              <FiChevronLeft className="text-lg" />
            )}
          </button>
        </div>

        {/* Search Bar */}
        {renderSearchBar()}

        {/* Navigation Menu */}
        {/* <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent"> */}

        <nav className="flex-1 overflow-y-auto px-3 py-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          {filteredItems.length === 0 && searchTerm && !isCollapsed ? (
            renderNoResults()
          ) : (
            // <ul className="space-y-1.5">{filteredItems.map(renderMenuItem)}</ul>

            <div className="space-y-5">
              {MENU_SECTIONS.map((section) => {
                const sectionItems = filteredItems.filter((item) =>
                  section.items.includes(item.id)
                );

                if (sectionItems.length === 0) {
                  return null;
                }

                return (
                  <div key={section.title}>
                    {!isCollapsed && (
                      <p className="mb-2 px-4 text-[12px] font-bold tracking-[1.5px]  text-[#334155]">
                        {section.title}
                      </p>
                    )}

                    <ul className="space-y-1.5">{sectionItems.map(renderMenuItem)}</ul>
                  </div>
                );
              })}
            </div>
          )}
        </nav>

        {/* Bottom Section - User Profile */}
        <div className="border-t border-gray-100 pt-3 px-3 pb-4">{renderUserProfile()}</div>
      </div>
    </div>
  );
}

export default SideBar;
