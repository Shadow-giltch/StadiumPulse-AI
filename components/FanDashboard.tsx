"use client";

import React, { useState, useRef, useEffect } from "react";
import { StadiumMap } from "./StadiumMap";
import { useAccessibility } from "@/lib/accessibility";
import {
  MessageSquare,
  Send,
  Train,
  Leaf,
  Ticket,
  Compass,
  AlertTriangle,
  Loader2,
  Accessibility,
  ArrowRight
} from "lucide-react";

interface FanDashboardProps {
  selectedLanguage: string;
}

export function FanDashboard({ selectedLanguage }: FanDashboardProps) {
  const { highContrast, simplified, announceToScreenReader } = useAccessibility();

  // Concierge Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      role: "assistant",
      text: "Welcome to StadiumPulse AI! I am your personal concierge for the FIFA World Cup 2026. How can I assist you with seating, restrooms, accessible gates, or transportation today?",
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Transit Planner State
  const [transitStart, setTransitStart] = useState("");
  const [transitDetails, setTransitDetails] = useState<any>(null);
  const [transitLoading, setTransitLoading] = useState(false);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput("");
    const newMsgs = [...chatMessages, { role: "user", text: userMsg }];
    setChatMessages(newMsgs);
    setChatLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMsgs.map((m) => ({ role: m.role, content: m.text })),
          language: selectedLanguage,
          accessibilityMode: simplified ? "simplified" : "standard",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setChatMessages((prev) => [...prev, { role: "assistant", text: data.text }]);
        // Announce new message to screen readers (ARIA Live)
        announceToScreenReader(`New message from Stadium AI Concierge: ${data.text}`);
      } else {
        throw new Error("Chat api failed");
      }
    } catch (err) {
      console.error(err);
      const fallbackText = "I am experiencing slight stadium network congestion. Friendly reminder: Seat Sections 101-115 are closest to Gate A (Main North Entrance); accessible family bathrooms are next to Section 104 and 118.";
      setChatMessages((prev) => [...prev, { role: "assistant", text: fallbackText }]);
      announceToScreenReader(`Fallback message loaded: ${fallbackText}`);
    } finally {
      setChatLoading(false);
    }
  };

  const handleTransitPlanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transitStart.trim()) return;

    setTransitLoading(true);
    // Simulate real-time transit schedule integration, combining with delay and arrival buffer
    setTimeout(() => {
      setTransitDetails({
        railRoute: "Metro Rail Line World Cup",
        railTime: "18 mins (4 min delay)",
        shuttleRoute: "Express Shuttle Lot B",
        shuttleTime: "35 mins (15 min delay)",
        carbonEstimateTransit: "0.12 kg CO2",
        carbonEstimateCar: "1.45 kg CO2",
        carSavings: "91% Carbon Reduction",
        bufferTime: "45 mins before kickoff arrival buffer",
        instructions: `We recommend leaving your origin now. Take the Metro Rail (On Time - 4 min minor signal delay). It drops off at Fan Plaza which is a fully-accessible flat boulevard walkway straight to Gate A. Selecting rail cuts ${(1.45 - 0.12).toFixed(2)} kg of greenhouse emissions on your trip!`,
      });
      setTransitLoading(false);
    }, 800);
  };

  return (
    <div className="space-y-8">
      {/* Visual Stadium Map Section */}
      <section aria-labelledby="map-heading">
        <h2 id="map-heading" className="sr-only">Stadium Location and Wayfinding Maps</h2>
        <div className="bg-slate-900/40 border border-slate-850 p-1 rounded-2xl">
          <StadiumMap highContrast={highContrast} />
        </div>
      </section>

      {/* Multilingual AI Concierge Chat Box */}
      <section aria-labelledby="concierge-heading" className="grid md:grid-cols-2 gap-6 items-stretch">
        <div id="concierge-section" className={`p-5 rounded-2xl border flex flex-col justify-between h-[500px] ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div className="flex flex-col h-full justify-between">
            {/* Chat header */}
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-teal-400 animate-pulse" />
                <div>
                  <h3 id="concierge-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400">
                    Multilingual Stadium Concierge
                  </h3>
                  <span className="text-[10px] text-slate-500 font-medium">Powered by Gemini AI • Active in {selectedLanguage}</span>
                </div>
              </div>
              {simplified && (
                <span className="text-[9px] bg-indigo-950/40 border border-indigo-900/60 text-indigo-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Accessibility className="h-3 w-3" />
                  Plain English Mode
                </span>
              )}
            </div>

            {/* Chat scroll messages */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`p-3 rounded-2xl max-w-[85%] text-xs font-medium leading-relaxed ${
                    msg.role === "user"
                      ? highContrast
                        ? "bg-yellow-300 text-black border border-yellow-300"
                        : "bg-teal-600 text-white"
                      : highContrast
                      ? "bg-zinc-900 border border-yellow-300 text-yellow-300"
                      : "bg-slate-950 text-slate-200 border border-slate-850"
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-2xl flex items-center gap-2 text-xs text-slate-400 font-medium">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Synthesizing concierge route...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat form */}
            <form onSubmit={handleSendChat} className="flex gap-2 border-t border-slate-800 pt-3">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask Concierge, e.g., 'where is section 104'..."
                className={`flex-1 text-xs rounded-xl p-2.5 border focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-medium placeholder-slate-500 ${
                  highContrast ? "border-yellow-300 bg-black text-yellow-300" : "border-slate-800"
                }`}
                aria-label="Ask concierge a question"
              />
              <button
                type="submit"
                className="p-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-sm transition-colors"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Transportation & Transit Schedule Tracker */}
        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900 border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <Train className="h-5 w-5 text-teal-400" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  AI Transit Planner & Carbon Calculator
                </h3>
                <span className="text-[10px] text-slate-500 font-medium">Real-time World Cup Shuttle & Rail Coordinates</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Enter your satellite parking or city hub station to compute the fastest transit paths combined with live schedule delays and carbon savings!
            </p>

            <form onSubmit={handleTransitPlanner} className="flex gap-2">
              <input
                type="text"
                value={transitStart}
                onChange={(e) => setTransitStart(e.target.value)}
                placeholder="Starting Point (e.g., 'Lot C Hub', 'Union Station')..."
                className="flex-1 text-xs rounded-xl p-2.5 border border-slate-800 focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-medium placeholder-slate-500"
                aria-label="Starting point for transit"
              />
              <button
                type="submit"
                disabled={transitLoading}
                className="px-3 bg-slate-800 hover:bg-slate-750 text-white font-bold rounded-xl text-xs transition-colors shadow-sm flex items-center gap-1 shrink-0"
              >
                {transitLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <>
                    <span>Route</span>
                    <ArrowRight className="h-3 w-3" />
                  </>
                )}
              </button>
            </form>

            {transitDetails && (
              <div className="mt-4 p-4 border border-teal-900/50 bg-teal-950/10 rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-teal-450">
                  <span>Optimal Eco-Friendly Path</span>
                  <span className="text-[10px] bg-teal-950/60 border border-teal-900/50 px-2 py-0.5 rounded text-teal-400">Recommended</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                    <span className="text-[9px] text-slate-500 block">Transit Duration</span>
                    <span className="text-xs font-extrabold text-slate-200">{transitDetails.railTime}</span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                    <span className="text-[9px] text-slate-500 block">Carbon Savings</span>
                    <span className="text-xs font-extrabold text-emerald-400">{transitDetails.carSavings}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {transitDetails.instructions}
                </p>

                <div className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-900/60 flex items-center gap-2 text-[11px] text-indigo-400 font-bold">
                  <Ticket className="h-4 w-4 shrink-0" />
                  <span>{transitDetails.bufferTime}</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-500 font-medium">
            <Leaf className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>StadiumPulse AI promotes digital match ticketing & sustainable tournament transport.</span>
          </div>
        </div>
      </section>

      {/* Sustainable Stadium Ticket & Merch Access Pass */}
      <section aria-labelledby="digitalpass-heading">
        <div className={`p-5 rounded-2xl border flex flex-col md:flex-row items-center gap-6 justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-gradient-to-r from-teal-500 to-emerald-500 text-white border-teal-400 shadow-sm"
        }`}>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Ticket className="h-6 w-6 text-white" />
              <h3 id="digitalpass-heading" className="text-lg font-bold font-display">Your Digital Tournament Merch & Ticket Pass</h3>
            </div>
            <p className="text-xs text-white/90 max-w-xl font-medium leading-relaxed">
              Every digital ticket avoids paper printing and plastic lamination. This ticket includes a pre-loaded transit pass giving you free access to the World Cup Metro and Stadium Shuttle services.
            </p>
          </div>

          <div className="flex flex-col items-center bg-white p-3 rounded-xl shadow-md shrink-0">
            <div className="h-28 w-28 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
              {/* QR representation */}
              <div className="grid grid-cols-5 gap-1 p-1">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-4 w-4 rounded-sm ${(i % 3 === 0 || i % 7 === 1 || i % 4 === 2) ? "bg-slate-800" : "bg-white"}`}
                  />
                ))}
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400 font-bold tracking-widest mt-2 uppercase">SP-WCDIGITAL-2026</span>
          </div>
        </div>
      </section>
    </div>
  );
}
