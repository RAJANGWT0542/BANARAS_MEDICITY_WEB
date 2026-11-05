import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Building2, Store, FolderTree, Target, ShieldCheck, Clock, Megaphone,
  Smartphone, Heart, Lock, Syringe, GraduationCap, BookOpen, FileSignature,
  Workflow, PartyPopper, Check,
} from 'lucide-react';

import CompanyList from './CompanyList';
import BrachList from './BrachList';
import DepartmentList from './DepartmentList';
import DesignationList from './DesignationList';
import RoleList from './RoleList';
import ShiftList from './ShiftList';
import AnnouncementList from './AnnoumentList';
import AddUpdateAppVersion from './AddUpdateAppVersion';
import LeaveMasterList from './LeaveMasterList';
import MasterPassword from './MasterPassword';
import VaccineMaster from './VaccineMaster';
import TrainingTitleMaster from './TrainingTitleMaster';
import SignatureMaster from './SignatureMaster';
import AddTrainingModule from './AddTrainingModule';
import AssetsMaster from './AssetsMaster';
import AssetsCategoryMaster from './AssetsCategoryMaster';
import PageMenuMaster from './PageMenuMaster';

const TABS = [
  { key: 'company',                label: 'Company',                Icon: Building2,     component: CompanyList },
  { key: 'branch',                 label: 'Branch',                 Icon: Store,         component: BrachList },
  { key: 'department',             label: 'Department',             Icon: FolderTree,    component: DepartmentList },
  { key: 'designation',            label: 'Designation',            Icon: Target,        component: DesignationList },
  { key: 'role',                   label: 'Role',                   Icon: ShieldCheck,   component: RoleList },
  { key: 'shift',                  label: 'Shift',                  Icon: Clock,         component: ShiftList },
  { key: 'announcement',           label: 'Announcement',           Icon: Megaphone,     component: AnnouncementList },
  { key: 'app-version',            label: 'App Version',            Icon: Smartphone,    component: AddUpdateAppVersion },
  { key: 'leave-master',           label: 'Leave Master',           Icon: Heart,         component: LeaveMasterList },
  { key: 'master-password',        label: 'Master Password',        Icon: Lock,          component: MasterPassword },
  { key: 'vaccine-master',         label: 'Vaccine Master',         Icon: Syringe,       component: VaccineMaster },
  { key: 'training-title-master',  label: 'Training Title Master',  Icon: GraduationCap, component: TrainingTitleMaster },
  { key: 'add-training-module',    label: 'Add Training Module',    Icon: BookOpen,      component: AddTrainingModule },
  { key: 'signature-master',       label: 'Signature Master',       Icon: FileSignature, component: SignatureMaster },
  { key: 'assets-master',          label: 'Assets Master',          Icon: Workflow,      component: AssetsMaster },
  { key: 'assets-category-master', label: 'Assets Category Master', Icon: PartyPopper,   component: AssetsCategoryMaster },
  { key: 'page-menu-master',       label: 'Page Menu Master',       Icon: Check,         component: PageMenuMaster },
];

const springFast = { type: 'spring', stiffness: 520, damping: 40, mass: 0.6 };
const springSoft = { type: 'spring', stiffness: 320, damping: 34, mass: 0.7 };

