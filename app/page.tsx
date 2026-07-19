"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Header } from "@/components/Header";
import { AuthPortal } from "@/components/AuthPortal";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAccessibility } from "@/lib/accessibility";
import { roleBasedRouteGuard } from "@/lib/operations";
import { Shield, Sparkles, Navigation, Award, LayoutDashboard, Database, Loader2 } from "lucide-react";

// Lazy load heavy dashboard and page components to optimize initial bundle size and page speed
const FanDashboard = dynamic(() => import("@/components/FanDashboard").then(m => m.FanDashboard), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Fan Dashboard...</span>
    </div>
  )
});

const VolunteerDashboard = dynamic(() => import("@/components/VolunteerDashboard").then(m => m.VolunteerDashboard), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Volunteer Dashboard...</span>
    </div>
  )
});

const StaffDashboard = dynamic(() => import("@/components/StaffDashboard").then(m => m.StaffDashboard), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Staff Dashboard...</span>
    </div>
  )
});

const OrganizerDashboard = dynamic(() => import("@/components/OrganizerDashboard").then(m => m.OrganizerDashboard), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Organizer Dashboard...</span>
    </div>
  )
});

const StadiumMap = dynamic(() => import("@/components/StadiumMap").then(m => m.StadiumMap), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Precinct Map...</span>
    </div>
  )
});

const AlignmentPage = dynamic(() => import("@/components/AlignmentPage").then(m => m.AlignmentPage), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Problem Alignment...</span>
    </div>
  )
});

const ArchitecturePage = dynamic(() => import("@/components/ArchitecturePage").then(m => m.ArchitecturePage), {
  loading: () => (
    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-teal-500 mb-2" />
      <span className="text-xs font-mono text-slate-400">Loading Architecture View...</span>
    </div>
  )
});

export default function Home() {
  const { highContrast } = useAccessibility();

  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>("fan");
  const [authLoading, setAuthLoading] = useState(true);

  // Language state managed in header, passed to dashboards
  const [selectedLanguage, setSelectedLanguage] = useState("English");

  // Nav Tabs: 'dashboard' | 'map' | 'alignment' | 'about'
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Temporary Role Swapper (Judge Mode overrides)
  const [overrideRole, setOverrideRole] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || "fan");
          } else {
            setUserRole("fan");
          }
        } catch (err) {
          console.error("Failed to read user role:", err);
          setUserRole("fan"); // Default fallback
        }
      } else {
        setUser(null);
        setUserRole("fan");
        setOverrideRole(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAuthSuccess = (authenticatedUser: any, role: string) => {
    setUser(authenticatedUser);
    setUserRole(role);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUser(null);
  };

  const currentRole = overrideRole || userRole;

  // Enforce role-based route guard on active tab synchronously at render time
  const activeTabToRender = roleBasedRouteGuard(currentRole, activeTab) ? activeTab : "dashboard";

  // Render dashboard based on role
  const renderDashboardByRole = () => {
    switch (currentRole) {
      case "organizer":
        return <OrganizerDashboard selectedLanguage={selectedLanguage} highContrast={highContrast} />;
      case "staff":
        return <StaffDashboard highContrast={highContrast} />;
      case "volunteer":
        return <VolunteerDashboard user={user} highContrast={highContrast} />;
      case "fan":
      default:
        return <FanDashboard selectedLanguage={selectedLanguage} />;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 text-teal-500 animate-spin mx-auto" />
          <h1 className="text-sm font-mono tracking-widest text-slate-400 uppercase">
            StadiumPulse Grid Init
          </h1>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <AuthPortal onAuthSuccess={handleAuthSuccess} highContrast={highContrast} />
      </main>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Shared Header bar */}
      <Header
        user={user}
        userRole={userRole}
        selectedLanguage={selectedLanguage}
        setSelectedLanguage={setSelectedLanguage}
        onSignOut={handleSignOut}
      />

      {/* Main content grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Judge Mode Role Swapper Tool */}
        <div className={`p-3 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-teal-950/10 border-teal-900/20 text-teal-400"
        }`}>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-400 shrink-0" />
            <span className={`text-xs font-bold ${highContrast ? "text-yellow-300" : "text-slate-200"}`}>
              Judge Evaluation Mode: Quick-Swap Interfaces
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Quick Swap Role">
            {(["fan", "volunteer", "staff", "organizer"] as const).map((rl) => (
              <button
                key={rl}
                onClick={() => setOverrideRole(rl)}
                className={`px-3 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 focus:ring-offset-slate-950 ${
                  currentRole === rl
                    ? highContrast
                      ? "bg-yellow-300 text-black border-yellow-300"
                      : "bg-teal-600 text-white border-teal-600"
                    : highContrast
                    ? "bg-black text-yellow-300 hover:bg-zinc-900 border-yellow-300"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-250"
                }`}
                aria-checked={currentRole === rl}
                role="radio"
              >
                {rl}
              </button>
            ))}
            {overrideRole && (
              <button
                onClick={() => setOverrideRole(null)}
                className="text-[9px] text-red-400 font-extrabold underline pl-2 focus:outline-none focus:ring-1 focus:ring-red-500 rounded px-1"
                aria-label="Reset role swapper override"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center border-b border-slate-800" aria-label="Primary Portal Navigation">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-t-lg ${
              activeTabToRender === "dashboard"
                ? "border-teal-500 text-teal-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
            aria-selected={activeTabToRender === "dashboard"}
            role="tab"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Role Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab("map")}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-t-lg ${
              activeTabToRender === "map"
                ? "border-teal-500 text-teal-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
            aria-selected={activeTabToRender === "map"}
            role="tab"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Precinct Map
          </button>

          {roleBasedRouteGuard(currentRole, "alignment") && (
            <button
              onClick={() => setActiveTab("alignment")}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-t-lg ${
                activeTabToRender === "alignment"
                  ? "border-teal-500 text-teal-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
              aria-selected={activeTabToRender === "alignment"}
              role="tab"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              Problem Alignment
            </button>
          )}

          {roleBasedRouteGuard(currentRole, "about") && (
            <button
              onClick={() => setActiveTab("about")}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-t-lg ${
                activeTabToRender === "about"
                  ? "border-teal-500 text-teal-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
              aria-selected={activeTabToRender === "about"}
              role="tab"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              Architecture
            </button>
          )}
        </nav>

        {/* Main Tab Render Panel with Error Boundary */}
        <div className="py-4" role="tabpanel">
          <ErrorBoundary fallbackTitle="Widget Telemetry Interrupted">
            {activeTabToRender === "dashboard" && renderDashboardByRole()}
            {activeTabToRender === "map" && <StadiumMap highContrast={highContrast} />}
            {activeTabToRender === "alignment" && roleBasedRouteGuard(currentRole, "alignment") && <AlignmentPage highContrast={highContrast} />}
            {activeTabToRender === "about" && roleBasedRouteGuard(currentRole, "about") && <ArchitecturePage highContrast={highContrast} />}
          </ErrorBoundary>
        </div>
      </main>

      {/* Shared Footer */}
      <footer className="py-6 text-center text-xs text-slate-500 border-t border-slate-800/60 mt-12 bg-slate-900/10">
        <p>© 2026 StadiumPulse AI • FIFA World Cup 2026 Host-Nation Operations Portal</p>
        <p className="text-[10px] mt-1 font-medium text-slate-500">All data generated on this portal is simulated for evaluation purposes.</p>
      </footer>
    </div>
  );
}
