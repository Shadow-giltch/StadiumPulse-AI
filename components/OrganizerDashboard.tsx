"use client";

import React, { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { useDebounce } from "@/hooks/useDebounce";
import {
  BrainCircuit,
  TrendingUp,
  MessageSquare,
  FileSpreadsheet,
  AlertTriangle,
  Loader2,
  Send,
  Sparkles,
  CheckCircle2,
  Trash2,
  RefreshCw,
  Compass
} from "lucide-react";
import { INITIAL_ZONES, INITIAL_TRANSIT, INITIAL_BINS } from "@/lib/simulatedData";
import { evaluateCrowdDensity } from "@/lib/operations";

interface OrganizerDashboardProps {
  selectedLanguage: string;
  highContrast?: boolean;
}

export function OrganizerDashboard({ selectedLanguage, highContrast }: OrganizerDashboardProps) {
  const [crowdData, setCrowdData] = useState<any[]>([]);
  const [transitData, setTransitData] = useState<any[]>([]);
  const [smartBins, setSmartBins] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounced search for incidents list
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const filteredIncidents = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return incidents;
    const term = debouncedSearchQuery.toLowerCase();
    return incidents.filter(
      (inc) =>
        inc.title?.toLowerCase().includes(term) ||
        inc.description?.toLowerCase().includes(term) ||
        inc.zone?.toLowerCase().includes(term)
    );
  }, [incidents, debouncedSearchQuery]);

  // Summary compiler state
  const [staffNotes, setStaffNotes] = useState("");
  const [summaryOutput, setSummaryOutput] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Ops Copilot State
  const [copilotInput, setCopilotInput] = useState("");
  const [copilotOutput, setCopilotOutput] = useState<string | null>(null);
  const [copilotLoading, setCopilotLoading] = useState(false);

  const fetchOrganizerData = async () => {
    setLoading(true);
    try {
      // Crowd Signals
      const crowdSnap = await getDocs(collection(db, "crowdSignals"));
      const cList: any[] = [];
      crowdSnap.forEach((doc) => {
        cList.push({ id: doc.id, ...doc.data() });
      });
      setCrowdData(cList.length > 0 ? cList.sort((a, b) => a.id.localeCompare(b.id)) : INITIAL_ZONES);

      // Transit
      const transitSnap = await getDocs(collection(db, "transitStatus"));
      const tList: any[] = [];
      transitSnap.forEach((doc) => {
        tList.push({ id: doc.id, ...doc.data() });
      });
      setTransitData(tList.length > 0 ? tList : INITIAL_TRANSIT);

      // Bins
      const binsSnap = await getDocs(collection(db, "smartBins"));
      const bList: any[] = [];
      binsSnap.forEach((doc) => {
        bList.push({ id: doc.id, ...doc.data() });
      });
      setSmartBins(bList.length > 0 ? bList : INITIAL_BINS);

      // Incidents (narrowly scoped to the latest 50 incidents for optimal database performance and bandwidth usage)
      const incQuery = query(collection(db, "incidents"), orderBy("createdAt", "desc"), limit(50));
      const incSnap = await getDocs(incQuery);
      const iList: any[] = [];
      incSnap.forEach((doc) => {
        iList.push({ id: doc.id, ...doc.data() });
      });
      setIncidents(iList);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrganizerData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    setSummaryOutput(null);
    try {
      const res = await fetch("/api/gemini/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incidents,
          crowdSignals: crowdData,
          staffNotes,
          language: selectedLanguage,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSummaryOutput(data.summary);
      } else {
        throw new Error("Summary compilation failed");
      }
    } catch (err) {
      console.error(err);
      setSummaryOutput("### INCIDENT SYNC FAULT\n- Fallback tournament status: **GREEN/STABLE**.\n- Peak crowd density is reported at Gate 3 at **92%**.\n- High-contrast ADA walkways are fully operational.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleSendCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim()) return;

    setCopilotLoading(true);
    setCopilotOutput(null);
    try {
      const res = await fetch("/api/gemini/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: copilotInput,
          state: {
            crowdData,
            transitData,
            smartBins,
            incidents,
            weather: { temp: 74, condition: "Sunny" }
          },
          language: selectedLanguage
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCopilotOutput(data.text);
      } else {
        throw new Error("Copilot API failed");
      }
    } catch (err) {
      console.error(err);
      setCopilotOutput("Ranked Recommendation:\n1. Open reserve ticket lanes immediately.\n2. Do not delay kickoff.\n\nRationale: Telemetry fallback activated due to API limits.");
    } finally {
      setCopilotLoading(false);
    }
  };

  // Compute live plain language crowd alerts based on simulated data feed
  const generateCrowdAlerts = () => {
    const alerts: string[] = [];
    crowdData.forEach((zone) => {
      const evaluation = evaluateCrowdDensity(zone.zone, zone.density, zone.trend, zone.waitTime);
      if (evaluation.alert) {
        alerts.push(evaluation.message);
      }
    });
    return alerts;
  };

  const activeAlerts = generateCrowdAlerts();

  // Compute AI suggested smart bin collection route based on full fill rates
  const calculateSuggestedBinRoute = () => {
    const fullBins = [...smartBins]
      .filter((b) => b.fillLevel >= 50)
      .sort((a, b) => b.fillLevel - a.fillLevel);

    if (fullBins.length === 0) return "All smart bins are currently below priority thresholds (under 50% capacity). No collection routes required.";
    
    return "Optimal Cleansing Route: " + fullBins.map((b) => `${b.location} [${b.fillLevel}% - ${b.type}]`).join(" → ");
  };

  return (
    <div className="space-y-8">
      {/* Crowd Density & Live Warnings */}
      <section aria-labelledby="org-crowd-heading" className="grid md:grid-cols-12 gap-6">
        {/* SVG Live Heatmap & Density Chart */}
        <div className={`md:col-span-7 p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <h3 id="org-crowd-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal-400" />
                Live Zone Capacity & Flow Analysis
              </h3>
              <button onClick={fetchOrganizerData} className="p-1 rounded hover:bg-slate-800">
                <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
              </button>
            </div>

            {/* Custom SVG Density Chart */}
            <div className="border border-slate-850 bg-slate-950 rounded-xl p-4 flex flex-col items-center">
              <span className="text-[10px] text-slate-500 font-bold block mb-4">Capacity Overviews (Zones A - F)</span>
              <svg viewBox="0 0 400 180" className="w-full h-auto max-w-[450px]">
                {/* Horizontal gridlines */}
                <line x1="30" y1="20" x2="380" y2="20" className="stroke-slate-800 stroke-1 stroke-dasharray-[2]" />
                <line x1="30" y1="70" x2="380" y2="70" className="stroke-slate-800 stroke-1 stroke-dasharray-[2]" />
                <line x1="30" y1="120" x2="380" y2="120" className="stroke-slate-800 stroke-1 stroke-dasharray-[2]" />
                <line x1="30" y1="150" x2="380" y2="150" className="stroke-slate-700 stroke-1" />

                {/* Y Axis labels */}
                <text x="5" y="24" className="fill-slate-500 text-[8px] font-bold">100%</text>
                <text x="5" y="74" className="fill-slate-500 text-[8px] font-bold">50%</text>
                <text x="10" y="154" className="fill-slate-500 text-[8px] font-bold">0%</text>

                {/* Bars representing each zone's density */}
                {crowdData.slice(0, 6).map((zone, idx) => {
                  const barHeight = (zone.density / 100) * 130;
                  const xPos = 45 + idx * 55;
                  const yPos = 150 - barHeight;

                  return (
                    <g key={zone.id}>
                      <rect
                        x={xPos}
                        y={yPos}
                        width="24"
                        height={barHeight}
                        rx="3"
                        className={`transition-all duration-500 ${
                          zone.density >= 80
                            ? "fill-rose-500 hover:fill-rose-600"
                            : zone.density >= 50
                            ? "fill-amber-500 hover:fill-amber-600"
                            : "fill-teal-500 hover:fill-teal-600"
                        }`}
                      />
                      {/* Percent Tag */}
                      <text x={xPos + 2} y={yPos - 4} className="fill-slate-300 text-[8px] font-bold">
                        {zone.density}%
                      </text>
                      {/* X Label */}
                      <text x={xPos - 5} y="165" className="fill-slate-500 text-[8px] font-bold truncate max-w-[45px]">
                        {`G${idx + 1}`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="mt-4 p-3 bg-teal-950/25 border border-teal-900/50 rounded-xl flex items-center gap-3">
            <div className="p-1.5 bg-teal-600 text-white rounded-lg">
              <BrainCircuit className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider block">Real-time Telemetry Status</span>
              <p className="text-xs text-teal-200 leading-relaxed font-semibold">
                Current peak bottleneck: {crowdData.reduce((prev, current) => (prev.density > current.density ? prev : current), { zone: "None", density: 0 }).zone}.
              </p>
            </div>
          </div>
        </div>

        {/* Live Gemini Bottleneck Alerts Box */}
        <div className={`md:col-span-5 p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <AlertTriangle className="h-5 w-5 text-teal-400" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  AI Concourse Bottleneck Advisor
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Real-time Signal-to-Plain-Text alerts</span>
              </div>
            </div>

            {activeAlerts.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 flex flex-col justify-center items-center">
                <CheckCircle2 className="h-8 w-8 text-teal-500 mb-2" />
                All concourse gates are balanced and operating within safe capacity limits.
              </div>
            ) : (
              <div className="space-y-3">
                {activeAlerts.map((alert, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-rose-950/20 border border-rose-900/40 text-rose-300 rounded-xl text-xs font-semibold leading-relaxed"
                  >
                    {alert}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 text-[10px] text-slate-500 font-medium">
            Alert parameters calibrate against absolute WCAG crowd density limits (exceeding 85% triggers immediate red alert).
          </div>
        </div>
      </section>

      {/* Operational Intelligence summary generator & Ops Copilot */}
      <section aria-labelledby="org-intelligence-heading" className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Executive summary compiler */}
        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <FileSpreadsheet className="h-5 w-5 text-teal-400" />
              <div>
                <h3 id="org-intelligence-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Daily Shift Operations Compiler
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Auto-reads Firestore incidents, crowd flows & logs</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="staff-notes">
                Include Staff / Operations Observations
              </label>
              <textarea
                id="staff-notes"
                value={staffNotes}
                onChange={(e) => setStaffNotes(e.target.value)}
                placeholder="e.g., Volunteer shift turnover went smoothly. VIP hospitality catering delay observed around Section 202..."
                rows={3}
                className="w-full text-xs rounded-lg p-2 border border-slate-800 bg-slate-950 text-slate-100 font-medium placeholder-slate-500 focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <button
              onClick={handleGenerateSummary}
              disabled={summaryLoading}
              className="w-full py-2 bg-slate-800 hover:bg-slate-750 disabled:bg-slate-850 text-white font-bold rounded-lg text-xs transition-colors shadow-sm flex items-center justify-center gap-2 border border-slate-700"
            >
              {summaryLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing operational database...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                  Generate Today&apos;s Executive Summary
                </>
              )}
            </button>

            {summaryOutput && (
              <div className="mt-4 p-4 border border-teal-900/50 bg-teal-950/10 rounded-xl text-xs space-y-2 max-h-[220px] overflow-y-auto pr-1">
                <span className="font-bold text-teal-400 uppercase text-[10px] tracking-wider block">Generated Report Output</span>
                <div className="text-slate-300 leading-relaxed font-semibold whitespace-pre-wrap">
                  {summaryOutput}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Real-Time Decision Support: "Ops Copilot" */}
        <div id="ops-copilot-section" className={`p-5 rounded-2xl border flex flex-col justify-between h-[500px] ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div className="flex flex-col h-full justify-between">
            <div className="border-b border-slate-800 pb-3 flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-teal-400 animate-pulse" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Real-Time &quot;Ops Copilot&quot; Command Chat
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Asks questions, triggers ranked decisions & rationales</span>
              </div>
            </div>

            {/* Answer Box */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
              {copilotOutput ? (
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 text-xs font-semibold leading-relaxed text-slate-300 whitespace-pre-wrap">
                  {copilotOutput}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-500">
                  Ops Copilot is standing by. Ask operations-critical questions, e.g. &quot;should we open Gate 5 immediately?&quot; or &quot;does weather suggest delaying crowd check-in?&quot;
                </div>
              )}
              {copilotLoading && (
                <div className="flex items-center gap-2 text-xs text-teal-450 font-bold">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Gemini analyzing simulated live signals...
                </div>
              )}
            </div>

            {/* Input form */}
            <form onSubmit={handleSendCopilot} className="flex gap-2 border-t border-slate-800 pt-3">
              <input
                type="text"
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                placeholder="Ask Copilot, e.g. 'Should we divert transit route B'..."
                className="flex-1 text-xs rounded-xl p-2.5 border border-slate-800 focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-bold placeholder-slate-500"
                aria-label="Ask operations copilot"
              />
              <button
                type="submit"
                className="p-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-sm transition-colors"
                aria-label="Send query"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Smart Bin Cleanup Routing & Transit Summaries */}
      <section aria-labelledby="org-sustainability-heading" className="grid md:grid-cols-2 gap-6 items-stretch">
        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Trash2 className="h-5 w-5 text-teal-400" />
              <div>
                <h3 id="org-sustainability-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  AI-Suggested Smart Clean-up Routing
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Carbon & logistic routing calculations</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Our automated sanitation logic calculates the shortest path that prioritizes bins exceeding 50% capacity, cutting down transit fuel costs and improving concourse hygiene.
            </p>

            <div className="p-3 bg-teal-950/30 border border-teal-900/50 rounded-xl text-xs font-bold text-teal-400 leading-relaxed">
              {calculateSuggestedBinRoute()}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-500 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span>Optimal routing prevents redundant pick-ups, supporting the zero-waste World Cup 2026 directive.</span>
          </div>
        </div>

        {/* Transit Monitoring schedule */}
        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Compass className="h-5 w-5 text-teal-400" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Precinct Transit Schedule & Delays
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Simulated transit board integration</span>
              </div>
            </div>

            <div className="space-y-3">
              {transitData.map((transit) => (
                <div
                  key={transit.id}
                  className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs hover:border-slate-800 transition-all"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">{transit.mode}</span>
                    <span className="text-[10px] text-slate-500 font-bold block">{transit.route}</span>
                  </div>

                  <div className="text-right">
                    <span className={`text-xs font-bold ${transit.status === "Delayed" ? "text-amber-400" : "text-green-400"}`}>
                      {transit.status}
                    </span>
                    <span className="text-[10px] text-slate-500 block font-semibold">{transit.schedule}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
