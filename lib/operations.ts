/**
 * Pure, testable helper functions for StadiumPulse host-nation operations.
 */

export interface CrowdZone {
  id: string;
  zone: string;
  density: number;
  waitTime: number;
  trend: "up" | "down" | "stable";
}

/**
 * 1. Crowd Density Alert Threshold Logic
 * Calibrates against absolute WCAG crowd density limits.
 */
export function evaluateCrowdDensity(
  zone: string,
  density: number,
  trend: "up" | "down" | "stable",
  waitTime: number
): { alert: boolean; level: "none" | "warning" | "critical"; message: string } {
  if (density < 0 || isNaN(density)) {
    return {
      alert: false,
      level: "none",
      message: "Invalid crowd density signal.",
    };
  }

  if (density >= 85) {
    return {
      alert: true,
      level: "critical",
      message: `${zone} is experiencing critical crowd buildup at ${density}% capacity with wait times exceeding ${waitTime} minutes. Staff advice: Redirect incoming traffic towards alternative adjacent gates immediately.`,
    };
  }

  if (density >= 70 && trend === "up") {
    return {
      alert: true,
      level: "warning",
      message: `${zone} density is climbing rapidly (${density}%). Secondary security checkpoints should prepare to open to balance flow.`,
    };
  }

  return {
    alert: false,
    level: "none",
    message: `${zone} is operating within safe capacity limits (${density}%).`,
  };
}

/**
 * 2. Algorithmic Fallback Triage & Scoring
 * Rules-based incident scoring used when the Gemini API is offline, times out, or has empty inputs.
 */
export interface TriageResult {
  severity: "low" | "medium" | "high" | "critical";
  category: "security" | "medical" | "facility" | "crowd" | "other";
  suggestedOwner: string;
  rationale: string;
}

export function triageIncidentFallback(
  title: string,
  description: string
): TriageResult {
  const t = (title || "").toLowerCase().trim();
  const d = (description || "").toLowerCase().trim();

  if (!t && !d) {
    return {
      severity: "medium",
      category: "other",
      suggestedOwner: "Venue Duty Manager",
      rationale: "Empty or invalid input. Assigned to Duty Manager for manual review.",
    };
  }

  // Critical checks
  if (
    d.includes("fire") ||
    d.includes("smoke") ||
    d.includes("explosion") ||
    d.includes("active shooter") ||
    d.includes("weapon") ||
    d.includes("panic") ||
    d.includes("structural failure") ||
    t.includes("fire") ||
    t.includes("shooter")
  ) {
    return {
      severity: "critical",
      category: d.includes("fire") || d.includes("structural") ? "facility" : "security",
      suggestedOwner: "Stadium Emergency Response Unit (SERU)",
      rationale: "Critical hazard or danger to life detected. Immediate dispatch of Emergency Response.",
    };
  }

  // High checks
  if (
    d.includes("heart attack") ||
    d.includes("faint") ||
    d.includes("unconscious") ||
    d.includes("injury") ||
    d.includes("bleeding") ||
    d.includes("seizure") ||
    t.includes("medical")
  ) {
    return {
      severity: "high",
      category: "medical",
      suggestedOwner: "Paramedic First Aid Team Bravo",
      rationale: "Active medical emergency. Paramedics dispatched immediately.",
    };
  }

  if (
    d.includes("fight") ||
    d.includes("assault") ||
    d.includes("theft") ||
    d.includes("riot") ||
    t.includes("fight") ||
    t.includes("security")
  ) {
    return {
      severity: "high",
      category: "security",
      suggestedOwner: "Concourse Security Team 4",
      rationale: "Physical dispute or active security breach. Security dispatched.",
    };
  }

  if (
    d.includes("complete gate blockage") ||
    d.includes("crowd crush") ||
    d.includes("congested turnstiles") ||
    t.includes("stampede") ||
    t.includes("crowd")
  ) {
    return {
      severity: "high",
      category: "crowd",
      suggestedOwner: "Gate Access Control Supervisor",
      rationale: "High crowd congestion blocking stadium entry gates. Open auxiliary gates.",
    };
  }

  // Medium checks
  if (
    d.includes("leak") ||
    d.includes("flood") ||
    d.includes("power outage") ||
    d.includes("broken scanner") ||
    d.includes("scanner failure") ||
    t.includes("scanner") ||
    t.includes("broken")
  ) {
    return {
      severity: "medium",
      category: "facility",
      suggestedOwner: "Venue Technical Maintenance",
      rationale: "Technical or facility infrastructure malfunction. Assigned for repair.",
    };
  }

  if (
    d.includes("filled bin") ||
    d.includes("overflowing trash") ||
    d.includes("blocked stairs")
  ) {
    return {
      severity: "medium",
      category: "facility",
      suggestedOwner: "Concourse Sanitation Unit",
      rationale: "Debris/trash blocking thoroughfare. Scheduled for sanitization.",
    };
  }

  // Low checks
  if (
    d.includes("spilled") ||
    d.includes("spill") ||
    d.includes("litter") ||
    d.includes("glitch") ||
    t.includes("trash")
  ) {
    return {
      severity: "low",
      category: d.includes("glitch") ? "facility" : "other",
      suggestedOwner: "Concourse Sanitation Unit",
      rationale: "Minor housekeeping or low-urgency cosmetic report.",
    };
  }

  // Default fallback
  return {
    severity: "medium",
    category: "other",
    suggestedOwner: "Venue Duty Manager",
    rationale: "Automated triage completed. Assigned to Duty Manager for standard review.",
  };
}

