"use client";

import React, { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, setDoc, query, updateDoc, orderBy, limit } from "firebase/firestore";
import { useDebounce } from "@/hooks/useDebounce";
import {
  Users,
  Activity,
  AlertOctagon,
  Trash2,
  RefreshCw,
  Loader2,
  Sliders,
  Check,
  Zap,
  CheckCircle2
} from "lucide-react";
import { INITIAL_ZONES, INITIAL_BINS } from "@/lib/simulatedData";

interface StaffDashboardProps {
  highContrast?: boolean;
}

export function StaffDashboard({ highContrast }: StaffDashboardProps) {
  const [crowdData, setCrowdData] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [smartBins, setSmartBins] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingZone, setUpdatingZone] = useState<string | null>(null);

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

  // Quick edit state
  const [editDensity, setEditDensity] = useState(50);
  const [editWaitTime, setEditWaitTime] = useState(10);

  const fetchStaffData = async () => {
    setLoading(true);
    try {
      // Fetch Crowd Signals
      const crowdSnap = await getDocs(collection(db, "crowdSignals"));
      const cList: any[] = [];
      crowdSnap.forEach((doc) => {
        cList.push({ id: doc.id, ...doc.data() });
      });
      // If Firestore is not seeded yet, fallback to local simulated list
      setCrowdData(cList.length > 0 ? cList.sort((a, b) => a.id.localeCompare(b.id)) : INITIAL_ZONES);

      // Fetch Bins
      const binsSnap = await getDocs(collection(db, "smartBins"));
      const bList: any[] = [];
      binsSnap.forEach((doc) => {
        bList.push({ id: doc.id, ...doc.data() });
      });
      setSmartBins(bList.length > 0 ? bList.sort((a, b) => a.id.localeCompare(b.id)) : INITIAL_BINS);

      // Fetch Incidents (narrowly scoped to the latest 50 incidents for optimal database performance and bandwidth usage)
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
      fetchStaffData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleUpdateZone = async (zoneId: string, currentZoneName: string) => {
    try {
      // Update zone values in Firestore
      const zoneRef = doc(db, "crowdSignals", zoneId);
      await setDoc(zoneRef, {
        id: zoneId,
        zone: currentZoneName,
        density: Number(editDensity),
        waitTime: Number(editWaitTime),
        trend: Number(editDensity) > 75 ? "up" : Number(editDensity) < 35 ? "down" : "stable",
        timestamp: new Date().toISOString()
      }, { merge: true });

      setUpdatingZone(null);
      fetchStaffData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateIncidentStatus = async (incId: string, newStatus: "reported" | "in-progress" | "resolved") => {
    try {
      const incRef = doc(db, "incidents", incId);
      await updateDoc(incRef, { status: newStatus });
      fetchStaffData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEmptyBin = async (binId: string) => {
    try {
      const binRef = doc(db, "smartBins", binId);
      await updateDoc(binRef, { fillLevel: 0 });
      fetchStaffData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Crowd Density & Wait Time Controls (SIMULATED DATA GENERATOR) */}
      <section aria-labelledby="staff-crowd-heading" className={`p-5 rounded-2xl border ${
        highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
      }`}>
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-teal-400" />
            <div>
              <h3 id="staff-crowd-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Gate & Zone Telemetry Adjustments (Simulated Data)
              </h3>
              <span className="text-[10px] text-slate-500 font-medium">Allows staff to simulate crowds, test bottleneck alerts</span>
            </div>
          </div>
          <button
            onClick={fetchStaffData}
            className="p-1.5 rounded bg-slate-950 border border-slate-850 text-slate-400 hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-6">
          Venue staff can adjust crowd signals manually. These settings are written directly to Firestore, allowing tournament planners to observe real-time bottleneck detections on the Organizer dashboard.
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {crowdData.map((zone) => (
            <div
              key={zone.id}
              className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between text-xs"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-250 truncate block max-w-[130px]">{zone.zone}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    zone.density > 80
                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                      : zone.density > 50
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      : "bg-green-500/10 text-green-400 border border-green-500/20"
                  }`}>
                    {zone.density}% Cap.
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-bold mb-2">Wait Time: {zone.waitTime} mins</div>
              </div>

              {updatingZone === zone.id ? (
                <div className="space-y-3 pt-2 border-t border-slate-850">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Capacity: {editDensity}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={editDensity}
                      onChange={(e) => setEditDensity(Number(e.target.value))}
                      className="w-full accent-teal-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Wait Time: {editWaitTime}m</label>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      value={editWaitTime}
                      onChange={(e) => setEditWaitTime(Number(e.target.value))}
                      className="w-full accent-teal-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateZone(zone.id, zone.zone)}
                      className="flex-1 py-1 bg-teal-600 text-white rounded font-bold text-[10px] hover:bg-teal-700"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setUpdatingZone(null)}
                      className="flex-1 py-1 bg-slate-800 text-slate-300 rounded font-bold text-[10px] hover:bg-slate-700 border border-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setUpdatingZone(zone.id);
                    setEditDensity(zone.density);
                    setEditWaitTime(zone.waitTime);
                  }}
                  className="w-full py-1.5 border border-slate-800 hover:border-teal-550/50 bg-slate-950 text-slate-450 hover:text-teal-400 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-colors"
                >
                  <Sliders className="h-3 w-3" />
                  Calibrate Signals
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Incident Dispatch & Resolution Board */}
      <section aria-labelledby="staff-incidents-heading" className="grid md:grid-cols-2 gap-6 items-stretch">
        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
              <AlertOctagon className="h-5 w-5 text-teal-400" />
              <div>
                <h3 id="staff-incidents-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Global Incident Response Board
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Coordination center with Volunteer inputs</span>
              </div>
            </div>

            {incidents.length > 0 && (
              <div className="mb-4">
                <label htmlFor="staff-incident-search" className="sr-only">Search incidents by title, description or zone</label>
                <input
                  id="staff-incident-search"
                  type="text"
                  placeholder="Search incidents by title, description or zone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-1 ${
                    highContrast
                      ? "bg-black border-yellow-300 text-yellow-300 placeholder-yellow-500 focus:ring-yellow-300"
                      : "bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-500 focus:ring-teal-500 focus:border-teal-500"
                  }`}
                />
              </div>
            )}

            {incidents.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No active operational incidents in the queue.
              </div>
            ) : filteredIncidents.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No incidents match &quot;{searchQuery}&quot;.
              </div>
            ) : (
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {filteredIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="p-3 border border-slate-850 bg-slate-950/40 rounded-xl hover:border-slate-800 transition-all space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{inc.title}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        inc.status === "resolved"
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : inc.status === "in-progress"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                        {inc.status}
                      </span>
                    </div>

                    <p className="text-slate-400 font-medium leading-relaxed text-[11px]">
                      {inc.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-bold">
                      <div>Zone: <span className="text-slate-350 font-medium">{inc.zone}</span></div>
                      <div>Assigned: <span className="text-slate-350 font-medium">{inc.assignedTo}</span></div>
                    </div>

                    {inc.status !== "resolved" && (
                      <div className="flex gap-2 pt-2 border-t border-slate-850">
                        {inc.status === "reported" && (
                          <button
                            onClick={() => handleUpdateIncidentStatus(inc.id, "in-progress")}
                            className="flex-1 py-1 bg-amber-600 text-white rounded font-bold text-[10px] hover:bg-amber-700"
                          >
                            Mark In Progress
                          </button>
                        )}
                        <button
                          onClick={() => handleUpdateIncidentStatus(inc.id, "resolved")}
                          className="flex-1 py-1 bg-green-600 text-white rounded font-bold text-[10px] hover:bg-green-700 flex items-center justify-center gap-1"
                        >
                          <Check className="h-3 w-3" />
                          Resolve
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Smart Bin Cleansing dispatch */}
        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
              <Trash2 className="h-5 w-5 text-teal-400" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Smart Bin Fill Levels & Sustainability Collection
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">IoT-Simulated Smart Sensors</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Real-time monitoring of organic, recycling, and landfill bins. Staff dispatch is recommended when bins exceed 80% capacity to avoid blockages and littering.
            </p>

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {smartBins.map((bin) => (
                <div
                  key={bin.id}
                  className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">{bin.location}</span>
                    <span className="text-[10px] text-slate-500 font-bold block">{bin.type} Station</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className={`text-xs font-extrabold ${bin.fillLevel >= 80 ? "text-red-400" : "text-slate-300"}`}>
                        {bin.fillLevel}% Fill
                      </span>
                      {/* Bar indicator */}
                      <div className="h-1.5 w-16 bg-slate-800 rounded-full overflow-hidden mt-1">
                        <div
                          className={`h-full ${bin.fillLevel >= 80 ? "bg-red-500" : "bg-teal-500"}`}
                          style={{ width: `${bin.fillLevel}%` }}
                        />
                      </div>
                    </div>

                    {bin.fillLevel > 0 && (
                      <button
                        onClick={() => handleEmptyBin(bin.id)}
                        className="p-1.5 bg-slate-800 text-slate-200 border border-slate-700 rounded-lg font-bold text-[10px] hover:bg-slate-700"
                        title="Empty Bin"
                      >
                        Empty
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-500 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span>AI-suggested collection routes are calculated live on the Organizer Command Center.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
