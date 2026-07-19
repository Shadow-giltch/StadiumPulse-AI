"use client";

import React, { useState } from "react";
import { Navigation, MapPin, Compass, AlertCircle, RefreshCw, CheckCircle2 } from "lucide-react";

interface StadiumMapProps {
  highContrast?: boolean;
}

export function StadiumMap({ highContrast }: StadiumMapProps) {
  const [startPoint, setStartPoint] = useState("parking-lot-a");
  const [endPoint, setEndPoint] = useState("Gate A");
  const [isWheelchair, setIsWheelchair] = useState(false);
  const [routingResult, setRoutingResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedConcourseZone, setSelectedConcourseZone] = useState<string | null>(null);

  const concourseZones = [
    { id: "gate-a", name: "Gate A & Section 101-110", type: "gate", color: "fill-teal-500/20 stroke-teal-500" },
    { id: "gate-b", name: "Gate B & Section 111-120", type: "gate", color: "fill-emerald-500/20 stroke-emerald-500" },
    { id: "gate-c", name: "Gate C & Section 121-130", type: "gate", color: "fill-sky-500/20 stroke-sky-500" },
    { id: "gate-d", name: "Gate D & Section 131-140", type: "gate", color: "fill-indigo-500/20 stroke-indigo-500" },
    { id: "restroom-1", name: "Accessible Restroom (East Sector)", type: "restroom", color: "fill-pink-500/20 stroke-pink-500" },
    { id: "restroom-2", name: "Accessible Restroom (West Sector)", type: "restroom", color: "fill-pink-500/20 stroke-pink-500" },
    { id: "medical", name: "Stadium First Aid & Medical Station", type: "medical", color: "fill-red-500/20 stroke-red-500" },
    { id: "food", name: "World Cup Sponsor Food Court", type: "food", color: "fill-amber-500/20 stroke-amber-500" },
  ];

  const handleRoutePlanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let startLabel = "North Parking Lot A";
      if (startPoint === "parking-lot-b") startLabel = "East Parking Lot B";
      if (startPoint === "metro") startLabel = "Precinct Metro Station";

      const res = await fetch("/api/route/directions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: startLabel,
          end: endPoint,
          accessibility: isWheelchair,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setRoutingResult(data.route);
      } else {
        throw new Error("Failed to get routing data");
      }
    } catch (err) {
      console.error(err);
      // Fallback
      setRoutingResult({
        name: "Standard Fallback Route to " + endPoint,
        distance: "0.50 km",
        duration: "7 mins",
        accessibleDuration: "10 mins",
        steps: [
          "Exit current location.",
          "Follow the physical event signage pointing to " + endPoint + ".",
          "Proceed straight through the safety gate check."
        ],
        accessibleSteps: [
          "Exit current location via step-free walkway.",
          "Follow the priority mobility signage to " + endPoint + ".",
          "Enter through the accessible wide-gate lane."
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-12 gap-6">
      {/* Wayfinding Custom SVG Map */}
      <div className={`md:col-span-7 p-5 rounded-2xl border flex flex-col justify-between ${
        highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-white border-slate-200 shadow-sm"
      }`}>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Compass className="h-4 w-4 text-teal-600" />
              Interactive Concourse Wayfinder (Indoor Map)
            </h3>
            <span className="text-[10px] bg-teal-50 text-teal-700 border border-teal-200 px-2 py-0.5 rounded font-mono font-medium">
              SVG Concourse Map
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Interactive stadium zones. Hover or click regions on the map to display facilities, seating sections, and accessible gates.
          </p>

          {/* Custom SVG Concourse Map */}
          <div className="relative border border-slate-200 rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center p-4">
            <svg
              viewBox="0 0 500 500"
              className="w-full h-auto max-w-[400px] object-contain transition-all"
              aria-label="Interactive Stadium Concourse Map"
            >
              {/* Outer boundary stadium shape */}
              <circle cx="250" cy="250" r="230" className="fill-slate-800 stroke-slate-700 stroke-[4]" />
              <circle cx="250" cy="250" r="160" className="fill-slate-900 stroke-slate-800 stroke-[2]" />

              {/* Pitch/Field center */}
              <rect x="180" y="150" width="140" height="200" rx="4" className="fill-emerald-800/80 stroke-emerald-600 stroke-[2]" />
              <circle cx="250" cy="250" r="30" className="fill-none stroke-emerald-600/60 stroke-[1.5]" />
              <line x1="180" y1="250" x2="320" y2="250" className="stroke-emerald-600/60 stroke-[1.5]" />

              {/* Concourse regions */}
              {/* Gate A Top Left */}
              <path
                d="M 60,180 A 210,210 0 0,1 180,60 L 200,100 A 150,150 0 0,0 100,190 Z"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "gate-a" ? "fill-teal-500/40 stroke-teal-400" : "fill-teal-500/10 stroke-teal-600/50 hover:fill-teal-500/20"
                }`}
                onClick={() => setSelectedConcourseZone("gate-a")}
                tabIndex={0}
                role="button"
                aria-label="Select Gate A & Section 101-110"
                aria-pressed={selectedConcourseZone === "gate-a"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("gate-a");
                  }
                }}
              />
              <text x="100" y="110" className="fill-teal-400 text-[10px] font-bold pointer-events-none">Gate A</text>

              {/* Gate B Top Right */}
              <path
                d="M 320,60 A 210,210 0 0,1 440,180 L 400,190 A 150,150 0 0,0 300,100 Z"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "gate-b" ? "fill-emerald-500/40 stroke-emerald-400" : "fill-emerald-500/10 stroke-emerald-600/50 hover:fill-emerald-500/20"
                }`}
                onClick={() => setSelectedConcourseZone("gate-b")}
                tabIndex={0}
                role="button"
                aria-label="Select Gate B & Section 111-120"
                aria-pressed={selectedConcourseZone === "gate-b"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("gate-b");
                  }
                }}
              />
              <text x="370" y="110" className="fill-emerald-400 text-[10px] font-bold pointer-events-none">Gate B</text>

              {/* Gate C Bottom Right */}
              <path
                d="M 440,320 A 210,210 0 0,1 320,440 L 300,400 A 150,150 0 0,0 400,310 Z"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "gate-c" ? "fill-sky-500/40 stroke-sky-400" : "fill-sky-500/10 stroke-sky-600/50 hover:fill-sky-500/20"
                }`}
                onClick={() => setSelectedConcourseZone("gate-c")}
                tabIndex={0}
                role="button"
                aria-label="Select Gate C & Section 121-130"
                aria-pressed={selectedConcourseZone === "gate-c"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("gate-c");
                  }
                }}
              />
              <text x="370" y="400" className="fill-sky-400 text-[10px] font-bold pointer-events-none">Gate C</text>

              {/* Gate D Bottom Left */}
              <path
                d="M 180,440 A 210,210 0 0,1 60,320 L 100,310 A 150,150 0 0,0 200,400 Z"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "gate-d" ? "fill-indigo-500/40 stroke-indigo-400" : "fill-indigo-500/10 stroke-indigo-600/50 hover:fill-indigo-500/20"
                }`}
                onClick={() => setSelectedConcourseZone("gate-d")}
                tabIndex={0}
                role="button"
                aria-label="Select Gate D & Section 131-140"
                aria-pressed={selectedConcourseZone === "gate-d"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("gate-d");
                  }
                }}
              />
              <text x="100" y="400" className="fill-indigo-400 text-[10px] font-bold pointer-events-none">Gate D</text>

              {/* Facilities as interactive circles */}
              {/* Restroom 1 */}
              <circle
                cx="140"
                cy="250"
                r="14"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "restroom-1" ? "fill-pink-500/55 stroke-pink-400" : "fill-pink-500/20 stroke-pink-500/80 hover:fill-pink-500/30"
                }`}
                onClick={() => setSelectedConcourseZone("restroom-1")}
                tabIndex={0}
                role="button"
                aria-label="Select Accessible Restroom (East Sector)"
                aria-pressed={selectedConcourseZone === "restroom-1"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("restroom-1");
                  }
                }}
              />
              <text x="133" y="253" className="fill-pink-400 text-[8px] font-bold pointer-events-none">WC</text>

              {/* Restroom 2 */}
              <circle
                cx="360"
                cy="250"
                r="14"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "restroom-2" ? "fill-pink-500/55 stroke-pink-400" : "fill-pink-500/20 stroke-pink-500/80 hover:fill-pink-500/30"
                }`}
                onClick={() => setSelectedConcourseZone("restroom-2")}
                tabIndex={0}
                role="button"
                aria-label="Select Accessible Restroom (West Sector)"
                aria-pressed={selectedConcourseZone === "restroom-2"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("restroom-2");
                  }
                }}
              />
              <text x="353" y="253" className="fill-pink-400 text-[8px] font-bold pointer-events-none">WC</text>

              {/* Medical Aid */}
              <circle
                cx="250"
                cy="100"
                r="14"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "medical" ? "fill-red-500/55 stroke-red-400" : "fill-red-500/20 stroke-red-500/80 hover:fill-red-500/30"
                }`}
                onClick={() => setSelectedConcourseZone("medical")}
                tabIndex={0}
                role="button"
                aria-label="Select Stadium First Aid & Medical Station"
                aria-pressed={selectedConcourseZone === "medical"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("medical");
                  }
                }}
              />
              <text x="246" y="103" className="fill-red-400 text-[10px] font-bold pointer-events-none">+</text>

              {/* Food Court */}
              <circle
                cx="250"
                cy="400"
                r="14"
                className={`transition-colors cursor-pointer stroke-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                  selectedConcourseZone === "food" ? "fill-amber-500/55 stroke-amber-400" : "fill-amber-500/20 stroke-amber-500/80 hover:fill-amber-500/30"
                }`}
                onClick={() => setSelectedConcourseZone("food")}
                tabIndex={0}
                role="button"
                aria-label="Select World Cup Sponsor Food Court"
                aria-pressed={selectedConcourseZone === "food"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedConcourseZone("food");
                  }
                }}
              />
              <text x="244" y="403" className="fill-amber-400 text-[8px] font-bold pointer-events-none">F&B</text>
            </svg>
          </div>
        </div>

        {/* Selected Area Info */}
        <div className="mt-4 p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Selected Concourse Area</span>
            <span className="text-xs font-bold text-slate-800">
              {selectedConcourseZone
                ? concourseZones.find((z) => z.id === selectedConcourseZone)?.name
                : "None (Click or focus and press Enter/Space on map regions)"}
            </span>
          </div>
          {selectedConcourseZone && (
            <button
              onClick={() => setSelectedConcourseZone(null)}
              className="text-[10px] font-bold text-red-500 hover:underline focus:outline-none focus:ring-2 focus:ring-red-500 rounded px-1.5 py-0.5"
              aria-label="Clear selected concourse zone"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Outdoor Navigation Route Planner */}
      <div className={`md:col-span-5 p-5 rounded-2xl border flex flex-col justify-between ${
        highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-white border-slate-200 shadow-sm"
      }`}>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
            <Navigation className="h-4 w-4 text-teal-600" aria-hidden="true" />
            Outdoor Precinct Route Planner (Google Maps)
          </h3>

          <form onSubmit={handleRoutePlanner} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="nav-start">
                Starting Location
              </label>
              <select
                id="nav-start"
                value={startPoint}
                onChange={(e) => setStartPoint(e.target.value)}
                className="w-full text-xs rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 text-slate-700 font-bold"
              >
                <option value="parking-lot-a">North Parking Lot A</option>
                <option value="parking-lot-b">East Parking Lot B</option>
                <option value="metro">Precinct Metro Station</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="nav-end">
                Target Stadium Gate
              </label>
              <select
                id="nav-end"
                value={endPoint}
                onChange={(e) => setEndPoint(e.target.value)}
                className="w-full text-xs rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 text-slate-700 font-bold"
              >
                <option value="Gate A">Gate A (Main Gate)</option>
                <option value="Gate B">Gate B (East Corridor)</option>
                <option value="Gate C">Gate C (South Corridor)</option>
                <option value="Gate D">Gate D (West Corridor)</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
              <label htmlFor="accessibility-route-checkbox" className="text-xs font-bold text-slate-700 cursor-pointer">
                Wheelchair-Accessible Route
              </label>
              <input
                id="accessibility-route-checkbox"
                type="checkbox"
                checked={isWheelchair}
                onChange={(e) => setIsWheelchair(e.target.checked)}
                className="h-4 w-4 rounded text-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 border-slate-300 cursor-pointer"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-800 text-white font-bold rounded-lg text-xs transition-colors shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Calculating optimal steps...
                </>
              ) : (
                "Compute Outdoor Route"
              )}
            </button>
          </form>

          {/* Path Steps Results Output */}
          {routingResult && (
            <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-teal-600">Route Calculated</span>
                <span className="font-mono text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border">
                  {routingResult.source || "Precinct Telemetry"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg">
                  <span className="text-[10px] text-slate-400 block">Precinct Distance</span>
                  <span className="text-xs font-bold text-slate-800">{routingResult.distance}</span>
                </div>
                <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg">
                  <span className="text-[10px] text-slate-400 block">Est. Walking Time</span>
                  <span className="text-xs font-bold text-slate-800">
                    {isWheelchair ? routingResult.accessibleDuration : routingResult.duration}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Directions Checklist</span>
                <ol className="text-xs space-y-1.5 text-slate-700 pl-4 list-decimal font-medium">
                  {(isWheelchair ? routingResult.accessibleSteps : routingResult.steps).map((step: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-[10px] text-slate-400 font-medium">
          <CheckCircle2 className="h-3.5 w-3.5 text-teal-500 shrink-0" aria-hidden="true" />
          <span>Wheelchair-accessible filter adjusts slopes, step-free access checkpoints, and accessible doors.</span>
        </div>
      </div>
    </div>
  );
}
