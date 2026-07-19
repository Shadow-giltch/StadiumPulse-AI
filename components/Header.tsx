"use client";

import React from "react";
import { useAccessibility } from "@/lib/accessibility";
import { Globe, Accessibility, Sun, Moon, Type, LogOut, Shield } from "lucide-react";

interface HeaderProps {
  user: any;
  userRole: string;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  onSignOut: () => void;
}

export const LANGUAGES = [
  { name: "English", code: "en" },
  { name: "Español", code: "es" },
  { name: "Français", code: "fr" },
  { name: "Português", code: "pt" },
  { name: "Deutsch", code: "de" },
  { name: "日本語", code: "ja" },
  { name: "العربية", code: "ar" },
  { name: "हिन्दी", code: "hi" },
];

export function Header({
  user,
  userRole,
  selectedLanguage,
  setSelectedLanguage,
  onSignOut,
}: HeaderProps) {
  const {
    highContrast,
    fontSize,
    simplified,
    toggleHighContrast,
    setFontSize,
    toggleSimplified,
  } = useAccessibility();

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "organizer":
        return "Tournament Organizer";
      case "staff":
        return "Venue Staff";
      case "volunteer":
        return "Official Volunteer";
      case "fan":
        default:
          return "Spectator / Fan";
    }
  };

  const getRoleBadgeColor = (role: string) => {
    if (highContrast) return "border border-yellow-300 text-yellow-300";
    switch (role) {
      case "organizer":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "staff":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "volunteer":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      default:
        return "bg-teal-500/10 text-teal-400 border-teal-500/20";
    }
  };

  return (
    <header
      className={`border-b transition-colors shadow-xl ${
        highContrast ? "border-yellow-300 bg-black" : "border-slate-800/80 bg-slate-900/50 backdrop-blur-md"
      }`}
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand Section */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 font-bold text-lg shadow-sm border border-emerald-300">
            SP
          </div>
          <div>
            <h1 className={`text-xl font-bold tracking-tight font-display flex items-center gap-2 ${highContrast ? "text-yellow-300" : "text-white"}`}>
              StadiumPulse AI
              <span className={`text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full uppercase ${
                highContrast ? "border border-yellow-300 text-yellow-300" : "bg-slate-800 text-slate-300 border border-slate-700"
              }`}>
                Host-Nation Portal
              </span>
            </h1>
            <p className={`text-xs font-medium ${highContrast ? "text-yellow-300" : "text-slate-400"}`}>
              Smart Stadium & Tournament Operations • FIFA World Cup 2026™
            </p>
          </div>
        </div>

        {/* Accessibility & Translation Toolbar */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4">
          {/* Language Selector */}
          <div className="flex items-center gap-2" title="Selected AI Response Language">
            <Globe className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className={`text-xs rounded-lg p-1.5 font-medium border focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                highContrast
                  ? "bg-black text-yellow-300 border-yellow-300"
                  : "bg-slate-950 text-slate-100 border-slate-850"
              }`}
              aria-label="Select AI Language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.name} value={lang.name}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Contrast Mode Toggle */}
          <button
            onClick={toggleHighContrast}
            className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 ${
              highContrast
                ? "bg-yellow-300 text-black border-yellow-300 hover:bg-yellow-400"
                : "bg-slate-950 text-slate-300 border-slate-850 hover:bg-slate-800"
            }`}
            aria-label={highContrast ? "Disable High Contrast Theme" : "Enable High Contrast Theme"}
          >
            {highContrast ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="sr-only sm:not-sr-only">Contrast</span>
          </button>

          {/* Font Size Adjusters */}
          <div className="flex items-center border border-slate-850 rounded-lg overflow-hidden bg-slate-950" role="group" aria-label="Adjust Font Size">
            {(["sm", "base", "lg", "xl"] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => setFontSize(sz)}
                className={`px-2 py-1.5 text-xs font-bold transition-colors border-r border-slate-850 last:border-r-0 focus:outline-none ${
                  fontSize === sz
                    ? highContrast
                      ? "bg-yellow-300 text-black border-yellow-300"
                      : "bg-teal-600 text-white"
                    : highContrast
                    ? "bg-black text-yellow-300 hover:bg-zinc-900 border-yellow-300"
                    : "bg-slate-950 text-slate-400 hover:bg-slate-800"
                }`}
                aria-label={`Set font size to ${sz}`}
              >
                <span className={sz === "sm" ? "text-xs" : sz === "base" ? "text-sm" : sz === "lg" ? "text-base" : "text-lg"}>A</span>
              </button>
            ))}
          </div>

          {/* Simplified Mode Toggle */}
          <button
            onClick={toggleSimplified}
            className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 ${
              simplified
                ? highContrast
                  ? "bg-yellow-300 text-black border-yellow-300"
                  : "bg-teal-600 text-white border-teal-600 hover:bg-teal-700"
                : highContrast
                ? "bg-black text-yellow-300 border-yellow-300 hover:bg-zinc-900"
                : "bg-slate-950 text-slate-300 border-slate-850 hover:bg-slate-800"
            }`}
            aria-label={simplified ? "Disable Plain Language AI Mode" : "Enable Plain Language AI Mode"}
          >
            <Accessibility className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">Plain Text AI</span>
          </button>

          {/* User Profile Info & Logout */}
          {user && (
            <div className="flex items-center gap-2 ml-2 pl-2 border-l border-slate-800">
              <div className="hidden lg:flex flex-col text-right">
                <span className={`text-xs font-bold truncate max-w-[150px] ${highContrast ? "text-yellow-300" : "text-slate-200"}`}>{user.displayName || user.email}</span>
                <span className={`text-[10px] px-2 py-0.5 mt-0.5 rounded-full font-bold border ${getRoleBadgeColor(userRole)}`}>
                  {getRoleLabel(userRole)}
                </span>
              </div>
              <button
                onClick={onSignOut}
                className={`p-1.5 rounded-lg border text-red-400 border-red-950/40 bg-red-950/20 hover:bg-red-900/30 hover:text-red-300 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 ${
                  highContrast ? "border-yellow-300 bg-black text-yellow-300 hover:bg-zinc-900" : ""
                }`}
                aria-label="Sign Out"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
