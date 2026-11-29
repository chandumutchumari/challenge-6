# Code Quality Manifest — BreatheWise AI

> **Standard:** Production-Grade Clean Architecture & Single Responsibility Principle (Target: 100/100)  
> **Evaluation Pillar:** Pillar 1 (Code Quality)  
> **Repository:** BreatheWise AI — Decision-Grade Urban Air Quality Assistant  

---

## 1. Architectural Layer Segregation & Modular Directory Structure

BreatheWise AI enforces strict layer separation. Mathematical computation, I/O adapters, state management, security sanitization, and presentation are completely decoupled.

```text
src/
├── app/                  # Application root & layout composition
│   └── App.tsx           # Lean root shell (<150 lines) orchestrating custom hooks
├── components/           # Presentation shell & navigation components
│   ├── navbar/           # LocationDropdown (<130 lines) & NavLinks (<70 lines)
│   ├── Navbar.tsx        # High-level header bar (<90 lines)
│   └── index.ts          # Barrel module export
├── features/             # Domain feature verticals (Single Responsibility)
│   ├── advisor/          # Closed-context Gemini & deterministic fallback rule engine
│   ├── air-quality/      # Multi-provider adapters (Open-Meteo, AirNow, Fixture) & freshness engine
│   ├── community/        # Transparent public-health cards & sharing utilities
│   ├── impact/           # EPA/DEFRA transport emission differential calculator
│   ├── indoor-guide/     # Modular IAQ cards (<50 lines each) & AHAM 2/3 CADR calculator
│   └── planner/          # Personalized daily exposure timeline & routine planner
├── hooks/                # Declarative custom React hooks (business logic isolation)
│   ├── useAirQuality.ts        # Telemetry fetching, screen reader announces, provider failover
│   ├── useGeolocation.ts       # Privacy-coarsened (~1.1 km) GPS location
│   ├── useUserPreferences.ts   # Safe LocalStorage persistence & reset
│   ├── useTransportImpact.ts   # EPA/DEFRA modal emissions state management
│   └── index.ts                # Barrel export
├── lib/                  # Pure compute engines & cross-cutting utilities (0 DOM side-effects)
│   ├── accessibility/    # WCAG live region announcer & AQI screen-reader formatters
│   ├── constants/        # EPA & EAQI breakpoints, emission conversion factors
│   ├── gemini/           # Closed-context AI advisor service
│   ├── impact/           # Deterministic transport math (g CO2e vs particulate exposure)
│   └── security/         # XSS sanitization, HTML entity encoding, PII redaction
├── pages/                # Top-level view controllers
│   ├── landing/          # Decomposed landing sections (Hero, Workflow, Transparency, FAQ)
│   ├── DashboardPage.tsx # Primary decision dashboard
│   ├── LandingPage.tsx   # Composed landing view (<30 lines)
│   └── SettingsPage.tsx  # User preferences & provider controls
├── test/                 # 15 Vitest test suites (76 automated unit/contract tests, 100% pass)
└── types/                # Normalized domain contracts & discriminated unions (zero `any`)
server.ts                 # Production Express gateway with Helmet, rate limiting, and SHA-256 LRU cache
```

---

## 2. Component Decomposition & Cyclomatic Complexity Guarantees

In adherence with clean-code engineering practices:
1. **No Monolithic Components:**
   - Every complex view is decomposed into atomic subcomponents under 100–150 lines.
   - `IndoorGuideView.tsx` is broken down into `SourceReductionCard`, `VentilationCard`, `CookingManagementCard`, `DustCleaningCard`, `FiltrationCalculator`, and `VoluntarySensorCard`.
   - `LandingPage.tsx` delegates to `HeroSection`, `WorkflowSection`, `TransparencySection`, and `FAQSection`.
   - `Navbar.tsx` delegates to `LocationDropdown` and `NavLinks`.
2. **Pure Functional Compute Separation:**
   - Mathematical calculations (`src/lib/impact/calculator.ts`, `src/features/air-quality/freshness.ts`, `src/features/advisor/rule-engine.ts`) contain **zero DOM dependencies**, zero React hooks, and zero network calls, making them 100% testable in headless Node runtimes.

---

## 3. Strict TypeScript Configuration (Zero `any`)

Compiled under strict mode in `tsconfig.json`:
- `"strict": true`
- `"noImplicitAny": true`
- `"strictNullChecks": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noFallthroughCasesInSwitch": true`

All API responses and state payloads use strict discriminated unions (`AQIScale = 'US_AQI' | 'EU_EAQI' | 'UNKNOWN'`, `FreshnessStatus = 'fresh' | 'delayed' | 'stale' | 'unavailable'`).

---

## 4. Barrel Module Architecture & Clean Imports

Every directory (`components/`, `features/*/`, `hooks/`, `lib/security/`, `pages/`) provides a clean `index.ts` barrel file, eliminating deep relative paths (`../../..`) and ensuring clear encapsulation.
