import React, { useState } from 'react';
import type { ChatMessage, SuggestedRoutineAction } from '../types/airwise';
import { SUGGESTED_PROMPTS } from '../data/airwiseData';

interface AssistantComposerProps {
  messages: ChatMessage[];
  isLoading: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSendQuestion: (question: string) => Promise<void>;
  onAddSuggestedRoutine: (messageId: string, action: SuggestedRoutineAction) => void;
}

export const AssistantComposer: React.FC<AssistantComposerProps> = ({
  messages,
  isLoading,
  inputRef,
  onSendQuestion,
  onAddSuggestedRoutine,
}) => {
  const [draft, setDraft] = useState('');

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    setDraft('');
    await onSendQuestion(trimmed);
  }

  return (
    <section className="flex flex-col gap-4" aria-label="Airwise conversational assistant">
      {/* Dynamic Chat Thread */}
      {messages.length > 0 && (
        <div className="flex flex-col gap-3" aria-live="polite">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div
                  key={msg.id}
                  className="self-end max-w-[85%] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-md px-4 py-3"
                >
                  <p className="font-body text-body-md text-pretty">{msg.text}</p>
                </div>
              );
            }

            if (msg.role === 'error') {
              return (
                <div
                  key={msg.id}
                  role="alert"
                  className="bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-error/30 dark:border-dark-error/30 rounded-md p-4 flex items-start gap-2.5"
                >
                  <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                    error
                  </span>
                  <p className="font-body text-body-md text-pretty">{msg.text}</p>
                </div>
              );
            }

            return (
              <article
                key={msg.id}
                className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary dark:text-dark-primary">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      auto_awesome
                    </span>
                    <span>Airwise guidance</span>
                  </span>

                  {msg.badgeLabel && (
                    <span className="font-mono text-mono-sm tabular-nums bg-success-container text-on-success-container px-2 py-0.5 rounded whitespace-nowrap">
                      {msg.badgeLabel}
                    </span>
                  )}
                </div>

                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {msg.text}
                </p>

                {msg.suggestedAction && (
                  <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="font-title text-body-md font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {msg.suggestedAction.title}
                      </div>
                      <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {msg.suggestedAction.timeLabel} · {msg.suggestedAction.impactBadge}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={msg.addedToPlan}
                      onClick={() => onAddSuggestedRoutine(msg.id, msg.suggestedAction!)}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        msg.addedToPlan
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        {msg.addedToPlan ? 'check' : 'add'}
                      </span>
                      <span>{msg.addedToPlan ? 'Added to plan' : "Add to today's plan"}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}

          {isLoading && (
            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex items-center gap-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary animate-spin text-title-md"
                aria-hidden="true"
              >
                progress_activity
              </span>
              <span className="font-body text-body-md">
                Checking valley inversion timing and household impact...
              </span>
            </div>
          )}
        </div>
      )}

      {/* Suggested Follow-up Prompt Chips */}
      <div className="flex flex-col gap-2">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Ask a follow-up
        </span>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isLoading}
              onClick={() => onSendQuestion(item.prompt)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-label-sm">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* AI Prompt Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-2"
      >
        <label className="flex-1 min-w-0">
          <span className="sr-only">Ask Airwise</span>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-light-primary dark:text-dark-primary absolute left-2.5 pointer-events-none text-title-md"
              aria-hidden="true"
            >
              auto_awesome
            </span>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about commutes, filters, or cooking..."
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>
        </label>

        <button
          type="submit"
          disabled={!draft.trim() || isLoading}
          aria-label="Send question"
          className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container disabled:opacity-45 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_upward
          </span>
        </button>
      </form>
    </section>
  );
};
