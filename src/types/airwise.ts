export type RoutineCategory = 'commute' | 'indoor' | 'evening';

export type FilterValue = 'all' | RoutineCategory;

export type TabId = 'today' | 'home-air' | 'community';

export interface AirZone {
  id: string;
  name: string;
  zip: string;
  aqi: number;
  aqiLabel: string;
  severity: 'warning' | 'moderate' | 'error';
  pm25: number;
  inversionNote: string;
  breakWindow: string;
  hourlyForecast: HourlyForecastPoint[];
}

export interface HourlyForecastPoint {
  hour: string;
  pm25: number;
  isBreakWindow?: boolean;
}

export interface HouseholdProfile {
  id: string;
  label: string;
  kidsCount: number;
  sensitivity: string;
}

export interface RoutineCardItem {
  id: string;
  timeLabel: string;
  categoryLabel: string;
  category: RoutineCategory;
  title: string;
  impactBadge: string;
  summary: string;
  explanation: string;
  footerMetric: string;
  co2Saved: number;
  pmReduction: number;
  active: boolean;
  defaultExpanded?: boolean;
  source?: 'curated' | 'ai';
}

export interface SuggestedRoutineAction {
  title: string;
  timeLabel: string;
  category: RoutineCategory;
  impactBadge: string;
  metricText: string;
  summary: string;
  explanation: string;
  co2Saved: number;
  pmReduction: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  badgeLabel?: string;
  suggestedAction?: SuggestedRoutineAction;
  addedToPlan?: boolean;
}

export interface HomeAirControl {
  id: string;
  room: string;
  actionTitle: string;
  detail: string;
  pmDelta: number;
  statusText: string;
  enabled: boolean;
}

export interface CommunityCircle {
  id: string;
  name: string;
  route: string;
  neighborsCount: number;
  openSeats: number;
  joined: boolean;
  departureTime: string;
  vehicleNote: string;
}

export interface NeighborhoodPost {
  id: string;
  author: string;
  neighborhood: string;
  timeAgo: string;
  message: string;
  metricTag: string;
}
