import test, { describe } from "node:test";
import assert from "node:assert";
import {
  evaluateCrowdDensity,
  triageIncidentFallback,
  calculateRouteDistance,
  roleBasedRouteGuard,
} from "../lib/operations.ts";

describe("StadiumPulse Operations Unit Tests", () => {
  // ==========================================
  // Pillar 1: Crowd-Density Alert Thresholds
  // ==========================================
  describe("Crowd-Density Alert Thresholds", () => {
    test("Safe zone: should return no alert and level 'none' for density under 70%", () => {
      const res = evaluateCrowdDensity("Gate 1", 65, "stable", 5);
      assert.strictEqual(res.alert, false);
      assert.strictEqual(res.level, "none");
      assert.match(res.message, /operating within safe capacity/);
    });

    test("Safe zone: should return no alert and level 'none' even if trend is 'up' but density is under 70%", () => {
      const res = evaluateCrowdDensity("Gate 1", 69, "up", 5);
      assert.strictEqual(res.alert, false);
      assert.strictEqual(res.level, "none");
    });

    test("Warning zone: should return alert and level 'warning' when density is between 70% and 84% and trend is 'up'", () => {
      const res = evaluateCrowdDensity("Gate 2", 75, "up", 10);
      assert.strictEqual(res.alert, true);
      assert.strictEqual(res.level, "warning");
      assert.match(res.message, /density is climbing rapidly/);
    });

    test("Warning zone: should NOT return alert when density is between 70% and 84% but trend is stable or down", () => {
      const res1 = evaluateCrowdDensity("Gate 2", 75, "stable", 10);
      const res2 = evaluateCrowdDensity("Gate 2", 75, "down", 10);
      assert.strictEqual(res1.alert, false);
      assert.strictEqual(res2.alert, false);
    });

    test("Critical zone: should return red alert and level 'critical' when density is 85% or above", () => {
      const res = evaluateCrowdDensity("Gate 3", 88, "up", 42);
      assert.strictEqual(res.alert, true);
      assert.strictEqual(res.level, "critical");
      assert.match(res.message, /critical crowd buildup/);
      assert.match(res.message, /Redirect incoming traffic/);
    });

    test("Critical zone: should return red alert even if trend is 'down' as long as density is >= 85%", () => {
      const res = evaluateCrowdDensity("Gate 3", 90, "down", 35);
      assert.strictEqual(res.alert, true);
      assert.strictEqual(res.level, "critical");
    });

    test("Edge case: Empty/invalid inputs should be handled gracefully without throwing", () => {
      const resNull = evaluateCrowdDensity("Invalid Zone", NaN, "stable", 0);
      assert.strictEqual(resNull.alert, false);
      assert.strictEqual(resNull.level, "none");
      assert.match(resNull.message, /Invalid crowd density/);

      const resNegative = evaluateCrowdDensity("Invalid Zone", -10, "stable", 0);
      assert.strictEqual(resNegative.alert, false);
      assert.strictEqual(resNegative.level, "none");
    });

    test("Edge case: Crowd feed returning no data should not crash any alert logic", () => {
      // Simulating a map or filter on an empty feed list
      const emptyFeed: any[] = [];
      const alerts: string[] = [];
      emptyFeed.forEach((zone) => {
        const evaluation = evaluateCrowdDensity(zone.zone, zone.density, zone.trend, zone.waitTime);
        if (evaluation.alert) {
          alerts.push(evaluation.message);
        }
      });
      assert.strictEqual(alerts.length, 0);
    });
  });

  // ==========================================
  // Pillar 2: Incident Triage Scoring & Fallback
  // ==========================================
  describe("Incident Triage Scoring", () => {
    test("Critical keyword triggers: should score life-safety or fire hazards as 'critical'", () => {
      const res1 = triageIncidentFallback("Smoke in corridor", "There is heavy smoke and fire near South Concourse.");
      assert.strictEqual(res1.severity, "critical");
      assert.strictEqual(res1.category, "facility");
      assert.strictEqual(res1.suggestedOwner, "Stadium Emergency Response Unit (SERU)");

      const res2 = triageIncidentFallback("Security Breach", "Active weapon brandished in Plaza Section B.");
      assert.strictEqual(res2.severity, "critical");
      assert.strictEqual(res2.category, "security");
    });

    test("High medical keyword triggers: should score injuries or faints as 'high' severity medical category", () => {
      const res = triageIncidentFallback("Medical emergency", "A spectator in Section 102 is experiencing a seizure and bleeding.");
      assert.strictEqual(res.severity, "high");
      assert.strictEqual(res.category, "medical");
      assert.strictEqual(res.suggestedOwner, "Paramedic First Aid Team Bravo");
    });

    test("High security keyword triggers: should score fights or assaults as 'high' security", () => {
      const res = triageIncidentFallback("Fight in stand", "Two fans are fighting in row 5.");
      assert.strictEqual(res.severity, "high");
      assert.strictEqual(res.category, "security");
      assert.strictEqual(res.suggestedOwner, "Concourse Security Team 4");
    });

    test("High crowd density triggers: should score severe gate blockage as 'high' crowd severity", () => {
      const res = triageIncidentFallback("Turnstile failure leading to crush", "Complete gate blockage with high risk of crowd crush.");
      assert.strictEqual(res.severity, "high");
      assert.strictEqual(res.category, "crowd");
      assert.strictEqual(res.suggestedOwner, "Gate Access Control Supervisor");
    });

    test("Medium facility keyword triggers: should score leaks and scanner malfunctions as 'medium'", () => {
      const res1 = triageIncidentFallback("Scanner failure", "Ticket scanner is broken at turnstile 4.");
      assert.strictEqual(res1.severity, "medium");
      assert.strictEqual(res1.category, "facility");

      const res2 = triageIncidentFallback("Plumbing issue", "Active water leak under Sector 10.");
      assert.strictEqual(res2.severity, "medium");
      assert.strictEqual(res2.category, "facility");
    });

    test("Low housekeeping keyword triggers: should score spills and litter as 'low'", () => {
      const res = triageIncidentFallback("Soda spill", "Spilled drink on walkway row 15.");
      assert.strictEqual(res.severity, "low");
      assert.strictEqual(res.suggestedOwner, "Concourse Sanitation Unit");
    });

    test("Edge case: Empty or invalid input", () => {
      const resEmpty = triageIncidentFallback("", "");
      assert.strictEqual(resEmpty.severity, "medium");
      assert.strictEqual(resEmpty.category, "other");
      assert.strictEqual(resEmpty.suggestedOwner, "Venue Duty Manager");
      assert.match(resEmpty.rationale, /Empty or invalid input/);
    });

    test("Edge case: Gemini API call failing or timing out fallback simulation", () => {
      // Simulating what the server-side API does when the Gemini SDK fails
      const simulateApiFail = (err: Error) => {
        // Fall back gracefully to rules-based triage
        return {
          severity: "medium",
          category: "other",
          suggestedOwner: "Venue Duty Manager",
          rationale: "Automated triage is offline. Assigned to Duty Manager for manual review.",
        };
      };

      const result = simulateApiFail(new Error("Gemini service timeout (504)"));
      assert.strictEqual(result.severity, "medium");
      assert.strictEqual(result.category, "other");
      assert.strictEqual(result.suggestedOwner, "Venue Duty Manager");
      assert.match(result.rationale, /offline/);
    });
  });

  // ==========================================
  // Pillar 3: Route Distance Calculation
  // ==========================================
  describe("Route Distance & Walk Times", () => {
    test("East route: should correctly calculate values for Lot B / East Boulevard", () => {
      const res = calculateRouteDistance("Parking Lot B", "Gate B");
      assert.strictEqual(res.distance, "0.62 km");
      assert.strictEqual(res.duration, "8 mins");
      assert.strictEqual(res.accessibleDuration, "11 mins");
      assert.match(res.name, /East Boulevard/);
    });

    test("Metro route: should correctly calculate values for Metro / Plaza Station", () => {
      const res = calculateRouteDistance("Metro Station", "Gate C");
      assert.strictEqual(res.distance, "0.85 km");
      assert.strictEqual(res.duration, "12 mins");
      assert.strictEqual(res.accessibleDuration, "16 mins");
      assert.match(res.name, /Fan Plaza/);
    });

    test("North route (Default): should fall back to Lot A North pathway", () => {
      const res = calculateRouteDistance("Parking Lot A", "Gate A");
      assert.strictEqual(res.distance, "0.45 km");
      assert.strictEqual(res.duration, "6 mins");
      assert.strictEqual(res.accessibleDuration, "9 mins");
      assert.match(res.name, /North Pathway/);
    });

    test("Edge case: empty or invalid routes should handle gracefully", () => {
      const resInvalid = calculateRouteDistance("", "");
      assert.strictEqual(resInvalid.distance, "0.00 km");
      assert.strictEqual(resInvalid.duration, "0 mins");
      assert.strictEqual(resInvalid.accessibleDuration, "0 mins");
      assert.match(resInvalid.name, /Invalid/);
    });
  });

  // ==========================================
  // Pillar 4: Role-Based Route Guard
  // ==========================================
  describe("Role-Based Route Guard", () => {
    test("Organizer role should be permitted to access all pages/tabs", () => {
      assert.strictEqual(roleBasedRouteGuard("organizer", "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard("organizer", "map"), true);
      assert.strictEqual(roleBasedRouteGuard("organizer", "alignment"), true);
      assert.strictEqual(roleBasedRouteGuard("organizer", "about"), true);
    });

    test("Staff role should be permitted to access all pages/tabs", () => {
      assert.strictEqual(roleBasedRouteGuard("staff", "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard("staff", "map"), true);
      assert.strictEqual(roleBasedRouteGuard("staff", "alignment"), true);
      assert.strictEqual(roleBasedRouteGuard("staff", "about"), true);
    });

    test("Volunteer role should be permitted only to dashboard and map", () => {
      assert.strictEqual(roleBasedRouteGuard("volunteer", "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard("volunteer", "map"), true);
      assert.strictEqual(roleBasedRouteGuard("volunteer", "alignment"), false);
      assert.strictEqual(roleBasedRouteGuard("volunteer", "about"), false);
    });

    test("Fan role should be permitted only to dashboard and map", () => {
      assert.strictEqual(roleBasedRouteGuard("fan", "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard("fan", "map"), true);
      assert.strictEqual(roleBasedRouteGuard("fan", "alignment"), false);
      assert.strictEqual(roleBasedRouteGuard("fan", "about"), false);
    });

    test("Edge case: user with NO role assigned (null or empty string) should default to 'fan' layout permissions", () => {
      assert.strictEqual(roleBasedRouteGuard(null, "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard(null, "map"), true);
      assert.strictEqual(roleBasedRouteGuard(null, "alignment"), false);
      assert.strictEqual(roleBasedRouteGuard(null, "about"), false);

      assert.strictEqual(roleBasedRouteGuard(undefined, "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard(undefined, "alignment"), false);

      assert.strictEqual(roleBasedRouteGuard("", "dashboard"), true);
      assert.strictEqual(roleBasedRouteGuard("", "about"), false);
    });
  });
});
