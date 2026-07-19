"use client";

import React from "react";
import { Shield, Database, Cpu, HelpCircle } from "lucide-react";

interface ArchitecturePageProps {
  highContrast?: boolean;
}

export function ArchitecturePage({ highContrast }: ArchitecturePageProps) {
  return (
    <div className={`p-6 rounded-2xl border ${
      highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-white border-slate-200 shadow-sm"
    }`}>
      <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
        <Shield className="h-6 w-6 text-teal-600" />
        <div>
          <h2 className="text-xl font-bold font-display">System Architecture & Design Concepts</h2>
          <p className="text-xs text-slate-500 font-medium">Under the hood of StadiumPulse AI&apos;s Zero-Trust operations</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Card 1: Zero Trust */}
        <div className={`p-4 rounded-xl space-y-3 border ${
          highContrast ? "bg-black border-yellow-300 text-yellow-300" : "bg-slate-50 border-slate-100"
        }`}>
          <div className={`p-2 w-fit rounded-lg ${
            highContrast ? "bg-yellow-300 text-black" : "bg-rose-100 text-rose-700"
          }`}>
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className={`text-sm font-bold font-display uppercase tracking-wider ${
            highContrast ? "text-yellow-300" : "text-slate-500"
          }`}>Zero-Trust Boundaries</h3>
          <p className={`text-xs leading-relaxed font-semibold ${
            highContrast ? "text-white" : "text-slate-600"
          }`}>
            We enforce complete role-based segregation. Fans can only read anonymized crowd densities. Incidents can only be created by Volunteers/Staff and managed exclusively by Directors (Organizers) to ensure optimal data boundaries and safety policies.
          </p>
        </div>

        {/* Card 2: Firestore durable persistence */}
        <div className={`p-4 rounded-xl space-y-3 border ${
          highContrast ? "bg-black border-yellow-300 text-yellow-300" : "bg-slate-50 border-slate-100"
        }`}>
          <div className={`p-2 w-fit rounded-lg ${
            highContrast ? "bg-yellow-300 text-black" : "bg-teal-100 text-teal-700"
          }`}>
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className={`text-sm font-bold font-display uppercase tracking-wider ${
            highContrast ? "text-yellow-300" : "text-slate-500"
          }`}>Durable Cloud Persistence</h3>
          <p className={`text-xs leading-relaxed font-semibold ${
            highContrast ? "text-white" : "text-slate-600"
          }`}>
            Using Firebase Auth and cloud-hosted Firestore, we establish live operational synchronization. Any incident logged by an out-of-stadium volunteer pops up immediately on the Venue Staff dashboard, ensuring high-speed coordination during critical stadium shifts.
          </p>
        </div>

        {/* Card 3: Gemini Ops Brain */}
        <div className={`p-4 rounded-xl space-y-3 border ${
          highContrast ? "bg-black border-yellow-300 text-yellow-300" : "bg-slate-50 border-slate-100"
        }`}>
          <div className={`p-2 w-fit rounded-lg ${
            highContrast ? "bg-yellow-300 text-black" : "bg-indigo-100 text-indigo-700"
          }`}>
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className={`text-sm font-bold font-display uppercase tracking-wider ${
            highContrast ? "text-yellow-300" : "text-slate-500"
          }`}>Gemini &quot;Ops Brain&quot;</h3>
          <p className={`text-xs leading-relaxed font-semibold ${
            highContrast ? "text-white" : "text-slate-600"
          }`}>
            Server-side requests (proxying all Secrets safely) query `gemini-3.5-flash` with optimized system instructions. Structured JSON schemas auto-categorize incidents on-the-fly, while advanced system instructions translate any user response into host-nation languages.
          </p>
        </div>
      </div>

      <div className={`mt-6 p-4 rounded-xl space-y-2 border ${
        highContrast ? "bg-black border-yellow-300 text-yellow-300" : "bg-amber-50 border-amber-200"
      }`}>
        <h4 className={`text-xs font-bold flex items-center gap-1 ${
          highContrast ? "text-yellow-300" : "text-amber-800"
        }`}>
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          Offline Telemetry & Graceful Fallback Modes
        </h4>
        <p className={`text-xs leading-relaxed font-semibold ${
          highContrast ? "text-white" : "text-amber-900"
        }`}>
          If the external Gemini or Google Maps services experience latency or fail, StadiumPulse AI initiates standard baseline procedures immediately. The user gets highly detailed local simulated routes and pre-loaded incident lists, preventing operational lockouts during critical tournament matches.
        </p>
      </div>
    </div>
  );
}
