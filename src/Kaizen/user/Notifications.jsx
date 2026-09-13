import React, { useEffect, useMemo, useState } from 'react';
import {
  FaBell,
  FaCheckCircle,
  FaCircle,
  FaClipboardList,
  FaInfoCircle,
  FaFilter,
  FaInbox,
  FaTimes,
  FaUser,
  FaBuilding,
  FaHashtag,
  FaTag,
  FaClock,
  FaEye,
} from 'react-icons/fa';
import Modal from '../../components/Modal';
import { getNotifications, readNotificationsApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';

/* ---------------- TABS ---------------- */
const TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
];

/* ---------------- DETAILS CONTENT ---------------- */
function NotificationDetails({ notification, onClose, onViewDetails }) {
  if (!notification) return null;

  const n = notification;

  const formatDateTime = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const rows = [
    { icon: <FaHashtag className="h-3.5 w-3.5" />, label: 'Notification ID', value: n.id },
    { icon: <FaTag className="h-3.5 w-3.5" />, label: 'Action Type', value: n.actionType },
    { icon: <FaUser className="h-3.5 w-3.5" />, label: 'Triggered By', value: n.byActionTrigger },
    { icon: <FaUser className="h-3.5 w-3.5" />, label: 'Receiver', value: n.receiverUser },
    { icon: <FaBuilding className="h-3.5 w-3.5" />, label: 'Client', value: n.clientName },
    { icon: <FaClipboardList className="h-3.5 w-3.5" />, label: 'Record Type', value: n.recordType },
    { icon: <FaHashtag className="h-3.5 w-3.5" />, label: 'Record ID', value: n.recordId },
    { icon: <FaBell className="h-3.5 w-3.5" />, label: 'Type', value: n.type },
    { icon: <FaClock className="h-3.5 w-3.5" />, label: 'Created At', value: formatDateTime(n.createdAt) },
  ];

  return (
    <div className="space-y-5">
      {/* Message */}
      <div className="rounded-xl border border-[#042E41]/20 bg-[#042E41]/5 px-4 py-3">
        <p className="text-sm text-[#042E41] leading-relaxed">
          {n.message || 'No message provided.'}
        </p>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-3">
            <div className="shrink-0 mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#042E41]/10 text-[#042E41]">
              {r.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                {r.label}
              </p>
              <p className="text-sm text-gray-800 break-words">
                {r.value || '—'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <FaTimes className="h-3.5 w-3.5" />
          Close
        </button>

        <button
          type="button"
          onClick={() => onViewDetails(n.id, n.recordId)}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-[#042E41] to-[#679FB9] px-4 py-2 text-sm font-medium text-white hover:opacity-95"
        >
          <FaEye className="h-3.5 w-3.5" />
          View Full Details
        </button>
      </div>
    </div>
  );
}

/* ---------------- MAIN COMPONENT ---------------- */
function Notifications({ onViewDetails }) {
  const { refreshApp } = useKAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [selected, setSelected] = useState(null);
  const [readIds, setReadIds] = useState([]); // locally mark as read
  const [allLength, setAllLength] = useState(0);
  const [data, setData] = useState([]);

  useEffect(() => {
    getNotification();
  }, []);

  const getNotification = async () => {
    try {
      const response = await getNotifications(0);
      console.log('notificationv 1;', response);
      console.log('length notificationv 1;', response.data.length);
      setData(response?.data);
      setAllLength(response?.data?.length);
    } catch (error) {
      console.log('error', error);
    }
  };

  // Normalize once
  const notifications = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.map((n) => ({
      ...n,
      isUnread: Number(n.isRead) === 0 && !readIds.includes(n.id),
      isRead: Number(n.isRead) === 1 || readIds.includes(n.id),
    }));
  }, [data, readIds]);

  // Tab counts
  const unreadCount = useMemo(
    () => notifications.filter((n) => n.isUnread).length,
    [notifications]
  );
  const allCount = notifications.length;

  // Filtered list
  const visibleList = useMemo(() => {
    if (activeTab === 'unread') {
      return notifications.filter((n) => n.isUnread);
    }
    return notifications;
  }, [notifications, activeTab]);

  // ---------------- HELPERS ----------------
  const formatDateTime = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const timeAgo = (value) => {
    if (!value) return '';
    const d = new Date(value);
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return formatDateTime(value);
  };

  const typeStyle = (type) => {
    const key = (type || '').toLowerCase();
    if (key === 'success')
      return 'bg-green-50 text-green-600 ring-green-600/20';
    if (key === 'warning')
      return 'bg-yellow-50 text-yellow-600 ring-yellow-600/20';
    if (key === 'error') return 'bg-red-50 text-red-600 ring-red-600/20';
    return 'bg-[#042E41]/5 text-[#042E41] ring-[#042E41]/20';
  };

  const handleRowClick = async (n) => {
    if (n.isUnread) {
      try {
        await readNotificationsApi(n.id);
        refreshApp();
        setReadIds((prev) => (prev.includes(n.id) ? prev : [...prev, n.id]));
      } catch (error) {
        console.log('readNotificationsApi error:', error);
      }
    }
    setSelected(n);
  };

  const handleViewDetails = async (id, caseId) => {
    try {
      if (!readIds.includes(id)) {
        await readNotificationsApi(id);
        refreshApp();
        setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      }
    } catch (error) {
      console.log('readNotificationsApi error:', error);
    }

    if (typeof onViewDetails === 'function') {
      onViewDetails(caseId || id);
    }

    setSelected(null);
  };

  return (
    <div className="w-full space-y-4">
      {/* HEADER */}
      <div>
        <h2 className="text-lg font-semibold text-[#042E41]">
          Notifications
        </h2>
        <p className="text-sm text-gray-500">
          Stay updated with your latest activities and alerts.
        </p>
      </div>

      {/* TABS */}
      <div className="flex items-center gap-3">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const count = tab.key === 'unread' ? unreadCount : allCount;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition border ${
                isActive
                  ? 'bg-[#042E41] text-white border-[#042E41] shadow-sm'
                  : 'bg-white text-[#042E41] border-gray-200 hover:bg-[#042E41]/5'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-sm font-semibold ${
                  isActive ? 'text-white' : 'text-[#042E41]/70'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* LIST */}
      <div className="space-y-3">
        {visibleList.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm px-6 py-16 text-center">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#042E41]/10">
                <FaInbox className="h-6 w-6 text-[#042E41]" />
              </div>
              <p className="text-sm font-medium text-gray-700">
                {activeTab === 'unread'
                  ? 'No unread notifications'
                  : 'No notifications yet'}
              </p>
              <p className="text-xs text-gray-500">
                {activeTab === 'unread'
                  ? "You're all caught up!"
                  : 'New notifications will appear here.'}
              </p>
            </div>
          </div>
        ) : (
          visibleList.map((n) => (
            <div
              key={n.id}
              onClick={() => {
                if (!n.isRead) handleRowClick(n);
              }}
              className={`group flex items-start gap-4 px-5 py-4 rounded-2xl transition bg-white shadow-sm border ${
                n.isRead
                  ? 'cursor-default border-l-4 border-l-green-500 border-y-gray-200 border-r-gray-200'
                  : 'cursor-pointer border-l-4 border-l-[#042E41] border-y-gray-200 border-r-gray-200 hover:bg-[#042E41]/5 hover:shadow-md'
              }`}
            >
              {/* Icon */}
              <div
                className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-inset ${
                  n.isRead
                    ? 'bg-green-50 text-green-600 ring-green-600/20'
                    : typeStyle(n.type)
                }`}
              >
                <FaClipboardList className="h-4 w-4" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#042E41] truncate">
                      {!n.isRead && (
                        <FaCircle className="h-2 w-2 text-[#679FB9] shrink-0" />
                      )}
                      <span className="truncate">{n.title || '—'}</span>
                    </p>
                    <p className="mt-0.5 text-sm text-gray-600 line-clamp-2">
                      {n.message || '—'}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-gray-400">
                    {timeAgo(n.createdAt)}
                  </span>
                </div>

                {/* Meta */}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                  {n.byActionTrigger && (
                    <span className="inline-flex items-center gap-1">
                      <FaInfoCircle className="h-3 w-3 text-[#042E41]/50" />
                      {n.byActionTrigger}
                    </span>
                  )}
                  {n.clientName && (
                    <span className="inline-flex items-center gap-1">
                      <FaFilter className="h-3 w-3 text-[#042E41]/50" />
                      {n.clientName}
                    </span>
                  )}
                  {n.recordType && (
                    <span className="inline-flex items-center gap-1">
                      <FaBell className="h-3 w-3 text-[#042E41]/50" />
                      {n.recordType}
                      {n.recordId ? ` #${n.recordId}` : ''}
                    </span>
                  )}
                  {n.isRead && (
                    <span className="inline-flex items-center gap-1 text-green-600">
                      <FaCheckCircle className="h-3 w-3" />
                      Read
                    </span>
                  )}
                </div>
              </div>

              {/* Action icon — only for unread */}
              {!n.isRead && (
                <div className="shrink-0 self-center transition text-[#042E41]/40 group-hover:text-[#042E41]">
                  <FaEye className="h-4 w-4" />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* DETAILS MODAL */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Notification Details'}
      >
        <NotificationDetails
          notification={selected}
          onClose={() => setSelected(null)}
          onViewDetails={handleViewDetails}
        />
      </Modal>
    </div>
  );
}

export default Notifications;