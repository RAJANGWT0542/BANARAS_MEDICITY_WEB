import React, { useEffect, useState, useMemo } from "react";

import {
  LayoutDashboard,
  Users,
  FileText,
  UserRound,
  FolderCheck,
  FolderKanban,
  Boxes,
  Building2,
  UsersRound,
  Badge,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BriefcaseBusiness,
  FolderOpen,
  BarChart3,
  BookOpen,
  Clock,
  MessageSquare,
  DollarSign,
  UserCheck,
  Home,
  Star,
  Handshake,
  Tag,
  Files,
  Timer,
  ListChecks,
  UserCog,
  Wrench,
  HelpCircle,
  Layers,
  Search,
  X,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";

import { useKAuth } from "../../hook/KAuthContext";
import { getRoutesAndTabsApi } from "../../Api/kaizen";

// =====================================================
// ICON MAPPER: API string → valid lucide-react component
// =====================================================
const ICON_MAP = {
  home: Home,
  dashboard: LayoutDashboard,
  engineering: Wrench,
  manage_accounts: UserCog,
  diversity_3: Users,
  category: Tag,
  handshake: Handshake,
  star: Star,
  pages: Files,
  settings: Settings,
  access_time: Timer,
  social_distance: Users,
  summarize: ListChecks,
  users: Users,
  user: UserRound,
  file: FileText,
  folder: FolderOpen,
  folder_check: FolderCheck,
  folder_kanban: FolderKanban,
  boxes: Boxes,
  building: Building2,
  users_round: UsersRound,
  badge: Badge,
  briefcase: BriefcaseBusiness,
  chart: BarChart3,
  book: BookOpen,
  clock: Clock,
  message: MessageSquare,
  dollar: DollarSign,
  user_check: UserCheck,
  layers: Layers,
};

const getIconComponent = (iconName) => {
  if (!iconName) return HelpCircle;
  const key = String(iconName).toLowerCase().trim();
  return ICON_MAP[key] || HelpCircle;
};

function KsideBar() {
  const [collapsed, setCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [apiMenuItems, setApiMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [searchTerm, setSearchTerm] = useState(""); // ✅ NEW

  const { logout, isAdmin, isClient } = useKAuth();
  const location = useLocation();

  useEffect(() => {
    getPath();
  }, []);


  const getPath = async () => {
    setLoadingMenu(true);
    try {
      const response = await getRoutesAndTabsApi();
      const routes = Array.isArray(response) ? response : response?.data || [];
      const builtMenu = buildMenuFromRoutes(routes);
      setApiMenuItems(builtMenu);
    } catch (error) {
      console.log("path error:", error);
      setApiMenuItems([]);
    } finally {
      setLoadingMenu(false);
    }
  };

  const buildMenuFromRoutes = (routes) => {
    const visibleRoutes = routes.filter(
      (r) =>
        (r.IsActive === 1 || r.IsActive === true) &&
        r.IsDeleted !== 1 &&
        r.IsDeleted !== true &&
        r.IsVisible !== 0 &&
        r.IsVisible !== false
    );

    visibleRoutes.sort((a, b) => (a.Priority || 0) - (b.Priority || 0));

    const mapUrl = (url) => {
      if (!url) return "";
      return url.replace(/^\/gws/, "/kaizen");
    };

    return visibleRoutes
      .filter((r) => !String(r.Url || "").toLowerCase().includes("dashboard"))
      .map((r) => ({
        id: r.Id,
        name: r.Name,
        path: mapUrl(r.Url),
        icon: getIconComponent(r.IconName),
      }));
  };


  const finalMenuItems = useMemo(
    () => [
      {
        id: "dashboard",
        name: "Dashboard",
        icon: LayoutDashboard,
        path: '/kaizen/dashboard',
      },
      ...apiMenuItems,
    ],
    [apiMenuItems]
  );

  // =====================================================
  // ✅ FILTER BY SEARCH TERM
  // =====================================================
  const filteredMenuItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return finalMenuItems;

    return finalMenuItems.filter((item) =>
      String(item.name || "").toLowerCase().includes(q)
    );
  }, [finalMenuItems, searchTerm]);

  const hasNoResults =
    searchTerm.trim() !== "" && filteredMenuItems.length === 0;

  // =====================================================
  // COLLAPSED STATE
  // =====================================================
  const effectiveCollapsed = collapsed && !isHovered;

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative flex flex-col
        bg-white
        border-r border-gray-200
        transition-all duration-300 ease-in-out
        shrink-0
        ${effectiveCollapsed ? "w-20" : "w-64"}
      `}
    >
      {/* =================================================
          LOGO / HEADER WITH SEARCH
      ================================================= */}
      <div className="h-16 flex items-center justify-between px-3 border-b border-gray-200">
        {!effectiveCollapsed ? (
          <div className="relative w-full">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search menu..."
              className="w-full h-10 pl-9 pr-8 rounded-lg border border-gray-200 
                         bg-white text-sm text-gray-700 outline-none
                         focus:border-[#042E41] focus:ring-2 
                         focus:ring-[#042E41]/10 transition"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ) : (
          <div className="w-9 h-9 mx-auto rounded-lg bg-[#042E41] flex items-center justify-center">
            <BriefcaseBusiness className="text-white w-5 h-5" />
          </div>
        )}
      </div>

      {/* =================================================
          COLLAPSE TOGGLE
      ================================================= */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="
          absolute -right-3 top-6
          w-6 h-6
          bg-white border border-gray-300
          rounded-full flex items-center justify-center
          text-gray-600 hover:bg-gray-100
          shadow-sm z-20
          transition-transform duration-300
          hover:scale-110
        "
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* =================================================
          MENU (FLAT + SEARCH FILTERED)
      ================================================= */}
      <nav className="min-h-0 flex-1 overflow-y-auto p-3 space-y-1 scrollbar-hide">
        {!effectiveCollapsed && (
          <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {searchTerm ? "Search Results" : "Main Menu"}
          </p>
        )}

        {loadingMenu ? (
          <div className="flex justify-center items-center py-6">
            <div className="w-5 h-5 border-2 border-[#042E41] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : hasNoResults ? (
          <div className="text-center py-8 px-2">
            <Search size={28} className="text-gray-300 mx-auto mb-2" />
            <p className="text-xs text-gray-500">
              No menu found for "{searchTerm}"
            </p>
          </div>
        ) : (
          filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isItemActive =
              item.path && location.pathname === item.path;

            // Highlight matching text (optional enhancement)
            const highlightMatch = (text) => {
              const q = searchTerm.trim();
              if (!q) return text;
              const idx = text.toLowerCase().indexOf(q.toLowerCase());
              if (idx === -1) return text;
              return (
                <>
                  {text.slice(0, idx)}
                  <mark className="bg-yellow-100 text-[#042E41] rounded px-0.5">
                    {text.slice(idx, idx + q.length)}
                  </mark>
                  {text.slice(idx + q.length)}
                </>
              );
            };

            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => {
                  // Optional: clear search after navigation
                  // setSearchTerm("");
                }}
                className={`
                  group w-full flex items-center
                  ${effectiveCollapsed ? "justify-center" : "gap-3"}
                  px-3 py-3 rounded-lg
                  text-sm font-medium
                  transition-all duration-200
                  ${
                    isItemActive
                      ? "bg-[#042E41]/10 text-[#042E41]"
                      : "text-gray-600 hover:bg-[#042E41]/5 hover:text-[#042E41]"
                  }
                `}
                title={effectiveCollapsed ? item.name : ""}
              >
                <Icon
                  size={20}
                  className={`
                    shrink-0 transition-colors duration-200
                    ${
                      isItemActive
                        ? "text-[#042E41]"
                        : "text-gray-500 group-hover:text-[#042E41]"
                    }
                  `}
                />

                {!effectiveCollapsed && (
                  <span className="flex-1 text-left capitalize">
                    {highlightMatch(item.name)}
                  </span>
                )}
              </Link>
            );
          })
        )}
      </nav>

      {/* =================================================
          LOGOUT
      ================================================= */}
      <div className="shrink-0 p-3 border-t border-gray-200 bg-white">
        <button
          type="button"
          onClick={logout}
          className={`
            w-full flex items-center
            ${effectiveCollapsed ? "justify-center" : "gap-3"}
            px-3 py-3 rounded-lg
            text-sm font-medium
            text-red-500 hover:bg-red-50
            transition-all duration-200
          `}
          title={effectiveCollapsed ? "Logout" : ""}
        >
          <LogOut size={20} />
          {!effectiveCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default KsideBar;