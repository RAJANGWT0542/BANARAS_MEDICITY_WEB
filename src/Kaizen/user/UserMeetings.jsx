import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMeetingsApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import Modal from '../../components/Modal';
import CreateNewMeeting from './CreateNewMeeting';
import ViewMeetings from './ViewMeetings';

/* ---------- brand palette (based on #042E41) ---------- */
const BRAND = {
  base: '#042E41',
  mid: '#0A4A68',
  soft: '#1A6584',
  accent: '#E8A33D',
  tint: '#EAF2F6',
  tint2: '#F5FAFC',
};

/* ---------- icons ---------- */
const ClockIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
const PinIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <path d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);
const UsersIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <path d="M16 19v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V19" />
    <circle cx="9" cy="7" r="3.2" />
    <path d="M22 19v-1.5a4 4 0 0 0-3-3.87" />
    <path d="M16.5 4.2a3.2 3.2 0 0 1 0 5.6" />
  </svg>
);
const SearchIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </svg>
);
const CalendarIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);
const TableIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 10h18M3 15h18M9 4v16M15 4v16" />
  </svg>
);
const GridIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
const EyeIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EditIcon = (p) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
  </svg>
);

/* ---------- helpers ---------- */
const AVATAR_COLORS = ['#042E41', '#0A4A68', '#1A6584', '#2D7A9A', '#4A96B5', '#E8A33D'];

const colorFor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || '?';

const toDate = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const getDateParts = (v) => {
  const d = toDate(v);
  if (!d) return { day: '--', month: '---', weekday: '', full: 'Date not set' };
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleDateString('en-US', { month: 'short' }),
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
    full: d.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
};

const timeToMinutes = (t) => {
  if (!t || typeof t !== 'string') return null;
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
};

const formatTime = (t) => {
  const mins = timeToMinutes(t);
  if (mins === null) return '';
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
};

const getDurationLabel = (m) => {
  let mins = Number(m?.duration) || 0;
  if (!mins) {
    const s = timeToMinutes(m?.startTime);
    const e = timeToMinutes(m?.endTime);
    if (s !== null && e !== null && e > s) mins = e - s;
  }
  if (mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const mn = mins % 60;
  return [h ? `${h}h` : '', mn ? `${mn}m` : ''].filter(Boolean).join(' ');
};

const isLink = (v = '') => /^https?:\/\//i.test(v.trim());

const statusBadge = (status = '') => {
  const s = status.toLowerCase();
  const map = {
    scheduled: { bg: '#E6F4EE', color: '#1B7A4D', dot: '#1B7A4D' },
    completed: { bg: '#E5F0F6', color: BRAND.mid, dot: BRAND.mid },
    ongoing: { bg: '#FDF3E2', color: '#A0621C', dot: BRAND.accent },
    pending: { bg: '#FBF3E0', color: '#8A6B1C', dot: '#C9A227' },
    cancelled: { bg: '#FBE9EC', color: '#B33A4B', dot: '#B33A4B' },
    rescheduled: { bg: '#EFEAF9', color: '#5B4AA6', dot: '#5B4AA6' },
  };
  return map[s] || { bg: BRAND.tint, color: BRAND.base, dot: BRAND.soft };
};

const priorityBadge = (p = '') => {
  const s = p.toLowerCase();
  if (['high', 'urgent', 'critical'].includes(s))
    return { bg: '#FBE9EC', color: '#B33A4B', dot: '#B33A4B' };
  if (s === 'low') return { bg: '#F1F5F8', color: '#5C7280', dot: '#8FA3AE' };
  return { bg: BRAND.tint, color: BRAND.mid, dot: BRAND.soft };
};

/* ---------- motion ---------- */
const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.03, type: 'spring', stiffness: 300, damping: 24 },
  }),
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.05, type: 'spring', stiffness: 260, damping: 22 },
  }),
  exit: { opacity: 0, y: -10, scale: 0.97, transition: { duration: 0.2 } },
};

/* ---------- small building blocks ---------- */
const StatusPill = ({ status }) => {
  const s = statusBadge(status);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={{ background: s.bg, color: s.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.dot }} />
      {status || 'Unknown'}
    </span>
  );
};

