import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiChevronLeft,
  FiChevronRight,
  FiLogOut,
  FiSearch,
  FiX,
  FiFileText,
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../../../hook/AuthContext.jsx';
import logo from '../../assets/sudha.png';
import { getSideBarMenuApi } from '../../../Api/hrms.js';
import { useQuery } from '@tanstack/react-query';

// ============================================================
// SECTION CONFIGURATION
// ============================================================

const SECTION_ORDER = [
  'MAIN MENU',
  'PAYROLL & FINANCE',
  'ADMINISTRATION',
  'LEARNING & DEVELOPMENT',
];

function SideBar({ isCollapsed, setIsCollapsed }) {
  const { logout, user, profileData,refreshKey } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: sideMenu = [], isLoading } = useQuery({
    queryKey: ['sideBarMenu', user?.UserId,refreshKey],
    queryFn: async () => {
      const response = await getSideBarMenuApi(user?.UserId);
      const rows = response?.data ?? response?.Data ?? response ?? [];
      return Array.isArray(rows) ? rows : [];
    },
    enabled: !!user?.UserId,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const activeItemRef = useRef(null);

  // ============================================================
  // MEMOIZED VALUES (100% Dynamic from API)
  // ============================================================

  const dynamicMenuItems = useMemo(() => {
    if (!Array.isArray(sideMenu) || sideMenu.length === 0) {
      return [];
    }

    return sideMenu
      .filter((m) => {
        if (!m) return false;
        if (m.IsActive === false || m.isActive === false) return false;
        const isAllowed =
          m.IsAllowed === true ||
          m.isAllowed === true ||
          String(m.IsAllowed).toLowerCase() === 'true' ||
          String(m.PermissionStatus || '').toLowerCase() === 'allowed';
        return isAllowed;
      })
      .map((m, idx) => {
        const key = (m.MenuKey || '').trim();
        const name = (m.MenuName || key || '').trim();
        const path = (m.MenuPath || '').trim() || '#';
        const iconUrl = (m.Icon || m.icon || '').trim();
        const section = (m.SectionName || m.ModuleName || m.Section || m.GroupName || 'MAIN MENU').trim();

        return {
          id: key || name || (m.MenuId != null ? String(m.MenuId) : `menu-${idx}`),
          name: name || key,
          path,
          iconUrl: iconUrl || null,
          section: section || 'MAIN MENU',
          menuId: m.MenuId,
        };
      });
  }, [sideMenu]);

  const activeItem = useMemo(() => {
    const currentPath = (location.pathname || '').toLowerCase();
    const activeMenu = dynamicMenuItems.find((item) => {
      const p = (item.path || '').toLowerCase();
      return p && p !== '#' && (p === currentPath || (p !== '/' && currentPath.startsWith(p)));
    });
    return activeMenu?.id || (dynamicMenuItems[0]?.id ?? '');
  }, [dynamicMenuItems, location.pathname]);

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) {
      return dynamicMenuItems;
    }
    const term = searchTerm.toLowerCase();
    return dynamicMenuItems.filter((item) =>
      item.name.toLowerCase().includes(term)
    );
  }, [dynamicMenuItems, searchTerm]);

  const groupedSections = useMemo(() => {
    const groups = new Map();

    filteredItems.forEach((item) => {
      const section = item.section || 'MAIN MENU';
      if (!groups.has(section)) {
        groups.set(section, []);
      }
      groups.get(section).push(item);
    });

    const ordered = [];
    SECTION_ORDER.forEach((secName) => {
      if (groups.has(secName)) {
        ordered.push({ title: secName, items: groups.get(secName) });
        groups.delete(secName);
      }
    });

    groups.forEach((items, title) => {
      ordered.push({ title, items });
    });

    return ordered;
  }, [filteredItems]);

  const userInitial = useMemo(() => {
    return user?.EmployeeName?.charAt(0)?.toUpperCase() || 'U';
  }, [user?.EmployeeName]);

  const profileImage = useMemo(() => {
    if (!profileData?.ProfileImage) return null;
    return profileData.ProfileImage.startsWith('data:image')
      ? profileData.ProfileImage
      : `data:image/jpeg;base64,${profileData.ProfileImage}`;
  }, [profileData]);

  // ============================================================
  // EFFECTS
  // ============================================================

  // Scroll active item into view automatically when active item changes
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeItem, isCollapsed]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const toggleSidebar = useCallback(() => {
    setIsCollapsed(!isCollapsed);
    setSearchTerm(''); // Clear search when collapsing
  }, [isCollapsed, setIsCollapsed]);

  const handleNavigation = useCallback(
    (item) => {
      if (item?.path && item.path !== '#') {
        navigate(item.path);
      }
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
    const isActive =
      activeItem === item.id ||
      (item.path && item.path !== '#' && location.pathname === item.path);

    return (
      <li key={item.id} ref={isActive ? activeItemRef : null}>
        <button
          onClick={() => handleNavigation(item)}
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

          {/* Icon from API or Default Fallback */}
          {item.iconUrl ? (
            <img
              src={item.iconUrl}
              alt={item.name}
              className="shrink-0 w-5 h-5 object-contain transition-all duration-200 group-hover:scale-110"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) {
                  e.currentTarget.nextElementSibling.classList.remove('hidden');
                }
              }}
            />
          ) : null}

          <FiFileText
            className={`
              shrink-0
              text-xl
              transition-all
              duration-200
              ${item.iconUrl ? 'hidden' : ''}
              ${isActive ? '!text-white' : 'text-slate-500'}
              group-hover:scale-110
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
      type="button"
      onClick={() => handleLogout(user?.UserId)}
      title="Click to Logout"
      className={`
        cursor-pointer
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
          group-hover:ring-2 group-hover:ring-rose-500 transition-all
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
        <p className="text-[10px] text-gray-800 font-bold flex-nowrap capitalize group-hover:text-rose-700 transition-colors">
          {user?.EmployeeName || 'User'}
        </p>
        <p className="text-[10px] text-gray-400">{user?.DepartmentName}</p>
      </div>

      {/* Logout Icon */}
      {!isCollapsed && (
        <FiLogOut className="text-gray-400 text-lg opacity-60 group-hover:opacity-100 group-hover:text-rose-600 transition-all" />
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
          <p className="text-[10px] font-semibold text-rose-300">Click to Logout</p>
          <p className="text-[9px] text-gray-300">{user?.EmployeeName || 'User'}</p>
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
            <img src={logo} alt="logo" className="w-[70px] h-[70px]  object-contain" />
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
          {isLoading ? (
            <div className="space-y-4 px-2 py-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="h-8 w-8 rounded-xl bg-slate-100 shrink-0" />
                  {!isCollapsed && <div className="h-4 w-28 rounded bg-slate-100" />}
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 && searchTerm && !isCollapsed ? (
            renderNoResults()
          ) : filteredItems.length === 0 && !isCollapsed ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <FiShield className="text-3xl text-gray-300 mb-2" />
              <p className="text-xs font-medium text-gray-500">No menus assigned</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Contact administrator for access</p>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedSections.map((section) => (
                <div key={section.title}>
                  {!isCollapsed && (
                    <p className="mb-2 px-4 text-[12px] font-bold tracking-[1.5px] text-[#334155]">
                      {section.title}
                    </p>
                  )}
                  <ul className="space-y-1.5">{section.items.map(renderMenuItem)}</ul>
                </div>
              ))}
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
