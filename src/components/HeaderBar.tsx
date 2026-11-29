import React, { useState, useRef, useEffect } from 'react';
import type { AirZone, TabId } from '../types/airwise';

interface HeaderBarProps {
  zones: AirZone[];
  selectedZone: AirZone;
  onSelectZone: (zoneId: string) => void;
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  zones,
  selectedZone,
  onSelectZone,
  activeTab,
  onSelectTab,
  isDark,
  onToggleDark,
}) => {
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setZoneMenuOpen(false);
      }
    }
    if (zoneMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [zoneMenuOpen]);

  const badgeTone =
    selectedZone.severity === 'moderate'
      ? 'bg-success-container text-on-success-container'
      : 'bg-warning-container text-on-warning-container';

  const navItems: Array<{ id: TabId; label: string }> = [
    { id: 'today', label: 'Today' },
    { id: 'home-air', label: 'Home Air' },
    { id: 'community', label: 'Community' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-6xl mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand & Interactive Valley Station */}
        <div className="relative flex items-center gap-2.5 min-w-0" ref={menuRef}>
          <span
            className="material-symbols-outlined text-light-primary dark:text-dark-primary text-headline-md shrink-0"
            aria-hidden="true"
          >
            air
          </span>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
              Airwise
            </span>
            <span
              className="text-light-outline-variant dark:text-dark-outline-variant select-none hidden sm:inline"
              aria-hidden="true"
            >
              ·
            </span>
            <button
              type="button"
              onClick={() => setZoneMenuOpen((prev) => !prev)}
              aria-expanded={zoneMenuOpen}
              aria-haspopup="listbox"
              className="inline-flex items-center gap-1 min-h-[40px] px-1.5 rounded text-left font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary truncate"
            >
              <span className="truncate">
                {selectedZone.name} · {selectedZone.zip}
              </span>
              <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                {zoneMenuOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          </div>

          {zoneMenuOpen && (
            <div
              role="listbox"
              aria-label="Select monitoring station"
              className="absolute left-0 top-12 w-72 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-1.5 z-40"
            >
              {zones.map((zone) => {
                const isSelected = zone.id === selectedZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelectZone(zone.id);
                      setZoneMenuOpen(false);
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 rounded flex items-center justify-between gap-2 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-semibold'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-body-md truncate">
                        {zone.name} · {zone.zip}
                      </div>
                      <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {zone.pm25} µg/m³ PM2.5
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm tabular-nums shrink-0">
                      AQI {zone.aqi}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Zone 2: Desktop Inline Navigation */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[40px] px-1 font-label text-label-lg whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary ${
                  active
                    ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: AQI Status & Theme Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            role="status"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded ${badgeTone}`}
          >
            <span className="material-symbols-outlined text-body-sm shrink-0" aria-hidden="true">
              {selectedZone.severity === 'moderate' ? 'air' : 'warning'}
            </span>
            <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
              {selectedZone.aqiLabel}
            </span>
          </span>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light theme' : 'Dark theme'}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
