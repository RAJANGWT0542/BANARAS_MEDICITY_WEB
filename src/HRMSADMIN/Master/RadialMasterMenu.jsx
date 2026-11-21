import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';

/**
 * 4-Dot Icon component (2x2 circle grid)
 */
export function FourDotsIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="6.5" r="2.5" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}

/**
 * Calculates label placement relative to the circular button
 * so labels always point radially outward away from the center.
 */
function getLabelPlacementClass(angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  // Near top pole
  if (sin < -0.85) {
    return 'bottom-full left-1/2 -translate-x-1/2 mb-2 text-center';
  }
  // Near bottom pole
  if (sin > 0.85) {
    return 'top-full left-1/2 -translate-x-1/2 mt-2 text-center';
  }
  // Right hemisphere
  if (cos >= 0) {
    return 'left-full top-1/2 -translate-y-1/2 ml-2 text-left';
  }
  // Left hemisphere
  return 'right-full top-1/2 -translate-y-1/2 mr-2 text-right';
}

/**
 * RadialMasterMenu Component
 * Displays a center button with 3-line menu icon and all master tabs
 * fanning out in a complete circle around it, with all menu names ALWAYS visible
 * and enhanced on hover.
 */
export default function RadialMasterMenu({ isOpen, onClose, tabs = [], activeTab, onSelectTab }) {
  const [hoveredTab, setHoveredTab] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect viewport size to adjust circle radius
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Radius for the orbiting circles
  const radius = isMobile ? 155 : 230;
  const buttonSize = isMobile ? 38 : 46;

  // Active tab object
  const currentActiveTabObj = useMemo(
    () => tabs.find((t) => t.key === activeTab),
    [tabs, activeTab]
  );

  const displayTab = hoveredTab || currentActiveTabObj;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
          />

          {/* Top Close button helper */}
          <motion.button
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: 0.1 }}
            onClick={onClose}
            className="absolute top-5 right-5 sm:top-8 sm:right-8 z-30 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all cursor-pointer border border-white/20 shadow-lg"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </motion.button>

          {/* Radial Container (scaled gracefully for mobile screens) */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="relative flex items-center justify-center select-none scale-[0.70] sm:scale-[0.84] md:scale-100 transition-transform"
            style={{
              width: `${(radius + buttonSize) * 2 + 160}px`,
              height: `${(radius + buttonSize) * 2 + 80}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Subtle Circular Orbit Guide Track */}
            <div
              className="absolute rounded-full border border-white/10 pointer-events-none"
              style={{
                width: `${radius * 2}px`,
                height: `${radius * 2}px`,
              }}
            />

            {/* Orbiting Menu Items in a Circle */}
            {tabs.map((tab, index) => {
              const total = tabs.length;
              // Distribute evenly in a full 360-degree circle starting at 12 o'clock (-PI / 2)
              const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
              const x = Math.round(radius * Math.cos(angle) * 100) / 100;
              const y = Math.round(radius * Math.sin(angle) * 100) / 100;

              const isActive = tab.key === activeTab;
              const isHovered = hoveredTab?.key === tab.key;
              const Icon = tab.Icon;

              return (
                <motion.div
                  key={tab.key}
                  className="absolute"
                  style={{
                    left: '50%',
                    top: '50%',
                    marginLeft: `-${buttonSize / 2}px`,
                    marginTop: `-${buttonSize / 2}px`,
                    zIndex: isHovered ? 40 : isActive ? 30 : 20,
                  }}
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                  animate={{
                    x,
                    y,
                    opacity: 1,
                    scale: isHovered ? 1.22 : isActive ? 1.08 : 1,
                  }}
                  exit={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 30,
                    delay: index * 0.02,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(tab.key);
                      onClose();
                    }}
                    onMouseEnter={() => setHoveredTab(tab)}
                    onMouseLeave={() => setHoveredTab(null)}
                    title={tab.label}
                    className={`relative rounded-full flex items-center justify-center text-white shadow-xl cursor-pointer transition-colors duration-150 border border-white/30 ${
                      isActive
                        ? 'bg-gradient-to-tr from-[#17588e] via-[#1A3083] to-[#1A4683] ring-4 ring-amber-300 ring-offset-2 ring-offset-[#580939] shadow-amber-300/40'
                        : 'bg-gradient-to-tr from-[#093358] via-[#11467b] to-[#0c4177] hover:from-[#135c9c] hover:via-[#165191] hover:to-[#113a5e] hover:ring-2 hover:ring-white/80'
                    }`}
                    style={{
                      width: `${buttonSize}px`,
                      height: `${buttonSize}px`,
                    }}
                  >
                    <Icon
                      style={{
                        width: isMobile ? '16px' : '20px',
                        height: isMobile ? '16px' : '20px',
                      }}
                      strokeWidth={2.2}
                    />

                    {/* Active Indicator Dot */}
                    {isActive && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 border-2 border-white rounded-full shadow-sm" />
                    )}

                    {/* ALWAYS-VISIBLE Menu Name Label (Enhanced on Hover) */}
                    <div
                      className={`absolute pointer-events-none whitespace-nowrap z-20 ${getLabelPlacementClass(
                        angle
                      )}`}
                    >
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold transition-all duration-200 shadow-md ${
                          isHovered
                            ? 'bg-[#184d92] text-white border border-white/80 scale-110 shadow-lg ring-2 ring-white/50 z-30 font-bold'
                            : isActive
                              ? 'bg-amber-400 text-slate-900 border border-amber-300 font-bold ring-2 ring-amber-300/40'
                              : 'bg-slate-900/85 text-white/95 border border-white/20 backdrop-blur-md'
                        }`}
                      >
                        {tab.label}
                      </span>
                    </div>
                  </button>
                </motion.div>
              );
            })}

            {/* Central Master Button (Center circle with 3 horizontal lines as in the uploaded image) */}
            <motion.button
              type="button"
              onClick={onClose}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              title="Close Menu (or Click Anywhere)"
              className="relative z-10 rounded-full flex flex-col items-center justify-center text-white bg-gradient-to-tr from-[#093858] via-[#11467b] to-[#0c4177] border-2 border-white/40 shadow-2xl shadow-[#0c4177]/50 cursor-pointer transition-all duration-200 hover:ring-4 hover:ring-white/40"
              style={{
                width: isMobile ? '60px' : '76px',
                height: isMobile ? '60px' : '76px',
              }}
            >
              {/* 3 Horizontal Menu Lines (Hamburger menu matching the uploaded image) */}
              <Menu className="w-7 h-7 sm:w-8 sm:h-8 text-white" strokeWidth={2.5} />
            </motion.button>

            {/* Label Card Beneath Center Button */}
            <div
              className="absolute left-1/2 -translate-x-1/2 pointer-events-none text-center"
              style={{
                top: isMobile ? 'calc(50% + 40px)' : 'calc(50% + 48px)',
              }}
            >
              <motion.div
                key={displayTab?.key || 'center-label'}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="px-3 py-1 rounded-full bg-white/95 text-slate-800 text-xs sm:text-sm font-bold shadow-lg border border-slate-200/80 backdrop-blur-sm whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-[#11567b]" />
                <span>{displayTab?.label || 'Select Master'}</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
