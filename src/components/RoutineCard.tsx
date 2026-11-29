import React, { useState } from 'react';
import type { RoutineCardItem } from '../types/airwise';

interface RoutineCardProps {
  routine: RoutineCardItem;
  onToggleActive: (id: string) => void;
}

export const RoutineCard: React.FC<RoutineCardProps> = ({ routine, onToggleActive }) => {
  const [expanded, setExpanded] = useState(Boolean(routine.defaultExpanded));

  const categoryColor =
    routine.category === 'indoor'
      ? 'text-light-secondary dark:text-dark-secondary'
      : 'text-light-primary dark:text-dark-primary';

  return (
    <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className={`font-label text-label-sm ${categoryColor}`}>
            {routine.timeLabel} · {routine.categoryLabel}
          </span>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-pretty">
            {routine.title}
          </h2>
        </div>

        <span
          role="status"
          className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-success-container text-on-success-container"
        >
          <span className="font-mono text-mono-sm tabular-nums whitespace-nowrap">
            {routine.impactBadge}
          </span>
        </span>
      </header>

      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
        {routine.summary}
      </p>

      {/* Expandable Direct Impact Explanation */}
      <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded p-3 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex items-center justify-between w-full min-h-[36px] text-left text-light-on-surface dark:text-dark-on-surface focus-visible:outline-2 focus-visible:outline-light-primary rounded"
        >
          <span className="font-label text-label-sm">Direct impact of this choice</span>
          <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
            {expanded ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {expanded && (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {routine.explanation}
          </p>
        )}
      </div>

      <footer className="flex items-center justify-between gap-3 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <span
          className={`font-mono text-mono-sm tabular-nums ${
            routine.active
              ? 'text-light-secondary dark:text-dark-secondary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {routine.footerMetric}
        </span>

        <button
          type="button"
          onClick={() => onToggleActive(routine.id)}
          aria-pressed={routine.active}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary ${
            routine.active
              ? 'bg-success-container text-on-success-container hover:opacity-90'
              : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
          }`}
        >
          {routine.active && (
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              check
            </span>
          )}
          <span>{routine.active ? 'Planned' : 'Mark active'}</span>
        </button>
      </footer>
    </article>
  );
};
