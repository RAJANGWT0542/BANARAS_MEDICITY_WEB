import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Building2,
  Store,
  FolderTree,
  Target,
  ShieldCheck,
  Clock,
  Megaphone,
  Smartphone,
  Heart,
  Lock,
  Syringe,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  BookOpen,
  FileSignature,
  Workflow,
  PartyPopper,
  Check,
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
import { AddTrainingContentModuleApi } from '../../../Api/hrms';
import AddTrainingModule from './AddTrainingModule';
import AssetsMaster from './AssetsMaster';
import AssetsCategoryMaster from './AssetsCategoryMaster';
import PageMenuMaster from './PageMenuMaster';

/* ============================================================
   TABS CONFIG
============================================================ */
const TABS = [
  { key: 'company',         label: 'Company',         Icon: Building2,   component: CompanyList },
  { key: 'branch',          label: 'Branch',          Icon: Store,       component: BrachList },
  { key: 'department',      label: 'Department',      Icon: FolderTree,  component: DepartmentList },
  { key: 'designation',     label: 'Designation',     Icon: Target,      component: DesignationList },
  { key: 'role',            label: 'Role',            Icon: ShieldCheck, component: RoleList },
  { key: 'shift',           label: 'Shift',           Icon: Clock,       component: ShiftList },
  { key: 'announcement',    label: 'Announcement',    Icon: Megaphone,   component: AnnouncementList },
  { key: 'app-version',     label: 'App Version',     Icon: Smartphone,  component: AddUpdateAppVersion },
  { key: 'leave-master',    label: 'Leave Master',    Icon: Heart,       component: LeaveMasterList },
  { key: 'master-password', label: 'Master Password', Icon: Lock,        component: MasterPassword },
  { key: 'vaccine-master',  label: 'Vaccine Master',  Icon: Syringe,     component: VaccineMaster },
  { key: 'training-title-master',label: 'Training Title Master', Icon: GraduationCap, component: TrainingTitleMaster },
  { key: 'add-training-module', label: 'Add Training Module',Icon: BookOpen, component:AddTrainingModule },
  { key: 'signature-master', label: 'Signature Master',Icon: FileSignature,component: SignatureMaster},
  { key: 'assets-master', label: 'Assets Master',Icon: Workflow,component: AssetsMaster},
  { key: 'assets-category-master', label: 'Assets Category Master',Icon: PartyPopper,component: AssetsCategoryMaster},
  { key: 'page-menu-master', label: 'Page Menu Master',Icon: Check,component: PageMenuMaster},
  ];

/* ============================================================
   MOTION PRESETS
============================================================ */
const springFast = { type: 'spring', stiffness: 520, damping: 40, mass: 0.6 };
const springSoft = { type: 'spring', stiffness: 320, damping: 34, mass: 0.7 };

