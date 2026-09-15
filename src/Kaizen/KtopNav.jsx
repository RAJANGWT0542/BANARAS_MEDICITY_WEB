import React, { useEffect, useState } from 'react';
import {
  Menu,
  Mail,
  Search,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { useKAuth } from '../../hook/KAuthContext';
import { getNotifications } from '../../Api/kaizen';
import Modal from '../components/Modal';
import Notifications from './user/Notifications';

function KtopNav() {
  const {
    Kuser,
    logout,
    loginUserData,
    setGlobalSearch,
    globalSearch,
    refreshKey,
    isAdmin,
    setAdminAllow,
    adminAllow,
    searchFields,
  } = useKAuth();

  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationModal, setNotificationModal] = useState(false);
  const [notificationData, setNotificationData] = useState([]);

  // Search typing animation
  const [searchIndex, setSearchIndex] = useState(0);
  const [typedPlaceholder, setTypedPlaceholder] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Notifications
  useEffect(() => {
    getNoficationsApi();
  }, [refreshKey]);

  // Typing animation for search placeholder
  useEffect(() => {
    if (!searchFields?.length) {
      setTypedPlaceholder('');
      return;
    }

    // If only 1 or 2 fields, don't animate
    if (searchFields.length <= 2) {
      setTypedPlaceholder(
        `Search by ${searchFields.join(', ')}`
      );
      setSearchIndex(0);
      setIsDeleting(false);
      return;
    }

    const currentField = searchFields[searchIndex];

    if (!currentField) return;

    const text = `Search by ${currentField}`;

    let timeout;

    // Typing
    if (!isDeleting) {
      if (typedPlaceholder.length < text.length) {
        timeout = setTimeout(() => {
          setTypedPlaceholder(
            text.substring(0, typedPlaceholder.length + 1)
          );
        }, 80);
      } else {
        // Wait after completing the word
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, 1500);
      }
    }

    // Deleting
    else {
      if (typedPlaceholder.length > 0) {
        timeout = setTimeout(() => {
          setTypedPlaceholder(
            text.substring(0, typedPlaceholder.length - 1)
          );
        }, 40);
      } else {
        setIsDeleting(false);
        setSearchIndex(
          (prev) => (prev + 1) % searchFields.length
        );
      }
    }

    return () => clearTimeout(timeout);
  }, [
    typedPlaceholder,
    isDeleting,
    searchIndex,
    searchFields,
  ]);

  const getNoficationsApi = async () => {
    const isUnredOnly = 1;

    try {
      const response = await getNotifications(isUnredOnly);

      const unreadList = (response?.data || []).filter((n) => {
        if (typeof n.isRead === 'boolean') {
          return !n.isRead;
        }

        if (typeof n.isRead === 'number') {
          return n.isRead === 0;
        }

        if (typeof n.isReaded === 'boolean') {
          return !n.isReaded;
        }

        if (typeof n.isReaded === 'number') {
          return n.isReaded === 0;
        }

        return true;
      });

      setNotificationData(response?.data || []);
      setNotificationCount(unreadList.length);

      console.log('notification response', response);
    } catch (error) {
      console.log(error);
      setNotificationCount(0);
    }
  };

  const userEmail = Kuser?.email || Kuser?.Email || '';

  return (
    <header className="sticky top-0 z-50 h-16 bg-white border-b border-gray-200 shadow-sm">

      <div className="h-full px-4 md:px-6 flex items-center justify-between">

        {/* ================= LEFT SECTION ================= */}
        <div className="flex items-center gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3">

            <div className="w-9 h-9 rounded-lg bgColor flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-md">
                G
              </span>
            </div>

            <div className="hidden sm:block">

              <h1 className="text-lg font-bold textColor">
                Gravity Web Technologies
              </h1>

              <p className="text-[10px] text-gray-400 -mt-1">
                Management System
              </p>

            </div>
          </div>
        </div>

        {/* ================= SEARCH ================= */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">

          <div className="w-full relative">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10"
            />

            <input
              value={globalSearch}
              onChange={(e) =>
                setGlobalSearch(e.target.value)
              }
              type="text"
              className="w-full h-10 pl-10 pr-4 inputBox transition"
            />

            {/* Animated placeholder */}
            {!globalSearch && (
              <div className="absolute left-10 top-1/2 -translate-y-1/2 pointer-events-none text-sm text-gray-400">

                {typedPlaceholder}

                {/* Cursor */}
                {searchFields?.length > 2 && (
                  <span className="ml-0.5 animate-pulse">
                    |
                  </span>
                )}

              </div>
            )}

          </div>
        </div>

        {/* ================= RIGHT SECTION ================= */}
        <div className="flex items-center gap-2">

          {/* Admin Add Button */}
          {isAdmin && (
            <button
              onClick={() =>
                setAdminAllow((prev) => !prev)
              }
              className="relative p-2 pointer border rounded-full border-gray-200 text-gray-600 hover:bg-[#042E41]/20 hover:text-[#042E41] transition"
              title="Add New"
            >
              <Plus size={21} />
            </button>
          )}

          {/* Mail */}
          <button
            className="relative p-2.5 rounded-lg text-gray-600 hover:bg-[#042E41]/20 hover:text-[#042E41] transition"
            title="Messages"
          >
            <Mail size={21} />

            <span className="badge">
              5
            </span>
          </button>

          {/* Notifications */}
          <button
            onClick={() =>
              setNotificationModal(true)
            }
            className="relative p-2.5 pointer rounded-lg text-gray-600 hover:bg-[#042E41]/20 hover:textColor transition"
            title="Notifications"
          >
            <Bell size={21} />

            {notificationCount > 0 && (
              <span className="badge">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Divider */}
          <div className="hidden sm:block h-8 w-px bg-gray-200 mx-2" />

          {/* ================= USER ================= */}
          <div className="relative group pointer">

            <button className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition pointer">

              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                <User
                  size={19}
                  className="text-blue-600"
                />
              </div>

              <ChevronDown
                size={16}
                className="hidden sm:block text-gray-400"
              />

            </button>

            {/* Dropdown */}
            <div className="absolute right-0 top-full mt-0 w-auto px-2 bg-white border border-gray-200 rounded-xl shadow-lg py-2 hidden group-hover:block">

              {/* Profile Info */}
              <div className="px-2 py-1">

                <p className="textColor">
                  {loginUserData?.firstName}{' '}
                  {loginUserData?.lastName}
                </p>

                <span className="text-xs">
                  {userEmail}
                </span>

              </div>

              {/* Profile */}
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                <User size={18} />
                Profile
              </button>

              {/* Settings */}
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                <Settings size={18} />
                Settings
              </button>

              <div className="my-1 border-t border-gray-100" />

              {/* Logout */}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition"
              >
                <LogOut size={18} />
                Logout
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* ================= NOTIFICATION MODAL ================= */}
      <Modal
        isOpen={notificationModal}
        onClose={() =>
          setNotificationModal(false)
        }
        maxWidth="max-w-3xl"
      >
        <Notifications
          data={notificationData}
        />
      </Modal>

    </header>
  );
}

export default KtopNav;