/**
 * 3. Route Distance Calculation Logic
 * Determines mock distance & walking durations for standard stadium paths.
 */
export interface RoutingResult {
  name: string;
  distance: string;
  duration: string;
  accessibleDuration: string;
  steps: string[];
  accessibleSteps: string[];
}

export function calculateRouteDistance(
  start: string,
  end: string
): RoutingResult {
  const s = (start || "").toLowerCase().trim();
  const e = (end || "").toLowerCase().trim();

  if (!s || !e) {
    return {
      name: "Invalid Route Selection",
      distance: "0.00 km",
      duration: "0 mins",
      accessibleDuration: "0 mins",
      steps: ["Please provide valid start and end points."],
      accessibleSteps: ["Please provide valid start and end points."],
    };
  }

  // Determine path base
  if (s.includes("b") || s.includes("east") || e.includes("b")) {
    return {
      name: `Directions: ${start} to ${end} (via East Boulevard)`,
      distance: "0.62 km",
      duration: "8 mins",
      accessibleDuration: "11 mins",
      steps: [
        "Exit starting location near shuttle shelter.",
        "Proceed along East Boulevard toward Gate B.",
        "Arrive at Gate B (East Concourse Entrance).",
      ],
      accessibleSteps: [
        "Exit starting location near shuttle drop-off (ADA spaces).",
        "Proceed along East Boulevard (flat concrete with curb-cuts).",
        "Arrive at Gate B via dedicated accessible ramp.",
      ],
    };
  }

  if (s.includes("metro") || s.includes("train") || s.includes("rail") || s.includes("station")) {
    return {
      name: `Directions: ${start} to ${end} (via Fan Plaza)`,
      distance: "0.85 km",
      duration: "12 mins",
      accessibleDuration: "16 mins",
      steps: [
        "Exit station down Fan Plaza.",
        "Walk past the sponsor exhibits.",
        "Arrive at Gate C (South Concourse Entrance).",
      ],
      accessibleSteps: [
        "Take station elevator to Fan Plaza.",
        "Follow flat paved walkway past sponsor exhibits.",
        "Arrive at Gate C via step-free ADA lane.",
      ],
    };
  }

  // Default standard: Parking Lot A
  return {
    name: `Directions: ${start} to ${end} (via North Pathway)`,
    distance: "0.45 km",
    duration: "6 mins",
    accessibleDuration: "9 mins",
    steps: [
      "Exit Parking Lot A near Sector Row 24.",
      "Head east toward Security Checkpoint 1.",
      "Arrive at Gate A (Main Entrance).",
    ],
    accessibleSteps: [
      "Exit Parking Lot A near Row 1 (ADA designated spaces).",
      "Head east along wide sidewalk without curbs.",
      "Arrive at Gate A via the dedicated step-free entrance.",
    ],
  };
}

/**
 * 4. Role-Based Route Guard Logic
 * Verifies if the specified role is permitted to view/access particular paths, pages, or features.
 */
export function roleBasedRouteGuard(
  role: string | null | undefined,
  targetTab: string
): boolean {
  // Normalize user's role. If no role is assigned (null or empty string), default to "fan"
  const activeRole = (role || "").toLowerCase().trim() || "fan";
  const normalizedTab = (targetTab || "").toLowerCase().trim();

  // "fan" and "volunteer" can only view "dashboard" or "map".
  // "staff" and "organizer" have access to everything: "dashboard", "map", "alignment", "about".
  if (activeRole === "organizer" || activeRole === "staff") {
    return true;
  }

  if (activeRole === "volunteer" || activeRole === "fan") {
    // Only permit dashboard and map
    return normalizedTab === "dashboard" || normalizedTab === "map";
  }

  return false;
}
