# StadiumPulse AI: Smart Stadium & Tournament Operations Platform

StadiumPulse AI is a state-of-the-art, high-performance Smart Stadium and Tournament Operations Platform designed specifically for the FIFA World Cup 2026™. The application integrates real-time crowd dynamics, operational triage, multilingual accessibility, and intelligent decision support across fan, volunteer, staff, and tournament organizer dashboards.

---

## Architecture Overview

StadiumPulse AI is built using **Next.js 15+ (App Router)** with a **Full-Stack Serverless Architecture**. 
- **Frontend Client-Side Views**: Styled with **Tailwind CSS (v4)** for responsive layout accuracy. Includes accessibility presets (high-contrast, text sizing, and plain English modes).
- **Client-Side State & Multi-role Management**: Dynamic user context is loaded from **Firebase Authentication** and synchronized via **Firestore**.
- **Server-side API Handlers**: Built as Next.js API Routes (`/app/api/*`) to isolate secure operations, external directions calls, rate limiting, and private **Google Gemini API** secret key keys.
- **AI Engine (Gemini SDK)**: Leveraging `@google/genai` server-side, with a high-performance **TTL caching engine** to reduce latency and eliminate duplicate model calls.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        StadiumPulse Client (SPA)                       │
├───────────────────┬───────────────────┬────────────────┬───────────────┤
│   Fan Dashboard   │  Volunteer Portal │ Venue Staff DB │ Organizer Hub │
└─────────┬─────────┴─────────┬─────────┴────────┬───────┴───────┬───────┘
          │                   │                  │               │
          ▼                   ▼                  ▼               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      Firebase Client Auth / DB                         │
│   • Persistent User Accounts                                           │
│   • Firestore Live Incident Queue, Smart Bin Rates & Gates telemetry   │
└─────────────────────────────────┬──────────────────────────────────────┘
                                  │ Secure API calls
                                  ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Next.js Server API Routes                       │
│   • /api/gemini/chat      • /api/gemini/triage                         │
│   • /api/gemini/copilot   • /api/gemini/summary                        │
│   • /api/route/directions (Google Maps integration proxy)              │
└─────────────────────────────────┬──────────────────────────────────────┘
                                  │
                                  ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  Gemini AI Models & Directions SDK                     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 8 Core Features: Code Mapping

Each of the 8 core features of StadiumPulse AI maps directly to specific source files or directories:

### 1. Navigation & Wayfinding
* **Description**: Fully integrated SVG Concourse Wayfinder showing real-time pathfinding, walking durations, step-by-step directions, and accessibility-specific routing.
* **Core Files/Folders**:
  - `components/StadiumMap.tsx`: Interactive SVG maps with live start/end node coordinate pathfinders.
  - `app/api/route/directions/route.ts`: Secure server proxy calculating walk durations and path translations.
  - `lib/operations.ts` (`calculateRouteDistance`): Pure, testable fallback walking time and ADA distance calculations.

### 2. Crowd Management
* **Description**: Live Heatmaps, capacity meters, and bottleneck warning signals dynamically generated to coordinate high-volume spectator gates.
* **Core Files/Folders**:
  - `components/StaffDashboard.tsx` & `components/OrganizerDashboard.tsx`: Controls to monitor gates, update wait times, and view live heatmap displays.
  - `lib/operations.ts` (`evaluateCrowdDensity`): Core threshold logic triggering yellow/red alerts when densities exceed safe parameters (70% & 85%).
  - `tests/operations.test.ts`: Automated unit tests validating safety zones and critical capacity alerts.

### 3. Comprehensive Accessibility
* **Description**: Global headers with instant high-contrast modes, flexible font sizing, screen-reader optimized elements (ARIA announcements), and a "Simplify response" mode.
* **Core Files/Folders**:
  - `lib/accessibility.tsx` (`AccessibilityProvider`): Globally available React context preserving screen choices.
  - `components/Header.tsx`: Toolbar exposing high-contrast, text scaling, and plain-language switches.
  - `app/api/gemini/chat/route.ts`: Incorporates accessible language/plain-language rules into model instructions when simplicity is toggled.

### 4. Smart Transportation & Transit Coordination
* **Description**: Calculate schedules, track shuttle coordinates, view delay updates, and compute carbon offsets.
* **Core Files/Folders**:
  - `components/FanDashboard.tsx`: Interactive form querying city hub coordinates with integrated emission computations.

### 5. Sustainability Metrics
* **Description**: Compiles environmental impact statements for spectators, and maps smart-bin capacities for venue clean-up crews with AI-optimized routing.
* **Core Files/Folders**:
  - `components/FanDashboard.tsx`: Trip carbon comparison engines.
  - `components/OrganizerDashboard.tsx` (`calculateSuggestedBinRoute`): Real-time fill sensors computing collection routes for high-capacity locations.

### 6. Multilingual AI Assistant
* **Description**: Language choices map server-side to the Gemini system instructions, modifying response languages automatically.
* **Core Files/Folders**:
  - `components/Header.tsx`: Language selector dropdown supporting 8 global languages.
  - `app/api/gemini/chat/route.ts`, `/triage/route.ts`, `/copilot/route.ts`, `/summary/route.ts`: Proxies passing user-specified language locales to systemic Gemini models.

### 7. Operational Intelligence
* **Description**: Single-click compiler pulling real-time incident reports, staffing summaries, and peak densities into executive briefings.
* **Core Files/Folders**:
  - `app/api/gemini/summary/route.ts`: Generates professional Ops Briefings based on active incidents and notes.
  - `components/OrganizerDashboard.tsx`: Operational intelligence command board.

### 8. Real-Time Decision Support
* **Description**: "Ops Copilot" console that processes telemetry signals to supply prioritized command suggestions with signal-derived rationales.
* **Core Files/Folders**:
  - `app/api/gemini/copilot/route.ts`: Receives full-system JSON state and performs reasoning steps.
  - `components/OrganizerDashboard.tsx`: Dynamic Copilot terminal.

---

## Performance Optimizations Applied

1. **Narrowly-Scoped Database Queries**: Refined Firebase fetches (`StaffDashboard`, `OrganizerDashboard`) to retrieve only the latest 50 incident reports using sorted Firestore limits (`limit(50)`), preventing collection flooding and protecting client bandwidth.
2. **High-Performance Gemini TTL Cache**: Created `/lib/geminiCache.ts` to implement standard SHA-256 caching on all server-side Gemini routes, preventing expensive, redundant model calls on repeated user actions.
3. **Heavy Component Lazy Loading**: Transformed main bundle routing in `app/page.tsx` utilizing Next.js dynamic imports (`next/dynamic`), optimizing initial page speed and bundle weight.
4. **Debounced Search Controls**: Integrated custom `/hooks/useDebounce.ts` for incident feeds across Staff and Organizer views, ensuring smooth UI typing and avoiding heavy filtering processes on every keystroke.