/* ============================================================
   MAIN COMPONENT
============================================================ */
function Master() {
  const prefersReducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState(() => {
    const fromHash = window.location.hash.replace('#', '');
    return TABS.some((t) => t.key === fromHash) ? fromHash : TABS[0].key;
  });

  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const buttonRefs = useRef({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const [indicator, setIndicator] = useState({ left: 0, width: 0, height: 0, top: 0 });

  const active = useMemo(() => TABS.find((t) => t.key === activeTab), [activeTab]);
  const ActiveComponent = active?.component;

  /* ---------- URL hash sync ---------- */
  useEffect(() => {
    if (window.location.hash.replace('#', '') !== activeTab) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }
  }, [activeTab]);

  /* ---------- Scroll top on tab change ---------- */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [activeTab, prefersReducedMotion]);

  /* ---------- Scroll active tab into view ---------- */
  useEffect(() => {
    const el = tabRefs.current[activeTab];
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeTab, prefersReducedMotion]);

  /* ---------- Sliding glow indicator ---------- */
  const updateIndicator = () => {
    const container = tabListRef.current;
    const btn = buttonRefs.current[activeTab];
    if (!container || !btn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();

    setIndicator({
      left: bRect.left - cRect.left + container.scrollLeft,
      width: bRect.width,
      height: bRect.height,
      top: bRect.top - cRect.top + container.scrollTop,
    });
  };

  useEffect(() => {
    updateIndicator();
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize);

    const el = tabListRef.current;
    el?.addEventListener('scroll', updateIndicator);

    // Re-measure after fonts load and after the first frame
    const raf = requestAnimationFrame(updateIndicator);
    const t = setTimeout(updateIndicator, 50);

    return () => {
      window.removeEventListener('resize', onResize);
      el?.removeEventListener('scroll', updateIndicator);
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  /* ---------- Edge scroll indicators ---------- */
  const updateScrollIndicators = () => {
    const el = tabListRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollIndicators();
    const el = tabListRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollIndicators);
    window.addEventListener('resize', updateScrollIndicators);
    return () => {
      el.removeEventListener('scroll', updateScrollIndicators);
      window.removeEventListener('resize', updateScrollIndicators);
    };
  }, []);

  const scrollTabs = (dir) => {
    const el = tabListRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === 'left' ? -220 : 220,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  /* ---------- Keyboard nav ---------- */
  const handleTabKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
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
        <div className="px-4 md:px-6 pt-4 pb-2 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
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
            <p className="text-xs text-slate-500 mt-0.5 ml-9">
              Configure company-wide masters — companies, branches, roles, and more.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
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
                Viewing:{' '}
                <span className="font-semibold text-slate-700">{active?.label}</span>
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* Tab bar */}
        <div className="relative">
          {canScrollLeft && (
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
          )}
          {canScrollRight && (
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-white via-white/80 to-transparent z-10" />
          )}

          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollTabs('left')}
              aria-label="Scroll tabs left"
              className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 h-7 w-7 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 shadow hover:bg-slate-50 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollTabs('right')}
              aria-label="Scroll tabs right"
              className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 h-7 w-7 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 shadow hover:bg-slate-50 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          <nav
            ref={tabListRef}
            role="tablist"
            aria-label="Master settings sections"
            className="relative flex flex-row gap-1.5 overflow-x-auto scroll-smooth scrollbar-hide px-2 md:px-4 pb-2 pt-1"
          >
            {/* ============ GLOW LAYERS BEHIND THE ACTIVE TAB ============ */}

            {/* Outer soft halo — big, blurry, fades out */}
            <motion.span
              aria-hidden="true"
              className="active-glow-halo absolute pointer-events-none rounded-2xl"
              animate={{
                left: indicator.left,
                width: indicator.width,
                top: indicator.top,
                height: indicator.height,
                opacity: indicator.width ? 1 : 0,
              }}
              transition={springFast}
            />

            {/* Inner bright glass pill */}
            <motion.span
              aria-hidden="true"
              className="active-glow-pill absolute pointer-events-none rounded-xl"
              animate={{
                left: indicator.left,
                width: indicator.width,
                top: indicator.top,
                height: indicator.height,
                opacity: indicator.width ? 1 : 0,
              }}
              transition={springFast}
            />

            {/* Top highlight strip (thin, bright) */}
            <motion.span
              aria-hidden="true"
              className="active-glow-highlight absolute pointer-events-none rounded-full"
              animate={{
                left: indicator.left + 12,
                width: Math.max(indicator.width - 24, 0),
                top: indicator.top + 2,
                opacity: indicator.width ? 0.9 : 0,
              }}
              transition={springFast}
            />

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
                    relative z-10
                    group
                    flex items-center gap-2
                    px-3.5 py-2
                    rounded-xl
                    text-xs sm:text-sm font-medium
                    whitespace-nowrap
                    outline-none cursor-pointer
                    transition-colors duration-200
                    focus-visible:ring-2 focus-visible:ring-[#042e41]/30
                    ${
                      isActive
                        ? 'text-[#042e41]'
                        : 'text-slate-500 hover:text-[#042e41]'
                    }
                  `}
                >
                  {/* Icon chip */}
                  <motion.span
                    className="relative inline-flex h-7 w-7 items-center justify-center rounded-lg"
                    animate={{
                      backgroundColor: isActive
                        ? 'rgba(4,46,65,0.14)'
                        : 'rgba(241,245,249,1)',
                      color: isActive ? '#042e41' : '#64748b',
                      scale: isActive ? 1 : 0.98,
                      boxShadow: isActive
                        ? '0 0 0 1px rgba(4,46,65,0.20) inset, 0 2px 8px -2px rgba(4,46,65,0.35)'
                        : '0 0 0 0 rgba(0,0,0,0)',
                    }}
                    whileHover={
                      prefersReducedMotion || isActive
                        ? undefined
                        : {
                            backgroundColor: 'rgba(4,46,65,0.08)',
                            color: '#042e41',
                            scale: 1.06,
                            rotate: -4,
                          }
                    }
                    transition={springFast}
                  >
                    {/* Pulse ring on active */}
                    {isActive && !prefersReducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg ring-2 ring-[#042e41]/35"
                        initial={{ opacity: 0.8, scale: 1 }}
                        animate={{ opacity: 0, scale: 1.7 }}
                        transition={{
                          duration: 1.6,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                      />
                    )}

                    <motion.span
                      animate={
                        isActive && !prefersReducedMotion
                          ? { rotate: [0, -8, 8, 0] }
                          : { rotate: 0 }
                      }
                      transition={{ duration: 0.7, ease: 'easeInOut' }}
                      className="inline-flex items-center justify-center"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </motion.span>
                  </motion.span>

                  {/* Label */}
                  <span className="relative overflow-hidden">
                    <motion.span
                      className="inline-block"
                      initial={false}
                      animate={{ y: 0 }}
                    >
                      {renderAnimatedLabel(
                        tab.label,
                        isActive,
                        prefersReducedMotion
                      )}
                    </motion.span>
                  </span>
                </motion.button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ==================== CONTENT ==================== */}
      <main
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="flex-1 overflow-y-auto bg-slate-50 min-w-0"
      >
        <div className="max-w-[1600px] mx-auto p-4 md:p-6">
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
   LABEL RENDERER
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
          animate={
            isActive ? { y: [0, -2, 0], opacity: 1 } : { y: 0, opacity: 1 }
          }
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

export default Master;