import React from 'react';
import type { AirZone } from '../types/airwise';

interface InversionSummaryCardProps {
  zone: AirZone;
  totalCo2: number;
  totalPmReduction: number;
  activeCount: number;
  showHourlyChart?: boolean;
  onOpenHomeAir?: () => void;
}

export const InversionSummaryCard: React.FC<InversionSummaryCardProps> = ({
  zone,
  totalCo2,
  totalPmReduction,
  activeCount,
  showHourlyChart = false,
  onOpenHomeAir,
}) => {
  const maxPm = Math.max(...zone.hourlyForecast.map((point) => point.pm25), 160);

  return (
    <section
      aria-label="Live inversion and household exposure summary"
      className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 lg:p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {zone.pm25}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              µg/m³ PM2.5
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {zone.inversionNote}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Today&apos;s impact
          </span>
          <span className="font-mono text-mono-sm tabular-nums bg-success-container text-on-success-container px-2 py-1 rounded">
            -{totalCo2.toFixed(1)} kg CO₂e
          </span>
          <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary">
            -{Math.min(totalPmReduction, 95)}% exposure
          </span>
        </div>
      </div>

      {showHourlyChart && (
        <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Valley PM2.5 curve · Break window {zone.breakWindow}
            </span>
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {activeCount} active
            </span>
          </div>

          <div
            className="grid grid-cols-8 items-end gap-1.5 h-20 pt-2"
            role="img"
            aria-label={`Hourly PM2.5 forecast showing break window ${zone.breakWindow}`}
          >
            {zone.hourlyForecast.map((point) => {
              const heightPct = Math.max(18, Math.round((point.pm25 / maxPm) * 100));
              const barColor = point.isBreakWindow
                ? 'bg-light-secondary dark:bg-dark-secondary'
                : point.pm25 > 110
                  ? 'bg-warning/80 dark:bg-dark-tertiary/80'
                  : 'bg-light-primary/75 dark:bg-dark-primary/75';
              return (
                <div key={point.hour} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="font-mono text-[10px] leading-none tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {point.pm25}
                  </span>
                  <div
                    className={`w-full rounded-sm transition-all duration-200 ${barColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="font-mono text-[10px] leading-none text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {point.hour.replace(' ', '')}
                  </span>
                </div>
              );
            })}
          </div>

          {onOpenHomeAir && (
            <button
              type="button"
              onClick={onOpenHomeAir}
              className="mt-1 w-full min-h-[44px] px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-sm flex items-center justify-between hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-150"
            >
              <span>Inspect indoor seal &amp; air-out timing</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                chevron_right
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
};
