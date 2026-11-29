import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AssistantComposer } from './components/AssistantComposer';
import { BottomNav } from './components/BottomNav';
import { CommunityView } from './components/CommunityView';
import { HeaderBar } from './components/HeaderBar';
import { HomeAirView } from './components/HomeAirView';
import { InversionSummaryCard } from './components/InversionSummaryCard';
import { RoutineCard } from './components/RoutineCard';
import {
  AIR_ZONES,
  HOUSEHOLD_PROFILES,
  INITIAL_COMMUNITY_CIRCLES,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_HOME_AIR_CONTROLS,
  INITIAL_ROUTINES,
} from './data/airwiseData';
import type {
  ChatMessage,
  CommunityCircle,
  FilterValue,
  HomeAirControl,
  NeighborhoodPost,
  RoutineCardItem,
  SuggestedRoutineAction,
  TabId,
} from './types/airwise';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(AIR_ZONES[0].id);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string>(HOUSEHOLD_PROFILES[0].id);
  const [householdMenuOpen, setHouseholdMenuOpen] = useState(false);

  const [filter, setFilter] = useState<FilterValue>('all');
  const [routines, setRoutines] = useState<RoutineCardItem[]>(INITIAL_ROUTINES);
  const [homeAirControls, setHomeAirControls] = useState<HomeAirControl[]>(INITIAL_HOME_AIR_CONTROLS);
  const [circles, setCircles] = useState<CommunityCircle[]>(INITIAL_COMMUNITY_CIRCLES);
  const [posts, setPosts] = useState<NeighborhoodPost[]>(INITIAL_COMMUNITY_POSTS);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const aiInputRef = useRef<HTMLInputElement | null>(null);
  const householdRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (householdRef.current && !householdRef.current.contains(event.target as Node)) {
        setHouseholdMenuOpen(false);
      }
    }
    if (householdMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [householdMenuOpen]);

  const selectedZone = useMemo(
    () => AIR_ZONES.find((z) => z.id === selectedZoneId) ?? AIR_ZONES[0],
    [selectedZoneId],
  );

  const selectedHousehold = useMemo(
    () => HOUSEHOLD_PROFILES.find((h) => h.id === selectedHouseholdId) ?? HOUSEHOLD_PROFILES[0],
    [selectedHouseholdId],
  );

  const impactTotals = useMemo(() => {
    return routines.reduce(
      (acc, card) => {
        if (card.active) {
          acc.co2 += card.co2Saved;
          acc.pm += card.pmReduction;
          acc.activeCount += 1;
        }
        return acc;
      },
      { co2: 0, pm: 0, activeCount: 0 },
    );
  }, [routines]);

  const filteredRoutines = useMemo(() => {
    if (filter === 'all') return routines;
    return routines.filter((card) => card.category === filter);
  }, [routines, filter]);

  const elmCircle = circles[0];

  const estimatedIndoorPm = useMemo(() => {
    const reduction = homeAirControls
      .filter((c) => c.enabled)
      .reduce((acc, c) => acc + c.pmDelta, 0);
    return Math.max(6, Math.round(selectedZone.pm25 * Math.max(0.08, 1 - reduction / 110)));
  }, [homeAirControls, selectedZone.pm25]);

  function handleToggleRoutine(id: string) {
    setRoutines((prev) =>
      prev.map((card) => (card.id === id ? { ...card, active: !card.active } : card)),
    );
  }

  function handleToggleHomeAir(id: string) {
    setHomeAirControls((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item)),
    );
  }

  function handleToggleJoinCircle(id: string) {
    setCircles((prev) =>
      prev.map((circle) => {
        if (circle.id !== id) return circle;
        const nextJoined = !circle.joined;
        return {
          ...circle,
          joined: nextJoined,
          openSeats: nextJoined
            ? Math.max(0, circle.openSeats - 1)
            : circle.openSeats + 1,
          neighborsCount: nextJoined
            ? circle.neighborsCount + 1
            : Math.max(1, circle.neighborsCount - 1),
        };
      }),
    );
  }

  function handleAddCommunityPost(message: string) {
    const newPost: NeighborhoodPost = {
      id: `post-${Date.now()}`,
      author: 'You',
      neighborhood: `${selectedZone.zip} · ${selectedZone.name}`,
      timeAgo: 'Just now',
      message,
      metricTag: `${selectedZone.pm25} µg/m³ local`,
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  async function handleSendQuestion(question: string) {
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: question,
    };

    const nextHistory = [
      ...messages
        .filter((m): m is ChatMessage & { role: 'user' | 'assistant' } => m.role !== 'error')
        .map((m) => ({ role: m.role, text: m.text })),
    ];

    setMessages((prev) => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/airwise/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          zone: {
            name: selectedZone.name,
            zip: selectedZone.zip,
            aqi: selectedZone.aqi,
            pm25: selectedZone.pm25,
            status: selectedZone.aqiLabel,
            inversionNote: selectedZone.inversionNote,
          },
          household: {
            summary: selectedHousehold.label,
            kidsCount: selectedHousehold.kidsCount,
            sensitivity: selectedHousehold.sensitivity,
          },
          activeRoutineTitles: routines.filter((r) => r.active).map((r) => r.title),
          history: nextHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'error',
            text: data?.error || 'Unable to reach Airwise assistant right now.',
          },
        ]);
        return;
      }

      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        badgeLabel: data.badgeLabel || 'Verified local',
        suggestedAction: data.suggestedAction,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          text: 'Network error contacting Airwise. Please check your connection and try again.',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  }

  function handleAddSuggestedRoutine(messageId: string, action: SuggestedRoutineAction) {
    const newRoutine: RoutineCardItem = {
      id: `ai-routine-${Date.now()}`,
      timeLabel: action.timeLabel.split('·')[0]?.trim() || 'Today',
      categoryLabel: action.timeLabel.split('·')[1]?.trim() || 'AI routine swap',
      category:
        action.category === 'commute' || action.category === 'indoor' || action.category === 'evening'
          ? action.category
          : 'indoor',
      title: action.title,
      impactBadge: action.impactBadge,
      summary: action.summary,
      explanation: action.explanation,
      footerMetric: action.metricText,
      co2Saved: Number(action.co2Saved) || 0.5,
      pmReduction: Number(action.pmReduction) || 15,
      active: true,
      defaultExpanded: true,
      source: 'ai',
    };

    setRoutines((prev) => [...prev, newRoutine]);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, addedToPlan: true } : m)),
    );
  }

  function focusAiInput() {
    if (activeTab !== 'today') {
      setActiveTab('today');
    }
    setTimeout(() => {
      aiInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      aiInputRef.current?.focus();
    }, 60);
  }

  const filterTabs: Array<{ value: FilterValue; label: string }> = [
    { value: 'all', label: 'All plan' },
    { value: 'commute', label: 'Commute' },
    { value: 'indoor', label: 'Home air' },
    { value: 'evening', label: 'Evening' },
  ];

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      <HeaderBar
        zones={AIR_ZONES}
        selectedZone={selectedZone}
        onSelectZone={setSelectedZoneId}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-6 py-4 lg:py-6 pb-24 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Primary Column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Mobile Inversion Telemetry Summary */}
            <div className="lg:hidden">
              <InversionSummaryCard
                zone={selectedZone}
                totalCo2={impactTotals.co2}
                totalPmReduction={impactTotals.pm}
                activeCount={impactTotals.activeCount}
              />
            </div>

            {activeTab === 'today' && (
              <>
                {/* Routine Filter Tabs */}
                <div
                  className="flex items-center gap-2 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Filter daily routines"
                >
                  {filterTabs.map((tab) => {
                    const pressed = filter === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={pressed}
                        onClick={() => setFilter(tab.value)}
                        className={`shrink-0 inline-flex items-center min-h-[40px] px-4 py-1.5 rounded-full font-label text-label-sm whitespace-nowrap transition-colors duration-150 ${
                          pressed
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Household Context & Interactive Profile Selector */}
                <div className="flex items-center justify-between gap-3 relative" ref={householdRef}>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Tailored for your home
                  </span>

                  <button
                    type="button"
                    onClick={() => setHouseholdMenuOpen((prev) => !prev)}
                    aria-expanded={householdMenuOpen}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150"
                  >
                    <span>{selectedHousehold.label}</span>
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      {householdMenuOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>

                  {householdMenuOpen && (
                    <div className="absolute right-0 top-10 w-64 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-1.5 z-20">
                      {HOUSEHOLD_PROFILES.map((profile) => {
                        const isSelected = profile.id === selectedHousehold.id;
                        return (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() => {
                              setSelectedHouseholdId(profile.id);
                              setHouseholdMenuOpen(false);
                            }}
                            className={`w-full min-h-[40px] px-3 py-2 rounded text-left font-body text-body-md transition-colors duration-150 ${
                              isSelected
                                ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-semibold'
                                : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                            }`}
                          >
                            {profile.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* User Prompt Bubble */}
                <div className="self-end max-w-[85%] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-md px-4 py-3">
                  <p className="font-body text-body-md text-pretty">
                    What is the safest way to handle school drop-off and keep our living room clean during today&apos;s inversion?
                  </p>
                </div>

                {/* Airwise AI Briefing & Routine Cards */}
                <section className="flex flex-col gap-4" aria-label="AI recommendations">
                  <div className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      auto_awesome
                    </span>
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                      Cold air is trapping exhaust at street level until {selectedZone.breakWindow.split('–')[0].trim()}. Here are high-impact swaps for your household ({selectedHousehold.label.toLowerCase()}) today:
                    </p>
                  </div>

                  <div className="flex flex-col gap-4">
                    {filteredRoutines.map((routine) => (
                      <RoutineCard
                        key={routine.id}
                        routine={routine}
                        onToggleActive={handleToggleRoutine}
                      />
                    ))}
                  </div>

                  {/* Community Neighborhood Pulse Card */}
                  {elmCircle && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('community')}
                      className="w-full text-left bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex items-center justify-between gap-4 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-headline-md shrink-0"
                          aria-hidden="true"
                        >
                          groups
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {elmCircle.name}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {elmCircle.route} · {elmCircle.openSeats} {elmCircle.openSeats === 1 ? 'seat' : 'seats'} open
                          </p>
                        </div>
                      </div>
                      <span
                        className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </button>
                  )}

                  {/* Conversational Thread & Follow-up Composer */}
                  <AssistantComposer
                    messages={messages}
                    isLoading={isChatLoading}
                    inputRef={aiInputRef}
                    onSendQuestion={handleSendQuestion}
                    onAddSuggestedRoutine={handleAddSuggestedRoutine}
                  />
                </section>
              </>
            )}

            {activeTab === 'home-air' && (
              <HomeAirView
                zone={selectedZone}
                controls={homeAirControls}
                onToggleControl={handleToggleHomeAir}
                onAskAiAboutHomeAir={() => {
                  setActiveTab('today');
                  handleSendQuestion("How do I build a $60 Corsi-Rosenthal box filter for the kids' room?");
                }}
              />
            )}

            {activeTab === 'community' && (
              <CommunityView
                zone={selectedZone}
                circles={circles}
                posts={posts}
                onToggleJoinCircle={handleToggleJoinCircle}
                onAddPost={handleAddCommunityPost}
              />
            )}
          </div>

          {/* Desktop Context Rail (Right Column) */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col gap-5 lg:sticky lg:top-20">
            <InversionSummaryCard
              zone={selectedZone}
              totalCo2={impactTotals.co2}
              totalPmReduction={impactTotals.pm}
              activeCount={impactTotals.activeCount}
              showHourlyChart={true}
              onOpenHomeAir={activeTab === 'today' ? () => setActiveTab('home-air') : undefined}
            />

            {/* Indoor Snapshot Card */}
            <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  Home air status
                </span>
                <span className="font-mono text-mono-sm tabular-nums bg-success-container text-on-success-container px-2 py-0.5 rounded">
                  {estimatedIndoorPm} µg/m³ indoor
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {homeAirControls.filter((c) => c.enabled).length} of {homeAirControls.length} home air barriers running. Afternoon thermal break window opens {selectedZone.breakWindow}.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('home-air')}
                className="self-start min-h-[40px] px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150"
              >
                Manage room purifiers
              </button>
            </section>

            {/* Neighborhood Pulse Snapshot */}
            {elmCircle && (
              <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    Neighborhood carpool
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {elmCircle.departureTime}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {elmCircle.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {elmCircle.route} · {elmCircle.openSeats} {elmCircle.openSeats === 1 ? 'seat' : 'seats'} open
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleJoinCircle(elmCircle.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded font-label text-label-sm transition-colors duration-150 ${
                      elmCircle.joined
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {elmCircle.joined ? 'Seat reserved' : 'Reserve 1 seat'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('community')}
                    className="min-h-[40px] px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-150"
                  >
                    View all circles
                  </button>
                </div>
              </section>
            )}
          </aside>
        </div>
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onFocusAi={focusAiInput}
      />
    </div>
  );
}
