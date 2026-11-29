import React from 'react';
import type { AirZone, HomeAirControl } from '../types/airwise';

interface HomeAirViewProps {
  zone: AirZone;
  controls: HomeAirControl[];
  onToggleControl: (id: string) => void;
  onAskAiAboutHomeAir: () => void;
}

export const HomeAirView: React.FC<HomeAirViewProps> = ({
  zone,
  controls,
  onToggleControl,
  onAskAiAboutHomeAir,
}) => {
  const totalReduction = controls
    .filter((c) => c.enabled)
    .reduce((acc, c) => acc + c.pmDelta, 0);

  const estimatedIndoorPm = Math.max(6, Math.round(zone.pm25 * Math.max(0.08, 1 - totalReduction / 110)));
  const filtrationEfficiency = Math.min(95, Math.round(((zone.pm25 - estimatedIndoorPm) / zone.pm25) * 100));

  return (
    <div className="flex flex-col gap-5">
      {/* Indoor vs Outdoor Exposure Comparison */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              Indoor sanctuary estimate
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Home air protection
            </h2>
          </div>

          <span className="font-mono text-mono-sm tabular-nums bg-success-container text-on-success-container px-2.5 py-1 rounded whitespace-nowrap">
            {filtrationEfficiency}% cleaner indoors
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded p-3.5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Estimated indoor
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-headline text-display-lg-mobile text-light-secondary dark:text-dark-secondary tabular-nums">
                {estimatedIndoorPm}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                µg/m³
              </span>
            </div>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {estimatedIndoorPm <= 12 ? 'Within WHO 24h safe limit' : 'Close patio draft to reach <12'}
            </span>
          </div>

          <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded p-3.5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Outdoor valley
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-headline text-display-lg-mobile text-warning dark:text-dark-tertiary tabular-nums">
                {zone.pm25}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                µg/m³
              </span>
            </div>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Break window: {zone.breakWindow}
            </span>
          </div>
        </div>
      </section>

      {/* Room-by-Room Filtration & Seal Checklist */}
      <section className="flex flex-col gap-3" aria-label="Room filtration controls">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Active room barriers
          </h3>
          <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {controls.filter((c) => c.enabled).length} of {controls.length} running
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {controls.map((item) => (
            <div
              key={item.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  {item.room} · -{item.pmDelta} µg/m³ impact
                </span>
                <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {item.actionTitle}
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {item.detail}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleControl(item.id)}
                aria-pressed={item.enabled}
                className={`shrink-0 min-h-[44px] px-4 py-2 rounded font-label text-label-sm inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 ${
                  item.enabled
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  {item.enabled ? 'check' : 'power_settings_new'}
                </span>
                <span>{item.enabled ? 'Active' : 'Enable'}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Safe Ventilation Guidance */}
      <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
            Recommended air-out window
          </span>
          <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Open bedroom windows {zone.breakWindow}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Cross-ventilate for 15–20 minutes only when afternoon sun lifts the valley cold cap.
          </p>
        </div>

        <button
          type="button"
          onClick={onAskAiAboutHomeAir}
          className="min-h-[44px] px-4 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-sm inline-flex items-center gap-1.5 whitespace-nowrap hover:bg-light-surface-container transition-colors duration-150"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            auto_awesome
          </span>
          <span>Ask AI about filter setup</span>
        </button>
      </section>
    </div>
  );
};
