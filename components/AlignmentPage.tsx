"use client";

import React from "react";
import { CheckCircle2, Award } from "lucide-react";

interface AlignmentPageProps {
  highContrast?: boolean;
}

export function AlignmentPage({ highContrast }: AlignmentPageProps) {
  const alignmentItems = [
    {
      title: "1. Navigation",
      sentence: "Navigation is fully integrated inside the Fan Dashboard via our interactive SVG Concourse Wayfinder, which also utilizes Google Maps routing instructions requested through our secure `/api/route/directions` server route."
    },
    {
      title: "2. Crowd Management",
      sentence: "Crowd Management resides within the Venue Staff and Organizer Dashboards, leveraging live Firestore-synchronized zone capacity heatmaps, SVG charts, and automated plain-language bottleneck warnings."
    },
    {
      title: "3. Accessibility",
      sentence: "Accessibility features reside globally across the header bar, featuring standard high-contrast, adjustable text-size scaling, ARIA screen-reader status announcements, and a 'Simplify this' button that prompts Gemini to rewrite response content into plain language."
    },
    {
      title: "4. Transportation",
      sentence: "Transportation resides inside the Fan Dashboard via our AI Transit Planner, which calculates schedule delays, shuttle route coordination, and arrival buffers."
    },
    {
      title: "5. Sustainability",
      sentence: "Sustainability features reside inside the Fan, Staff, and Organizer views, computing trip carbon comparisons, promoting digital ticket ticketing passes, and displaying smart bin fill rates with AI-suggested optimal sanitation pickup routes."
    },
    {
      title: "6. Multilingual Assistance",
      sentence: "Multilingual Assistance is built into all AI-related features, where any text generation routes language preferences to the Gemini system instructions server-side via the language selector in the header."
    },
    {
      title: "7. Operational Intelligence",
      sentence: "Operational Intelligence lives inside the Organizer Dashboard, offering a single-click compiler that summarizes active operational incidents, staffing observations, and peak crowd densities into executive summaries."
    },
    {
      title: "8. Real-Time Decision Support",
      sentence: "Real-Time Decision Support is implemented inside the Organizer Command Center via our 'Ops Copilot' chat box, querying live stadium signals to present ranked tactical directives accompanied by brief signal-derived rationales."
    }
  ];

  return (
    <div className={`p-6 rounded-2xl border ${
      highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-white border-slate-200 shadow-sm"
    }`}>
      <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
        <Award className="h-6 w-6 text-teal-600" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-bold font-display">Problem Statement Alignment Checklist</h2>
          <p className="text-xs text-slate-500 font-medium">Tracing functional deliverables directly to our robust full-stack implementation</p>
        </div>
      </div>

      <div className="space-y-6">
        {alignmentItems.map((item, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl transition-all flex items-start gap-4 border ${
              highContrast
                ? "bg-black border-yellow-300 text-yellow-300"
                : "bg-slate-50 border-slate-100 hover:border-slate-200"
            }`}
          >
            <div className={`p-1 rounded mt-0.5 shrink-0 ${
              highContrast ? "bg-yellow-300 text-black" : "bg-teal-100 text-teal-700"
            }`}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className={`text-xs font-bold font-display uppercase tracking-wider ${
                highContrast ? "text-yellow-300" : "text-slate-500"
              }`}>{item.title}</h3>
              <p className={`text-xs leading-relaxed font-semibold ${
                highContrast ? "text-white" : "text-slate-700"
              }`}>{item.sentence}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
