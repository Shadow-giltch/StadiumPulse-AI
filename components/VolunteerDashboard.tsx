"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, query, where, getDocs, doc, setDoc } from "firebase/firestore";
import { AlertCircle, FileText, CheckCircle2, ShieldAlert, Loader2, PlusCircle, RefreshCw } from "lucide-react";
import { INITIAL_ZONES } from "@/lib/simulatedData";
import { sanitizeString } from "@/lib/utils";

interface VolunteerDashboardProps {
  user: any;
  highContrast?: boolean;
}

export function VolunteerDashboard({ user, highContrast }: VolunteerDashboardProps) {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zone, setZone] = useState("Gate 1 (North Entrance)");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchMyIncidents = async () => {
    setListLoading(true);
    try {
      const q = query(collection(db, "incidents"), where("reportedBy", "==", user.uid));
      const snap = await getDocs(q);
      const list: any[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setIncidents(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    } catch (err) {
      console.error(err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMyIncidents();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReportIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    setLoading(true);
    setSuccessMsg(null);
    try {
      const sanitizedTitle = sanitizeString(title, 200);
      const sanitizedDescription = sanitizeString(description, 1000);
      const sanitizedZone = sanitizeString(zone, 50);

      // 1. Send the incident to Gemini server-side route for operational triage and severity rating
      const triageRes = await fetch("/api/gemini/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: sanitizedTitle, description: sanitizedDescription, zone: sanitizedZone }),
      });

      let triageData = {
        severity: "medium",
        category: "facility",
        suggestedOwner: "Venue Duty Manager",
        rationale: "Automated triage completed.",
      };

      if (triageRes.ok) {
        triageData = await triageRes.json();
      }

      // 2. Write the triaged incident record directly to Firestore
      const newIncId = `inc-${Date.now()}`;
      const incPayload = {
        id: newIncId,
        title: sanitizedTitle,
        description: sanitizedDescription,
        zone: sanitizedZone,
        reportedBy: user.uid,
        reporterName: user.displayName || user.email || "Volunteer",
        reporterRole: "volunteer",
        severity: triageData.severity,
        category: triageData.category,
        status: "reported",
        assignedTo: triageData.suggestedOwner,
        createdAt: new Date().toISOString(),
        aiSeverity: triageData.severity,
        aiCategory: triageData.category,
        aiSuggestedOwner: triageData.suggestedOwner,
        aiRationale: triageData.rationale,
      };

      await setDoc(doc(db, "incidents", newIncId), incPayload);

      setTitle("");
      setDescription("");
      setSuccessMsg(`Incident successfully logged! AI has triaged this as [${triageData.severity.toUpperCase()}] and assigned it to [${triageData.suggestedOwner}].`);
      
      // Refresh list
      fetchMyIncidents();
    } catch (err: any) {
      console.error("Failed to report incident:", err);
      alert("Error reporting incident: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-12 gap-8">
      {/* Left Column: Form to log new incident */}
      <div className={`md:col-span-5 p-5 rounded-2xl border flex flex-col justify-between ${
        highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
      }`}>
        <div>
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
            <ShieldAlert className="h-5 w-5 text-teal-400 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Log New Incident Report
              </h3>
              <span className="text-[10px] text-slate-500 font-medium">Auto-Triaged by StadiumPulse Ops Brain</span>
            </div>
          </div>

          <form onSubmit={handleReportIncident} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="inc-title">
                Short Description / Title
              </label>
              <input
                id="inc-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Broken handrail section 108"
                className="w-full text-xs rounded-lg p-2.5 border border-slate-800 bg-slate-950 text-slate-100 font-medium placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="inc-zone">
                Incident Location Zone
              </label>
              <select
                id="inc-zone"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full text-xs rounded-lg p-2.5 border border-slate-800 bg-slate-950 text-slate-100 font-bold focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {INITIAL_ZONES.map((z) => (
                  <option key={z.id} value={z.zone}>
                    {z.zone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="inc-desc">
                Full Details & Operational Impact
              </label>
              <textarea
                id="inc-desc"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. The metal handrail on stairs Row 12 is loose. Creates a safety risk for patrons climbing down during crowd rush."
                className="w-full text-xs rounded-lg p-2.5 border border-slate-800 bg-slate-950 text-slate-100 font-medium placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-850/50 text-white font-bold rounded-lg text-xs transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Gemini Ops Brain Triaging...
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  Submit Incident Report
                </>
              )}
            </button>
          </form>

          {successMsg && (
            <div className="mt-4 p-3 bg-teal-950/20 border border-teal-900/60 text-teal-400 rounded-lg text-xs leading-relaxed font-medium">
              {successMsg}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-500 font-medium">
          <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
          <span>Reports route instantly to the Organizer command dashboard.</span>
        </div>
      </div>

      {/* Right Column: List of logged incidents by this volunteer */}
      <div className={`md:col-span-7 p-5 rounded-2xl border flex flex-col justify-between ${
        highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
      }`}>
        <div>
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-teal-400" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Your Reported Incidents History
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Live status synchronization</span>
              </div>
            </div>
            <button
              onClick={fetchMyIncidents}
              className="p-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-850 text-slate-400 transition-colors"
              title="Refresh Logs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${listLoading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {listLoading && incidents.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading your incidents history...
            </div>
          ) : incidents.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
              <AlertCircle className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              No incidents reported by your account yet. Complete the form to log your first event.
            </div>
          ) : (
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="p-3 border border-slate-850 bg-slate-950/30 rounded-xl hover:border-slate-800 transition-all space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{inc.title}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      inc.status === "resolved"
                        ? "bg-green-500/10 text-green-400 border border-green-500/20"
                        : inc.status === "in-progress"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}>
                      {inc.status}
                    </span>
                  </div>

                  <p className="text-slate-400 font-medium text-[11px] leading-relaxed">
                    {inc.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] text-slate-500 font-semibold">
                    <div>
                      <span className="block text-slate-500">Zone</span>
                      <span className="text-slate-300 truncate block">{inc.zone}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500">AI Severity</span>
                      <span className={`font-bold ${
                        inc.severity === "critical"
                          ? "text-rose-450"
                          : inc.severity === "high"
                          ? "text-amber-450"
                          : "text-slate-300"
                      }`}>
                        {inc.severity}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Assigned Team</span>
                      <span className="text-slate-300 truncate block">{inc.assignedTo || "Unassigned"}</span>
                    </div>
                  </div>

                  {inc.aiRationale && (
                    <div className="mt-2 p-2 bg-teal-950/30 rounded border border-teal-900/40 text-[10px] text-teal-400 italic">
                      <strong>AI Dispatch Note:</strong> {inc.aiRationale}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 text-[10px] text-slate-500 text-center font-medium">
          Only tournament directors (Organizers) can adjust triage properties or archive logged data.
        </div>
      </div>
    </div>
  );
}
