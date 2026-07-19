"use client";

import React, { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, updateProfile } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { seedDatabaseIfEmpty } from "@/lib/dbSeed";
import { KeyRound, Mail, UserPlus, Users, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { sanitizeString } from "@/lib/utils";

interface AuthPortalProps {
  onAuthSuccess: (user: any, role: string) => void;
  highContrast?: boolean;
}

const DEMO_ACCOUNTS = [
  { role: "fan", email: "fan@stadiumpulse.ai", name: "Demo Fan", label: "Spectator / Fan", desc: "Wayfinding concierge, smart carbon transit tool" },
  { role: "volunteer", email: "volunteer@stadiumpulse.ai", name: "Demo Volunteer", label: "Official Volunteer", desc: "Report operational incidents & support attendees" },
  { role: "staff", email: "staff@stadiumpulse.ai", name: "Demo Venue Staff", label: "Venue Staff", desc: "Manage gates, edit crowd metrics, resolve incidents" },
  { role: "organizer", email: "organizer@stadiumpulse.ai", name: "Demo Organizer", label: "Tournament Director", desc: "Real-time Ops Copilot, crowd bottlenecks, executive summaries" },
];

const DEFAULT_PASSWORD = "stadiumpulse126";

export function AuthPortal({ onAuthSuccess, highContrast }: AuthPortalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("fan");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Helper to sync or register standard demo accounts seamlessly on demand
  const handleDemoLogin = async (demo: typeof DEMO_ACCOUNTS[0]) => {
    setLoading(true);
    setError(null);
    setStatusMessage(`Preparing safe sandbox environment for ${demo.name}...`);
    try {
      // Make sure the general Firestore collections are seeded for a smooth demo!
      await seedDatabaseIfEmpty();

      let userCred;
      try {
        // Try logging in
        userCred = await signInWithEmailAndPassword(auth, demo.email, DEFAULT_PASSWORD);
      } catch (signInErr: any) {
        // If account doesn't exist, create it!
        if (signInErr.code === "auth/user-not-found" || signInErr.code === "auth/invalid-credential") {
          setStatusMessage(`Registering ${demo.name} profile in Firebase Auth...`);
          userCred = await createUserWithEmailAndPassword(auth, demo.email, DEFAULT_PASSWORD);
          await updateProfile(userCred.user, { displayName: demo.name });
        } else {
          throw signInErr;
        }
      }

      const user = userCred.user;
      setStatusMessage(`Writing role policy mappings directly to Firestore...`);

      // Enforce role in Firestore user record
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(userDocRef, {
        uid: user.uid,
        email: user.email,
        name: sanitizeString(demo.name, 100),
        role: demo.role,
        createdAt: new Date().toISOString(),
      }, { merge: true });

      setStatusMessage("Login successful! Launching dashboard...");
      setTimeout(() => {
        onAuthSuccess(user, demo.role);
        setLoading(false);
        setStatusMessage(null);
      }, 500);

    } catch (err: any) {
      console.error("Demo login fail:", err);
      setError(`Seeding or authenticating demo account failed: ${err.message}`);
      setLoading(false);
      setStatusMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Seed if empty just to be safe
      await seedDatabaseIfEmpty();

      if (isLogin) {
        // Log in
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        const user = userCred.user;

        // Fetch user role from Firestore
        const userDoc = await getDoc(doc(db, "users", user.uid));
        let userRole = "fan";
        if (userDoc.exists()) {
          userRole = userDoc.data().role || "fan";
        } else {
          // If profile missing, create default Spectator profile
          await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            name: user.displayName || "Spectator",
            role: "fan",
            createdAt: new Date().toISOString()
          });
        }

        onAuthSuccess(user, userRole);
      } else {
        // Sign up
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCred.user;
        await updateProfile(user, { displayName: sanitizeString(name, 100) });

        // Save Firestore profile with picked role
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          name: sanitizeString(name, 100),
          role: role,
          createdAt: new Date().toISOString(),
        });

        onAuthSuccess(user, role);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero Welcome */}
      <div className="text-center mb-10">
        <span className="text-xs font-bold font-mono tracking-widest text-teal-400 bg-teal-950/30 px-3 py-1 rounded-full border border-teal-900/55 uppercase">
          Tournament Portal
        </span>
        <h2 className="text-4xl font-extrabold text-white mt-3 font-display tracking-tight">
          StadiumPulse AI
        </h2>
        <p className="text-slate-400 mt-2 max-w-lg mx-auto text-sm">
          Unified command and concierge platform for the FIFA World Cup 2026™. Real-time data synthesis, routing, and operational intelligence.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-stretch">
        {/* Left: Quick Access Demo Cards for judges (Highest priority) */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900/80 backdrop-blur border-slate-800 shadow-2xl"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-teal-400" />
              <h3 className="text-lg font-bold font-display text-white">One-Click Sandbox Login</h3>
            </div>
            <p className="text-xs text-slate-400 mb-6">
              Skip traditional registration. Click any persona below to immediately populate the simulator and load the corresponding interface.
            </p>

            <div className="space-y-3">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.role}
                  disabled={loading}
                  onClick={() => handleDemoLogin(demo)}
                  className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all ${
                    highContrast
                      ? "border-yellow-300 hover:bg-zinc-900 bg-black text-yellow-300"
                      : "bg-slate-950 border-slate-850 hover:border-teal-500/50 hover:bg-slate-900/60 group"
                  }`}
                  aria-label={`Log in as ${demo.name} (${demo.label})`}
                >
                  <div className={`p-2 rounded-lg mt-0.5 transition-colors ${
                    highContrast ? "border border-yellow-300" : "bg-teal-500/10 text-teal-400 group-hover:bg-teal-500/20"
                  }`}>
                    <Users className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-display text-slate-200 group-hover:text-teal-400 truncate">{demo.name}</span>
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {demo.role}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-400 mt-0.5">{demo.label}</p>
                    <p className="text-[10px] text-slate-500 mt-1 italic">{demo.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-500 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span>Pre-seeded realistic stadium and incident telemetry included.</span>
          </div>
        </div>        {/* Right: Traditional Authentication Form */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
          highContrast ? "border-yellow-300 bg-black text-yellow-300" : "bg-slate-900/80 backdrop-blur border-slate-800 shadow-2xl"
        }`}>
          <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-2 mb-6">
              {isLogin ? <KeyRound className="h-5 w-5 text-teal-400" /> : <UserPlus className="h-5 w-5 text-teal-400" />}
              <h3 className="text-lg font-bold font-display text-white">
                {isLogin ? "Sign In with Credentials" : "Create Host-Nation Account"}
              </h3>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg border border-red-900 bg-red-950/40 text-red-400 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="signup-name">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full text-sm rounded-lg p-2.5 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-medium"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="auth-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@stadiumpulse.ai"
                    className="w-full text-sm rounded-lg pl-10 pr-4 py-2.5 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="auth-password">
                  Security Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-sm rounded-lg p-2.5 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-medium"
                />
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1" htmlFor="signup-role">
                    Select Your Role
                  </label>
                  <select
                    id="signup-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full text-sm rounded-lg p-2.5 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-950 text-slate-100 font-bold"
                  >
                    <option value="fan">Fan (Spectator View)</option>
                    <option value="volunteer">Volunteer (Incident Reporter)</option>
                    <option value="staff">Venue Staff (Gate & Bin Operations)</option>
                    <option value="organizer">Organizer (Command Center & Copilot)</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-850/50 text-white font-bold rounded-lg text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying Credentials...
                </span>
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Register Profile"
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-bold text-teal-400 hover:text-teal-300 focus:outline-none focus:underline"
            >
              {isLogin ? "Need a custom profile? Create account" : "Already registered? Sign In instead"}
            </button>
          </div>
        </div>
      </div>

      {/* Loading Status Backdrop overlay */}
      {loading && statusMessage && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center border border-slate-800 animate-pulse">
            <Loader2 className="h-10 w-10 text-teal-400 animate-spin mx-auto mb-4" />
            <h4 className="text-sm font-bold text-slate-250 font-display">Provisioning Cloud Session</h4>
            <p className="text-xs text-slate-400 mt-1 font-medium">{statusMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
