import React from 'react';
import {
  FaBriefcaseMedical,
  FaArrowTrendUp,
  FaUserPlus,
  FaFolderOpen,
  FaHandshake,
  FaBuilding,
  FaCalendarDays,
  FaChevronDown,
} from 'react-icons/fa6';

function AdminDashBoardHeader() {
  return (
    <div className="w-full">
      {/* MAIN HEADER CARD */}
      <div className="w-full rounded-2xl bg-gradient-to-r from-[#5B6FE0] via-[#5F72E3] to-[#6A7DE8] px-8 py-7 shadow-lg">
        {/* TOP ROW: Title + Buttons */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* LEFT: Title */}
          <div className="shrink-0">
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-white/80">
              Welcome back! Here's what's happening today.
            </p>
          </div>

          {/* RIGHT: Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Create Case */}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
            >
              <FaBriefcaseMedical className="h-4 w-4" />
              Create Case
            </button>

            {/* Add Expansion */}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
            >
              <FaArrowTrendUp className="h-4 w-4" />
              Add Expansion
            </button>

            {/* Add User */}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
            >
              <FaUserPlus className="h-4 w-4" />
              Add User
            </button>

            {/* Add Project */}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
            >
              <FaFolderOpen className="h-4 w-4" />
              Add Project
            </button>

            {/* Add Deal */}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
            >
              <FaHandshake className="h-4 w-4" />
              Add Deal
            </button>

            {/* Add Client (slightly more opaque — last button) */}
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-white/25 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/35 active:scale-[0.98]"
            >
              <FaBuilding className="h-4 w-4" />
              Add Client
            </button>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="my-6 h-px w-full bg-white/20" />

        {/* BOTTOM ROW: Date Selector */}
        <div className="flex items-center">
          <button
            type="button"
            className="inline-flex items-center gap-4 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-left backdrop-blur-sm transition hover:bg-white/15"
          >
            {/* Calendar icon */}
            <FaCalendarDays className="h-6 w-6 text-white" />

            {/* Chevron */}
            <FaChevronDown className="h-3 w-3 text-white/80" />

            {/* Date Text */}
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                Today
              </span>
              <span className="text-base font-bold text-white">
                13 Sept 2026
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminDashBoardHeader;