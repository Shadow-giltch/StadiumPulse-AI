"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type FontSize = "sm" | "base" | "lg" | "xl";

interface AccessibilityContextType {
  highContrast: boolean;
  fontSize: FontSize;
  simplified: boolean;
  srAnnouncement: string;
  toggleHighContrast: () => void;
  setFontSize: (size: FontSize) => void;
  toggleSimplified: () => void;
  announceToScreenReader: (message: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [fontSize, setFontSizeState] = useState<FontSize>("base");
  const [simplified, setSimplified] = useState<boolean>(false);
  const [srAnnouncement, setSrAnnouncement] = useState<string>("");

  // Load from localStorage on client boot
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedContrast = localStorage.getItem("sp_high_contrast") === "true";
      const savedFontSize = (localStorage.getItem("sp_font_size") as FontSize) || "base";
      const savedSimplified = localStorage.getItem("sp_simplified") === "true";

      setTimeout(() => {
        setHighContrast(savedContrast);
        setFontSizeState(savedFontSize);
        setSimplified(savedSimplified);
      }, 0);
    }
  }, []);

  const toggleHighContrast = () => {
    setHighContrast((prev) => {
      const newVal = !prev;
      localStorage.setItem("sp_high_contrast", String(newVal));
      return newVal;
    });
  };

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
    localStorage.setItem("sp_font_size", size);
  };

  const toggleSimplified = () => {
    setSimplified((prev) => {
      const newVal = !prev;
      localStorage.setItem("sp_simplified", String(newVal));
      return newVal;
    });
  };

  const announceToScreenReader = (message: string) => {
    setSrAnnouncement(message);
    // Clear after short delay to allow repeats of same announcement
    setTimeout(() => {
      setSrAnnouncement((curr) => (curr === message ? "" : curr));
    }, 4000);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        highContrast,
        fontSize,
        simplified,
        srAnnouncement,
        toggleHighContrast,
        setFontSize,
        toggleSimplified,
        announceToScreenReader,
      }}
    >
      <div
        className={`min-h-screen transition-colors duration-200 ${
          highContrast ? "bg-black text-yellow-300 font-bold" : "bg-slate-50 text-slate-800"
        } ${
          fontSize === "sm"
            ? "text-sm"
            : fontSize === "lg"
            ? "text-lg"
            : fontSize === "xl"
            ? "text-xl"
            : "text-base"
        }`}
      >
        {/* ARIA Live Region for screen readers */}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only select-none pointer-events-none absolute w-px h-px overflow-hidden"
        >
          {srAnnouncement}
        </div>
        {children}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}
