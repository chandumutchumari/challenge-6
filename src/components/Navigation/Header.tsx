// ============================================================
// src/components/Navigation/Header.tsx
// Header shell, live status, language selector, and accessible tablist
// Per DESIGN_SYSTEM.md §4 & ACCESSIBILITY.md §2
// ============================================================

import { memo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { TabId, Language, AccessibilityMode } from '@/types';
import { TRANSLATIONS } from '@/lib/constants';
import { getAQIColor } from '@/lib/aqiCompute';

export const Header = memo(function Header() {
  const {
    activeTab,
    setActiveTab,
    selectedZone,
    language,
    setLanguage,
    accessibilityMode,
    setAccessibilityMode,
  } = useAppContext();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const aqiColor = getAQIColor(selectedZone.aqi);

  const tabs = [
    { id: TabId.Dashboard, label: t.tabDashboard || 'Air Telemetry', icon: '📡' },
    { id: TabId.Routine, label: t.tabRoutine || 'Routine Optimizer', icon: '⏰' },
    { id: TabId.Transit, label: t.tabTransit || 'Low-Emission Transit', icon: '🚇' },
    { id: TabId.IAQ, label: t.tabIAQ || 'Indoor Air & Hacks', icon: '🌿' },
    { id: TabId.Community, label: t.tabCommunity || 'Community Action', icon: '🤝' },
  ];

  return (
    <header
      aria-label="BreatheWise AI application header"
      className="sticky top-0 z-40 bg-[#020817]/95 backdrop-blur-md border-b border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo & Telemetry Indicator */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#030c1e] border border-cyan-500/40 p-1 flex items-center justify-center shadow-lg shadow-cyan-950/60 group hover:border-cyan-400 transition-colors">
            <svg viewBox="0 0 48 48" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="BreatheWise AI Logo">
              <defs>
                <linearGradient id="header-bw-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="50%" stopColor="#14b8a6" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <path d="M12 24c0-4.4 3.6-8 8-8h10c3.3 0 6 2.7 6 6s-2.7 6-6 6H14" stroke="url(#header-bw-grad)" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M10 32c0-3.3 2.7-6 6-6h18c2.2 0 4 1.8 4 4s-1.8 4-4 4H12" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" />
              <path d="M16 16c0-2.2 1.8-4 4-4h8c1.7 0 3 1.3 3 3s-1.3 3-3 3H18" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
              <circle cx="34" cy="18" r="2.5" fill="#38bdf8" />
              <circle cx="38" cy="30" r="2" fill="#10b981" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-teal-300 tracking-tight">
                {t.appTitle || 'BreatheWise AI'}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-950 text-teal-400 border border-teal-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" aria-hidden="true" />
                LIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              {t.appSubtitle || 'Urban Air Quality & Smog Public Health Platform'}
            </p>
          </div>
        </div>

        {/* Selected Zone Quick Telemetry & Control Badges */}
        <div className="flex items-center gap-3">
          <div
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-slate-900/80 text-xs"
            style={{ borderColor: `${aqiColor}60` }}
          >
            <span className="text-slate-400">{selectedZone.zoneName}:</span>
            <span className="font-black text-white" style={{ color: aqiColor }}>
              AQI {selectedZone.aqi}
            </span>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/50">
            <label htmlFor="language-select" className="sr-only">
              Select Language
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs text-slate-200 font-semibold px-2 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value={Language.English} className="bg-slate-900 text-white">English (EN)</option>
              <option value={Language.Hindi} className="bg-slate-900 text-white">हिन्दी (HI)</option>
              <option value={Language.Arabic} className="bg-slate-900 text-white">العربية (AR)</option>
              <option value={Language.Spanish} className="bg-slate-900 text-white">Español (ES)</option>
            </select>
          </div>

          {/* Accessibility Mode Selector */}
          <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/50">
            <label htmlFor="a11y-select" className="sr-only">
              Accessibility Mode
            </label>
            <select
              id="a11y-select"
              value={accessibilityMode}
              onChange={(e) => setAccessibilityMode(e.target.value as AccessibilityMode)}
              className="bg-transparent text-xs text-slate-300 font-medium px-2 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value={AccessibilityMode.Standard} className="bg-slate-900 text-white">Default Mode</option>
              <option value={AccessibilityMode.HighContrast} className="bg-slate-900 text-white">High Contrast</option>
              <option value={AccessibilityMode.ReducedMotion} className="bg-slate-900 text-white">Reduced Motion</option>
              <option value={AccessibilityMode.ScreenReader} className="bg-slate-900 text-white">Screen Reader</option>
            </select>
          </div>
        </div>
      </div>

      {/* Accessible Tab Strip */}
      <nav aria-label="Main application tabs" className="max-w-7xl mx-auto px-4">
        <div role="tablist" aria-label="Main navigation panels" className="flex gap-1 overflow-x-auto scrollbar-none pb-0.5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset ${
                  isActive
                    ? 'text-white bg-slate-800/70 border-b-2 border-emerald-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
});