function Master() {
  const prefersReducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState(() => {
    const fromHash = window.location.hash.replace('#', '');
    return TABS.some((t) => t.key === fromHash) ? fromHash : TABS[0].key;
  });

  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const buttonRefs = useRef({});

  const active = useMemo(() => TABS.find((t) => t.key === activeTab), [activeTab]);
  const ActiveComponent = active?.component;

  /* ---------- URL hash sync ---------- */
  useEffect(() => {
    if (window.location.hash.replace('#', '') !== activeTab) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }
  }, [activeTab]);

  /* ---------- Scroll page top on tab change ---------- */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [activeTab, prefersReducedMotion]);

  /* ---------- Keyboard nav (2D grid) ---------- */
  const handleTabKeyDown = (e, index) => {
    const cols = getColumnCount(tabListRef.current, buttonRefs.current);
    let nextIndex = null;

    if (e.key === 'ArrowRight') nextIndex = Math.min(index + 1, TABS.length - 1);
    else if (e.key === 'ArrowLeft') nextIndex = Math.max(index - 1, 0);
    else if (e.key === 'ArrowDown') nextIndex = Math.min(index + cols, TABS.length - 1);
    else if (e.key === 'ArrowUp') nextIndex = Math.max(index - cols, 0);
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = TABS.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      const nextKey = TABS[nextIndex].key;
      setActiveTab(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  };

  return (
    <div className="w-full h-screen overflow-hidden flex flex-col bg-slate-50">
      {/* ==================== HEADER + TAB BAR ==================== */}
      <header className="flex-shrink-0 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-20">
        {/* Title row */}
        <div className="px-3 sm:px-4 md:px-6 pt-3 sm:pt-4 pb-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base md:text-lg font-bold text-slate-900 flex items-center gap-2">
              <motion.span
                initial={{ rotate: -12, scale: 0.9, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={springSoft}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#042e41]/10 text-[#042e41]"
              >
                <ShieldCheck className="w-4 h-4" />
              </motion.span>
              Master Settings
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 ml-9 truncate">
              Configure company-wide masters — companies, branches, roles, and more.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 shrink-0">
            <motion.span
              className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.75, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeTab}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                Viewing: <span className="font-semibold text-slate-700">{active?.label}</span>
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* ==================== TAB BAR (2-row wrap, unique pill-notch style) ==================== */}
        <nav
          ref={tabListRef}
          role="tablist"
          aria-label="Master settings sections"
          className="
            relative flex flex-wrap items-start justify-start
            gap-1.5 sm:gap-2
            px-2 sm:px-3 md:px-4
            pb-2 pt-1
            max-h-[9rem] overflow-hidden
          "
        >
          {TABS.map((tab, index) => {
            const isActive = tab.key === activeTab;
            const Icon = tab.Icon;

            return (
              <motion.button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[tab.key] = el;
                  buttonRefs.current[tab.key] = el;
                }}
                role="tab"
                id={`tab-${tab.key}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.key}`}
                tabIndex={isActive ? 0 : -1}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={springFast}
                className={`
                  relative z-10 group flex items-center gap-1.5 sm:gap-2
                  rounded-xl outline-none cursor-pointer whitespace-nowrap
                  transition-all duration-200
                  focus-visible:ring-2 focus-visible:ring-[#042e41]/30
                  ${isActive
                    ? 'text-[#042e41] bg-white'
                    : 'text-slate-500 hover:text-[#042e41] hover:bg-slate-50'}
                `}
                style={{
                  padding: 'clamp(0.375rem, 0.9vw, 0.5rem) clamp(0.5rem, 1.4vw, 0.875rem)',
                  fontSize: 'clamp(0.6875rem, 1.1vw, 0.875rem)',
                  border: isActive
                    ? '1px solid rgba(4,46,65,0.22)'
                    : '1px solid transparent',
                  boxShadow: isActive
                    ? '0 1px 0 0 rgba(4,46,65,0.10), 0 6px 16px -8px rgba(4,46,65,0.30)'
                    : '0 0 0 0 rgba(0,0,0,0)',
                }}
              >
                {/* Left accent bar on active */}
                <motion.span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 rounded-full"
                  animate={{
                    width: isActive ? 3 : 0,
                    backgroundColor: isActive ? '#042e41' : 'transparent',
                    opacity: isActive ? 1 : 0,
                  }}
                  transition={springFast}
                />

                {/* Gradient underline on active */}
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="activeTabUnderline"
                    className="
                      absolute -bottom-[5px] left-2 right-2 h-[3px] rounded-full
                      bg-gradient-to-r from-transparent via-[#042e41] to-transparent
                    "
                    transition={springFast}
                  />
                )}

                {/* Icon chip with rotating hover */}
                <motion.span
                  className="relative inline-flex shrink-0 items-center justify-center rounded-lg"
                  style={{
                    width: 'clamp(1.375rem, 2.4vw, 1.75rem)',
                    height: 'clamp(1.375rem, 2.4vw, 1.75rem)',
                  }}
                  animate={{
                    backgroundColor: isActive
                      ? 'rgba(4,46,65,0.14)'
                      : 'rgba(241,245,249,1)',
                    color: isActive ? '#042e41' : '#64748b',
                    scale: isActive ? 1 : 0.98,
                    boxShadow: isActive
                      ? '0 0 0 1px rgba(4,46,65,0.20) inset'
                      : '0 0 0 0 rgba(0,0,0,0)',
                  }}
                  whileHover={
                    prefersReducedMotion || isActive
                      ? undefined
                      : {
                          backgroundColor: 'rgba(4,46,65,0.08)',
                          color: '#042e41',
                          scale: 1.06,
                          rotate: -6,
                        }
                  }
                  transition={springFast}
                >
                  {isActive && !prefersReducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg ring-2 ring-[#042e41]/35"
                      initial={{ opacity: 0.8, scale: 1 }}
                      animate={{ opacity: 0, scale: 1.7 }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" />
                </motion.span>

                {/* Label */}
                <span className="relative overflow-hidden">
                  {renderAnimatedLabel(tab.label, isActive, prefersReducedMotion)}
                </span>
              </motion.button>
            );
          })}
        </nav>
      </header>

      {/* ==================== CONTENT ==================== */}
      <main
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="flex-1 overflow-y-auto bg-slate-50 min-w-0"
      >
        <div className="max-w-[1600px] mx-auto p-3 sm:p-4 md:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {ActiveComponent ? (
                <ActiveComponent />
              ) : (
                <div className="text-slate-400 text-sm">Select a tab.</div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */
function renderAnimatedLabel(label, isActive, prefersReducedMotion) {
  if (prefersReducedMotion) return <span>{label}</span>;
  const chars = [...label];
  return (
    <span className="inline-flex">
      {chars.map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          className="inline-block"
          initial={false}
          animate={isActive ? { y: [0, -2, 0], opacity: 1 } : { y: 0, opacity: 1 }}
          transition={
            isActive
              ? { duration: 0.35, delay: i * 0.025, ease: 'easeOut' }
              : { duration: 0.15 }
          }
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </span>
  );
}

/** Counts how many buttons are on the first row (same offsetTop). */
function getColumnCount(container, buttonsMap) {
  if (!container) return 1;
  const buttons = Object.values(buttonsMap).filter(Boolean);
  if (!buttons.length) return 1;
  const firstTop = buttons[0].offsetTop;
  return buttons.filter((b) => b.offsetTop === firstTop).length || 1;
}

export default Master;