const PriorityPill = ({ priority }) => {
  const p = priorityBadge(priority);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={{ background: p.bg, color: p.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.dot }} />
      {priority}
    </span>
  );
};

const AvatarStack = ({ attendees = [], max = 4, size = 28 }) => {
  if (!attendees.length) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
        <UsersIcon className="h-4 w-4" /> —
      </span>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {attendees.slice(0, max).map((person, i) => (
          <span
            key={`${person}-${i}`}
            title={person}
            className="flex items-center justify-center rounded-full font-bold text-white ring-2 ring-white"
            style={{
              background: colorFor(person),
              width: size,
              height: size,
              fontSize: size * 0.36,
            }}
          >
            {initialsOf(person)}
          </span>
        ))}
        {attendees.length > max && (
          <span
            className="flex items-center justify-center rounded-full bg-slate-200 font-bold text-slate-600 ring-2 ring-white"
            style={{ width: size, height: size, fontSize: size * 0.36 }}
          >
            +{attendees.length - max}
          </span>
        )}
      </div>
      <span className="text-xs text-slate-500">{attendees.length}</span>
    </div>
  );
};

/* ---------- Action buttons (View / Edit) ---------- */
const RowActions = ({ onView, onEdit }) => (
  <div className="flex items-center gap-1.5">
    <button
      type="button"
      onClick={onView}
      title="View meeting"
      aria-label="View meeting"
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#0A4A68] hover:text-[#0A4A68] hover:shadow-sm active:scale-95"
    >
      <EyeIcon className="h-4 w-4" />
    </button>
    <button
      type="button"
      onClick={onEdit}
      title="Edit meeting"
      aria-label="Edit meeting"
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#0A4A68] hover:text-[#0A4A68] hover:shadow-sm active:scale-95"
    >
      <EditIcon className="h-4 w-4" />
    </button>
  </div>
);

