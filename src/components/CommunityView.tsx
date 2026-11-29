import React, { useState } from 'react';
import type { AirZone, CommunityCircle, NeighborhoodPost } from '../types/airwise';

interface CommunityViewProps {
  zone: AirZone;
  circles: CommunityCircle[];
  posts: NeighborhoodPost[];
  onToggleJoinCircle: (id: string) => void;
  onAddPost: (message: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  zone,
  circles,
  posts,
  onToggleJoinCircle,
  onAddPost,
}) => {
  const [postText, setPostText] = useState('');

  function handlePostSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = postText.trim();
    if (!trimmed) return;
    onAddPost(trimmed);
    setPostText('');
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Carpool & Filter Co-ops */}
      <section className="flex flex-col gap-3" aria-label="Neighborhood carpool and clean air circles">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              {zone.name} · {zone.zip}
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Neighborhood clean-air circles
            </h2>
          </div>
          <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {circles.filter((c) => c.joined).length} joined
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {circles.map((circle) => (
            <article
              key={circle.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-headline-md shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    groups
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {circle.name}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {circle.route} · {circle.openSeats} {circle.openSeats === 1 ? 'seat' : 'seats'} open
                    </p>
                  </div>
                </div>

                <span className="font-mono text-mono-sm tabular-nums bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-2.5 py-1 rounded whitespace-nowrap shrink-0">
                  {circle.departureTime}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex-wrap">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {circle.vehicleNote}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleJoinCircle(circle.id)}
                  aria-pressed={circle.joined}
                  disabled={!circle.joined && circle.openSeats === 0}
                  className={`min-h-[44px] px-4 py-2 rounded font-label text-label-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    circle.joined
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container disabled:opacity-45'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    {circle.joined ? 'check' : 'person_add'}
                  </span>
                  <span>{circle.joined ? 'Seat reserved' : 'Reserve spot'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Local Reports & Note Composer */}
      <section className="flex flex-col gap-3" aria-label="Local street-level air reports">
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Street-level neighbor pulse
        </h3>

        <form
          onSubmit={handlePostSubmit}
          className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-3 flex items-center gap-2"
        >
          <label className="flex-1 min-w-0">
            <span className="sr-only">Share a street-level air tip or open carpool seat</span>
            <input
              type="text"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Share shuttle wait times, PurpleAir spikes, or spare seats..."
              className="w-full min-h-[44px] px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={!postText.trim()}
            className="min-h-[44px] px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-light-primary-container disabled:opacity-45 transition-colors duration-150"
          >
            Post tip
          </button>
        </form>

        <div className="flex flex-col gap-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2 text-body-sm">
                <span className="font-label font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {post.author} · {post.neighborhood} · {post.timeAgo}
                </span>
                <span className="font-mono text-mono-sm tabular-nums text-light-secondary dark:text-dark-secondary whitespace-nowrap">
                  {post.metricTag}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {post.message}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
