import type {
  AirZone,
  CommunityCircle,
  HomeAirControl,
  HouseholdProfile,
  NeighborhoodPost,
  RoutineCardItem,
} from '../types/airwise';

export const AIR_ZONES: AirZone[] = [
  {
    id: 'slc-84102',
    name: 'Salt Lake Valley',
    zip: '84102',
    aqi: 168,
    aqiLabel: 'AQI 168 · Unhealthy',
    severity: 'warning',
    pm25: 142,
    inversionNote: 'Cold inversion holds until 3:00 PM',
    breakWindow: '3:00 PM – 4:15 PM',
    hourlyForecast: [
      { hour: '7 AM', pm25: 128 },
      { hour: '9 AM', pm25: 142 },
      { hour: '11 AM', pm25: 149 },
      { hour: '1 PM', pm25: 131 },
      { hour: '3 PM', pm25: 58, isBreakWindow: true },
      { hour: '5 PM', pm25: 84 },
      { hour: '7 PM', pm25: 118 },
      { hour: '9 PM', pm25: 136 },
    ],
  },
  {
    id: 'sugarhouse-84106',
    name: 'Sugar House',
    zip: '84106',
    aqi: 151,
    aqiLabel: 'AQI 151 · Unhealthy',
    severity: 'warning',
    pm25: 116,
    inversionNote: 'Thermal cap eases around 2:30 PM',
    breakWindow: '2:30 PM – 4:00 PM',
    hourlyForecast: [
      { hour: '7 AM', pm25: 108 },
      { hour: '9 AM', pm25: 116 },
      { hour: '11 AM', pm25: 121 },
      { hour: '1 PM', pm25: 102 },
      { hour: '3 PM', pm25: 46, isBreakWindow: true },
      { hour: '5 PM', pm25: 72 },
      { hour: '7 PM', pm25: 98 },
      { hour: '9 PM', pm25: 112 },
    ],
  },
  {
    id: 'foothills-84108',
    name: 'East Bench Foothills',
    zip: '84108',
    aqi: 94,
    aqiLabel: 'AQI 94 · Moderate',
    severity: 'moderate',
    pm25: 48,
    inversionNote: 'Above valley haze layer after 11:30 AM',
    breakWindow: '12:00 PM – 4:30 PM',
    hourlyForecast: [
      { hour: '7 AM', pm25: 56 },
      { hour: '9 AM', pm25: 48 },
      { hour: '11 AM', pm25: 41 },
      { hour: '1 PM', pm25: 29, isBreakWindow: true },
      { hour: '3 PM', pm25: 24, isBreakWindow: true },
      { hour: '5 PM', pm25: 38 },
      { hour: '7 PM', pm25: 52 },
      { hour: '9 PM', pm25: 58 },
    ],
  },
];

export const HOUSEHOLD_PROFILES: HouseholdProfile[] = [
  {
    id: 'kids-asthma',
    label: '2 Kids · Asthma sensitive',
    kidsCount: 2,
    sensitivity: 'Asthma sensitive',
  },
  {
    id: 'toddler-wfh',
    label: '1 Toddler · Work from home',
    kidsCount: 1,
    sensitivity: 'Developing lungs',
  },
  {
    id: 'elder-outdoor',
    label: 'Senior · Morning walker',
    kidsCount: 0,
    sensitivity: 'Cardio-respiratory',
  },
];

export const INITIAL_ROUTINES: RoutineCardItem[] = [
  {
    id: 'electric-shuttle',
    timeLabel: '7:45 AM',
    categoryLabel: 'Low-emission commute',
    category: 'commute',
    title: 'Electric school shuttle',
    impactBadge: '-58% PM2.5',
    summary:
      'Skip the 15-minute idling car line on 400 South. Walk 4 minutes to Stop B with KN95 masks.',
    explanation:
      'Idling in a cold-start car line spikes cabin PM2.5 up to 210 µg/m³. Taking the electric shuttle cuts 1.4 kg CO₂e and avoids 18 mg of soot inhalation for two kids.',
    footerMetric: '-1.4 kg CO₂e',
    co2Saved: 1.4,
    pmReduction: 58,
    active: true,
    defaultExpanded: true,
    source: 'curated',
  },
  {
    id: 'seal-hepa',
    timeLabel: '9:00 AM',
    categoryLabel: 'Indoor air hack',
    category: 'indoor',
    title: 'Seal slider & run HEPA',
    impactBadge: '-42 µg/m³',
    summary:
      'Tuck a rolled damp towel along the sliding door track and set HVAC fan to Recirculate until 3:00 PM.',
    explanation:
      'Blocking cold-draft infiltration drops indoor PM2.5 from 54 to 12 µg/m³ in 20 minutes while reducing furnace runtime by 14%.',
    footerMetric: '5 min setup',
    co2Saved: 0.3,
    pmReduction: 24,
    active: false,
    defaultExpanded: false,
    source: 'curated',
  },
  {
    id: 'air-fryer-dinner',
    timeLabel: '6:00 PM',
    categoryLabel: 'Clean dinner swap',
    category: 'evening',
    title: 'Air fryer over gas oven',
    impactBadge: '-38 ppb NO₂',
    summary:
      'With windows sealed for the evening smog spike, electric appliances prevent indoor nitrogen dioxide buildup.',
    explanation:
      'Gas burners release NO₂ and ultrafine particles into sealed rooms. Switching to electric prep keeps kitchen air within WHO safe thresholds.',
    footerMetric: '-0.8 kg CO₂e',
    co2Saved: 0.8,
    pmReduction: 15,
    active: false,
    defaultExpanded: false,
    source: 'curated',
  },
];