/* ---------- component ---------- */
function UserMeetings() {
  const { globalSearch, refreshKey } = useKAuth();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [layout, setLayout] = useState('table');

  // modal state
  const [createMettingModal, setCreateMettingModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    getMeetings();
  }, [refreshKey]);

  const getMeetings = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getMeetingsApi();
      const payload = response?.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];
      setMeetings(list);
    } catch (err) {
      console.error(err);
      setError('Could not load your meetings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = useMemo(() => {
    const set = new Set(meetings.map((m) => m?.status).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [meetings]);

  const visibleMeetings = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase();
    return meetings
      .filter((m) => (statusFilter === 'All' ? true : m?.status === statusFilter))
      .filter((m) => {
        if (!q) return true;
        return [
          m?.title,
          m?.agenda,
          m?.organizerName,
          m?.createdBy,
          m?.location,
          m?.type,
          m?.attendees,
        ]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(q));
      })
      .sort((a, b) => {
        const da = toDate(a?.date)?.getTime() ?? 0;
        const db = toDate(b?.date)?.getTime() ?? 0;
        if (da !== db) return da - db;
        return (timeToMinutes(a?.startTime) ?? 0) - (timeToMinutes(b?.startTime) ?? 0);
      });
  }, [meetings, globalSearch, statusFilter]);

  /* ---------- modal handlers ---------- */
  const openCreateModal = () => {
    setSelectedMeeting(null);
    setIsEditMode(false);
    setCreateMettingModal(true);
  };

  const openEditModal = (meeting) => {
    setSelectedMeeting(meeting);
    setIsEditMode(true);
    setCreateMettingModal(true);
  };

  const openViewModal = (meeting) => {
    setSelectedMeeting(meeting);
    setViewModal(true);
  };

  const closeCreateModal = () => {
    setCreateMettingModal(false);
    setSelectedMeeting(null);
    setIsEditMode(false);
  };

  const closeViewModal = () => {
    setViewModal(false);
    setSelectedMeeting(null);
  };

  /* ---------- TABLE ROW ---------- */
  const renderRow = (meeting, index) => {
    const dateParts = getDateParts(meeting?.date);
    const start = formatTime(meeting?.startTime);
    const end = formatTime(meeting?.endTime);
    const duration = getDurationLabel(meeting);
    const attendees = String(meeting?.attendees || '')
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    const timeLabel = start && end ? `${start} – ${end}` : start || end || '—';

    return (
      <motion.tr
        key={meeting?.id}
        custom={index}
        variants={rowVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        layout
        className="group border-b border-slate-100 transition-colors hover:bg-[#F5FAFC] last:border-b-0"
      >
        {/* Date */}
        <td className="px-4 py-3 align-top">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg text-white"
              style={{ background: `linear-gradient(135deg, ${BRAND.base}, ${BRAND.mid})` }}
            >
              <span className="text-[9px] font-semibold uppercase leading-none opacity-80">
                {dateParts.weekday || '—'}
              </span>
              <span className="text-base font-bold leading-none">{dateParts.day}</span>
              <span className="text-[9px] font-medium uppercase leading-none opacity-80">
                {dateParts.month}
              </span>
            </div>
            <div className="hidden min-w-0 text-xs text-slate-500 sm:block">
              <div className="font-medium text-slate-700">
                {dateParts.month} {dateParts.day}
              </div>
              <div>{dateParts.weekday}</div>
            </div>
          </div>
        </td>

        {/* Title + agenda */}
        <td className="px-4 py-3 align-top">
          <div className="min-w-[180px] max-w-[280px]">
            <div className="truncate font-semibold text-slate-900" title={meeting?.title}>
              {meeting?.title || 'Untitled meeting'}
            </div>
            {meeting?.agenda && (
              <div className="mt-0.5 line-clamp-1 text-xs text-slate-500" title={meeting.agenda}>
                {meeting.agenda}
              </div>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {meeting?.type && (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{ background: BRAND.tint, color: BRAND.mid }}
                >
                  {meeting.type}
                </span>
              )}
              {meeting?.occuring && (
                <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-medium text-violet-700">
                  {meeting.occuring}
                </span>
              )}
            </div>
          </div>
        </td>

        {/* Time */}
        <td className="px-4 py-3 align-top">
          <div className="flex items-start gap-1.5 whitespace-nowrap text-xs text-slate-600">
            <ClockIcon className="mt-0.5 h-3.5 w-3.5" style={{ color: BRAND.soft }} />
            <div>
              <div className="font-medium text-slate-700">{timeLabel}</div>
              {duration && <div className="text-slate-400">{duration}</div>}
            </div>
          </div>
        </td>

        {/* Location */}
        <td className="px-4 py-3 align-top">
          {meeting?.location ? (
            <div className="flex items-start gap-1.5 text-xs" style={{ maxWidth: 200 }}>
              <PinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: BRAND.soft }} />
              {isLink(meeting.location) ? (
                <a
                  href={meeting.location}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate underline-offset-2 hover:underline"
                  style={{ color: BRAND.mid }}
                  title={meeting.location}
                >
                  {meeting.location.replace(/^https?:\/\//, '')}
                </a>
              ) : (
                <span className="truncate text-slate-600" title={meeting.location}>
                  {meeting.location}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </td>

        {/* Attendees */}
        <td className="px-4 py-3 align-top">
          <AvatarStack attendees={attendees} />
        </td>

        {/* Priority */}
        <td className="px-4 py-3 align-top">
          {meeting?.priority ? (
            <PriorityPill priority={meeting.priority} />
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </td>

        {/* Status */}
        <td className="px-4 py-3 align-top">
          <StatusPill status={meeting?.status} />
        </td>

        {/* Organizer */}
        <td className="px-4 py-3 align-top">
          {meeting?.organizerName ? (
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ background: colorFor(meeting.organizerName) }}
              >
                {initialsOf(meeting.organizerName)}
              </span>
              <span className="max-w-[100px] truncate text-xs font-medium text-slate-700">
                {meeting.organizerName}
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </td>

        {/* Actions */}
        <td className="px-4 py-3 align-top">
          <RowActions onView={() => openViewModal(meeting)} onEdit={() => openEditModal(meeting)} />
        </td>
      </motion.tr>
    );
  };

  /* ---------- GRID CARD ---------- */
  const renderCard = (meeting, index) => {
    const dateParts = getDateParts(meeting?.date);
    const start = formatTime(meeting?.startTime);
    const end = formatTime(meeting?.endTime);
    const duration = getDurationLabel(meeting);
    const attendees = String(meeting?.attendees || '')
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    const timeLabel = start && end ? `${start} – ${end}` : start || end || 'Time not set';

    return (
      <motion.article
        key={meeting?.id}
        custom={index}
        variants={cardVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        layout
        whileHover={{ y: -4 }}
        className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg"
        style={{ boxShadow: '0 1px 2px rgba(4,46,65,0.04)' }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{
            background: `linear-gradient(90deg, ${BRAND.base}, ${BRAND.soft}, ${BRAND.accent})`,
          }}
        />

        <header className="flex items-start gap-3">
          <div
            className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl text-white shadow-sm"
            style={{ background: `linear-gradient(135deg, ${BRAND.base}, ${BRAND.mid})` }}
          >
            <span className="text-[10px] font-semibold uppercase leading-none opacity-80">
              {dateParts.weekday || '—'}
            </span>
            <span className="text-lg font-bold leading-none">{dateParts.day}</span>
            <span className="text-[10px] font-medium uppercase leading-none opacity-80">
              {dateParts.month}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-slate-900" title={meeting?.title}>
              {meeting?.title || 'Untitled meeting'}
            </h3>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {meeting?.priority && <PriorityPill priority={meeting.priority} />}
              {meeting?.type && (
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ background: BRAND.tint, color: BRAND.mid }}
                >
                  {meeting.type}
                </span>
              )}
            </div>
          </div>
          <StatusPill status={meeting?.status} />
        </header>

        {meeting?.agenda && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-600">{meeting.agenda}</p>
        )}

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 shrink-0" style={{ color: BRAND.soft }} />
            <span className="truncate">
              {timeLabel}
              {duration && <em className="ml-1.5 not-italic text-slate-400">· {duration}</em>}
            </span>
          </div>
          {meeting?.location && (
            <div className="flex items-center gap-2">
              <PinIcon className="h-4 w-4 shrink-0" style={{ color: BRAND.soft }} />
              {isLink(meeting.location) ? (
                <a
                  href={meeting.location}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate underline-offset-2 hover:underline"
                  style={{ color: BRAND.mid }}
                >
                  {meeting.location.replace(/^https?:\/\//, '')}
                </a>
              ) : (
                <span className="truncate">{meeting.location}</span>
              )}
            </div>
          )}
        </div>

        <footer className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <AvatarStack attendees={attendees} />
          <RowActions onView={() => openViewModal(meeting)} onEdit={() => openEditModal(meeting)} />
        </footer>
      </motion.article>
    );
  };

  return (
    <div className="min-h-screen scrollbar-hide">
      <div className="mx-auto">
        {/* header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-2 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md"
              style={{
                background: `linear-gradient(135deg, ${BRAND.base}, ${BRAND.mid})`,
                boxShadow: `0 6px 18px ${BRAND.base}33`,
              }}
            >
              <CalendarIcon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-md font-semibold" style={{ color: BRAND.base }}>
                My Meetings
              </h1>
              <p className="text-xs text-slate-500">
                {loading
                  ? 'Loading your schedule…'
                  : `${visibleMeetings.length} of ${meetings.length} meeting${meetings.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              onClick={openCreateModal}
              className="bg-white addButton px-4 py-2 cursor-pointer"
            >
              Create New Meeting
            </button>
            {/* layout toggle */}
            <div className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              {[
                { key: 'table', label: 'Table', Icon: TableIcon },
                { key: 'grid', label: 'Grid', Icon: GridIcon },
              ].map(({ key, label, Icon }) => {
                const active = layout === key;
                return (
                  <button
                    key={key}
                    onClick={() => setLayout(key)}
                    aria-label={`${label} view`}
                    aria-pressed={active}
                    className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition"
                    style={{ color: active ? '#fff' : BRAND.mid }}
                  >
                    {active && (
                      <motion.span
                        layoutId="layout-bg"
                        className="absolute inset-0 -z-10 rounded-lg"
                        style={{
                          background: `linear-gradient(135deg, ${BRAND.base}, ${BRAND.mid})`,
                        }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* filters */}
        {!loading && !error && statusOptions.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-5 flex flex-wrap gap-2"
          >
            {statusOptions.map((status) => {
              const count =
                status === 'All'
                  ? meetings.length
                  : meetings.filter((m) => m?.status === status).length;
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className="relative inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer"
                  style={{
                    color: active ? '#ffffff' : BRAND.mid,
                    background: active ? '#042E41' : '#fff',
                    boxShadow: active ? 'none' : 'inset 0 0 0 1px #e2e8f0',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="chip-bg"
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{
                        background: '#042E41',
                        boxShadow: `0 4px 12px #042E4133`,
                      }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  {status}
                  <span
                    className="rounded-full px-1.5 text-[10px] font-semibold"
                    style={{
                      background: active ? 'rgba(255,255,255,0.2)' : BRAND.tint,
                      color: active ? '#fff' : BRAND.mid,
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}

        {/* body */}
        {error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-10 text-center"
          >
            <p className="text-sm font-medium text-rose-700">{error}</p>
            <button
              onClick={getMeetings}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
              style={{ background: BRAND.base }}
            >
              Retry
            </button>
          </motion.div>
        ) : loading ? (
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-11 w-11 animate-pulse rounded-lg bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-1/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="hidden h-6 w-24 animate-pulse rounded-full bg-slate-100 sm:block" />
                <div className="hidden h-6 w-20 animate-pulse rounded-full bg-slate-100 md:block" />
              </div>
            ))}
          </div>
        ) : visibleMeetings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-white p-12 text-center"
            style={{ borderColor: '#cbd9e0' }}
          >
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: BRAND.tint, color: BRAND.mid }}
            >
              <CalendarIcon className="h-6 w-6" />
            </span>
            <h2 className="text-base font-semibold" style={{ color: BRAND.base }}>
              No meetings found
            </h2>
            <p className="max-w-sm text-sm text-slate-500">
              {meetings.length === 0
                ? 'Once meetings are scheduled they will show up here.'
                : 'Try a different search term or clear the status filter.'}
            </p>
            {statusFilter !== 'All' && (
              <button
                onClick={() => {
                  setStatusFilter('All');
                }}
                className="mt-1 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
                style={{ background: BRAND.base }}
              >
                Clear filters
              </button>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {layout === 'table' ? (
              <motion.div
                key="table"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
                    <thead>
                      <tr
                        className="text-[11px] uppercase tracking-wider"
                        style={{ background: BRAND.base, color: '#fff' }}
                      >
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Meeting</th>
                        <th className="px-4 py-3 font-semibold">Time</th>
                        <th className="px-4 py-3 font-semibold">Location</th>
                        <th className="px-4 py-3 font-semibold">Attendees</th>
                        <th className="px-4 py-3 font-semibold">Priority</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold">Organizer</th>
                        <th className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence>
                        {visibleMeetings.map((m, i) => renderRow(m, i))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {visibleMeetings.map((m, i) => renderCard(m, i))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Create / Edit modal */}
      <Modal
        isOpen={createMettingModal}
        onClose={closeCreateModal}
        title={isEditMode ? 'Edit Meeting' : 'Create New Meeting'}
        subtitle={isEditMode ? 'Update meeting details' : 'Organise meeting'}
      >
        <CreateNewMeeting onClose={closeCreateModal} editMeeting={selectedMeeting} />
      </Modal>

      {/* View modal */}
      <Modal
        isOpen={viewModal}
        onClose={closeViewModal}
        title="Meeting Details"
        subtitle="View full meeting information"
      >
        {selectedMeeting && (
          <ViewMeetings
            meeting={selectedMeeting}
            onClose={closeViewModal}
            onEdit={() => {
              closeViewModal();
              openEditModal(selectedMeeting);
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export default UserMeetings;
