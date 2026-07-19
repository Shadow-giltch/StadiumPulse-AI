export interface CrowdReading {
  id: string;
  zone: string;
  density: number; // percentage (0-100%)
  waitTime: number; // minutes
  trend: "up" | "down" | "stable";
}

export interface TransitStatus {
  id: string;
  mode: "Metro Rail" | "Express Shuttle" | "Park & Ride Bus" | "Ride Share";
  route: string;
  schedule: string;
  delayMinutes: number;
  status: "On Time" | "Delayed" | "Suspended";
}

export interface SmartBin {
  id: string;
  location: string;
  fillLevel: number; // percentage (0-100%)
  type: "Recycling" | "Compost" | "Landfill";
}

export interface IncidentReport {
  id: string;
  title: string;
  description: string;
  zone: string;
  reportedBy: string;
  reporterName: string;
  reporterRole: "volunteer" | "staff" | "organizer";
  severity: "low" | "medium" | "high" | "critical";
  category: "security" | "medical" | "facility" | "crowd" | "other";
  status: "reported" | "in-progress" | "resolved";
  assignedTo?: string;
  createdAt: string;
  aiSeverity?: string;
  aiCategory?: string;
  aiSuggestedOwner?: string;
  aiRationale?: string;
}

export interface WeatherStatus {
  temp: number; // Fahrenheit
  condition: string;
  windSpeed: number; // mph
  humidity: number; // %
}

// Initial realistic simulated data
export const INITIAL_ZONES: CrowdReading[] = [
  { id: "zone-1", zone: "Gate 1 (North Entrance)", density: 42, waitTime: 8, trend: "stable" },
  { id: "zone-2", zone: "Gate 2 (East Entrance)", density: 68, waitTime: 18, trend: "up" },
  { id: "zone-3", zone: "Gate 3 (South Entrance)", density: 92, waitTime: 42, trend: "up" },
  { id: "zone-4", zone: "Gate 4 (West Entrance)", density: 55, waitTime: 14, trend: "down" },
  { id: "zone-5", zone: "Concourse East (Level 1)", density: 78, waitTime: 0, trend: "up" },
  { id: "zone-6", zone: "Concourse West (Level 2)", density: 31, waitTime: 0, trend: "stable" },
  { id: "zone-7", zone: "Sponsor Plaza Plaza", density: 84, waitTime: 0, trend: "stable" },
];

export const INITIAL_TRANSIT: TransitStatus[] = [
  { id: "transit-1", mode: "Metro Rail", route: "Line World Cup (Plaza Terminal)", schedule: "Every 5 mins", delayMinutes: 4, status: "On Time" },
  { id: "transit-2", mode: "Express Shuttle", route: "Hub Parking B to South Terminal", schedule: "Every 10 mins", delayMinutes: 15, status: "Delayed" },
  { id: "transit-3", mode: "Park & Ride Bus", route: "Lot C Satellite Parking Express", schedule: "Every 12 mins", delayMinutes: 0, status: "On Time" },
  { id: "transit-4", mode: "Ride Share", route: "Dedicated Zone Row E1", schedule: "On-demand", delayMinutes: 8, status: "Delayed" },
];

export const INITIAL_BINS: SmartBin[] = [
  { id: "bin-1", location: "Gate 1 Plaza", fillLevel: 45, type: "Recycling" },
  { id: "bin-2", location: "Gate 3 Entrance", fillLevel: 89, type: "Recycling" },
  { id: "bin-3", location: "Concourse Section 104", fillLevel: 94, type: "Compost" },
  { id: "bin-4", location: "Concourse Section 118", fillLevel: 12, type: "Landfill" },
  { id: "bin-5", location: "Gate 2 Corridor", fillLevel: 75, type: "Compost" },
  { id: "bin-6", location: "VIP Suites Floor", fillLevel: 32, type: "Recycling" },
];

export const INITIAL_INCIDENTS: IncidentReport[] = [
  {
    id: "inc-1",
    title: "Scanner error at Turnstile 12",
    description: "Ticket scanner RFID reader is displaying error 404, causing boarding line accumulation.",
    zone: "Gate 3 (South Entrance)",
    reportedBy: "demo-staff-uid",
    reporterName: "Staff Member",
    reporterRole: "staff",
    severity: "medium",
    category: "facility",
    status: "reported",
    assignedTo: "Gate 3 Access Coordinator",
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    aiSeverity: "medium",
    aiCategory: "facility",
    aiSuggestedOwner: "Gate Access Control Coordinator",
    aiRationale: "Turnstile scanner error restricts access and generates crowd accumulation, demanding prompt tech-logistics owner dispatch."
  },
  {
    id: "inc-2",
    title: "Minor beverage spill near section 114",
    description: "Spilled soda on concrete steps. Slip hazard for fans walking down.",
    zone: "Concourse East (Level 1)",
    reportedBy: "demo-volunteer-uid",
    reporterName: "Volunteer Volunteer",
    reporterRole: "volunteer",
    severity: "low",
    category: "facility",
    status: "in-progress",
    assignedTo: "Concourse Cleansing Unit",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    aiSeverity: "low",
    aiCategory: "facility",
    aiSuggestedOwner: "Sanitation Team East",
    aiRationale: "Standard liquid spill represents low structural severity but requires standard rapid cleanup to avoid slips."
  }
];

export const WEATHER: WeatherStatus = {
  temp: 74,
  condition: "Sunny & Pleasant",
  windSpeed: 8,
  humidity: 48
};