export const INITIAL_HOME_AIR_CONTROLS: HomeAirControl[] = [
  {
    id: 'living-hepa',
    room: 'Living Room',
    actionTitle: 'HEPA purifier on Auto-High',
    detail: '240 CFM clean air delivery rate · MERV-13 pre-filter clean',
    pmDelta: 34,
    statusText: 'Active · 14 µg/m³',
    enabled: true,
  },
  {
    id: 'kids-corsi',
    room: 'Kids Bedroom',
    actionTitle: 'Corsi-Rosenthal MERV-13 cube',
    detail: 'Tape-sealed 20x20 box filter running low speed for sleep',
    pmDelta: 26,
    statusText: 'Active · 9 µg/m³',
    enabled: true,
  },
  {
    id: 'slider-seal',
    room: 'Patio Slider',
    actionTitle: 'Damp towel draft barrier',
    detail: 'Stops cold inversion seepage along bottom aluminum track',
    pmDelta: 18,
    statusText: 'Standby',
    enabled: false,
  },
  {
    id: 'hvac-recirc',
    room: 'Whole Home HVAC',
    actionTitle: 'Fan Recirculate + MERV-11',
    detail: 'Avoids pulling cold outdoor smog through intake damper',
    pmDelta: 22,
    statusText: 'Active · Recirculating',
    enabled: true,
  },
];

export const INITIAL_COMMUNITY_CIRCLES: CommunityCircle[] = [
  {
    id: 'elm-ev-carpool',
    name: 'Elm St EV Carpool Circle',
    route: '3 neighbors sharing rides to Lincoln Elem',
    neighborsCount: 3,
    openSeats: 1,
    joined: false,
    departureTime: '7:40 AM',
    vehicleNote: 'Zero-tailpipe EV · Booster seats ready',
  },
  {
    id: 'ninth-walking-bus',
    name: '9th & 9th Masked Walk Pool',
    route: '4 families walking north trail to Bryant Middle',
    neighborsCount: 4,
    openSeats: 3,
    joined: true,
    departureTime: '7:55 AM',
    vehicleNote: 'Adult-led · Spare KN95 kids masks in pack',
  },
  {
    id: 'liberty-air-coop',
    name: 'Liberty Park Filter Co-op',
    route: 'Bulk MERV-13 4-pack split for Corsi boxes',
    neighborsCount: 6,
    openSeats: 2,
    joined: false,
    departureTime: '5:30 PM pickup',
    vehicleNote: '$14/filter group rate · 2 filters unclaimed',
  },
];

export const INITIAL_COMMUNITY_POSTS: NeighborhoodPost[] = [
  {
    id: 'post-1',
    author: 'Maya R.',
    neighborhood: '84102 · Elm St',
    timeAgo: '18m ago',
    message:
      '400 South idling line backed up past 700 E at 7:50 AM. Shuttle Stop B had zero wait and heated seats.',
    metricTag: '-1.4 kg CO₂e saved',
  },
  {
    id: 'post-2',
    author: 'David T.',
    neighborhood: '84102 · 300 S',
    timeAgo: '1h ago',
    message:
      'PurpleAir on my porch dropped below 50 µg/m³ briefly around 3:10 PM yesterday—cross-ventilated upstairs for 15 mins.',
    metricTag: '3:10 PM break',
  },
];

export const SUGGESTED_PROMPTS = [
  {
    label: 'Best time to air out?',
    prompt: 'When is the safest 20-minute window to air out bedrooms today?',
  },
  {
    label: 'DIY box fan filter?',
    prompt: "How do I build a $60 Corsi-Rosenthal box filter for the kids' room?",
  },
  {
    label: 'Recess & asthma check',
    prompt: 'Should kids stay indoors for PE and recess at AQI 168 today?',
  },
];
