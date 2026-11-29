import React from 'react';
import type { TabId } from '../types/airwise';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onFocusAi: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onFocusAi,
}) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 items-center h-16 px-2">
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          aria-current={activeTab === 'today' ? 'page' : undefined}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
            activeTab === 'today'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'today' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            today
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Today</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('home-air')}
          aria-current={activeTab === 'home-air' ? 'page' : undefined}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
            activeTab === 'home-air'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'home-air' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            home_health
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Home Air</span>
        </button>

        <button
          type="button"
          onClick={onFocusAi}
          aria-label="Ask Airwise AI"
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-light-primary dark:text-dark-primary"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Ask AI</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('community')}
          aria-current={activeTab === 'community' ? 'page' : undefined}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
            activeTab === 'community'
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              activeTab === 'community' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            groups
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Community</span>
        </button>
      </div>
    </nav>
  );
};
