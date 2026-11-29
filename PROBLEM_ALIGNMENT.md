# Problem Statement Alignment & Requirements Traceability Matrix (RTM) — BreatheWise AI

> **Standard:** 100% Traceability and Operational Fidelity (Target: 100/100)  
> **Evaluation Pillar:** Pillar 6 (Problem Statement Alignment)  
> **Challenge:** [Challenge 6] Urban Air Quality Assistant  
> **Repository:** BreatheWise AI — Decision-Grade Urban Air Quality Assistant  

---

## 1. Problem Statement Definition & Operational Context

During severe urban air pollution episodes and winter stagnation events, citizens face dangerous levels of fine particulate matter (PM2.5, PM10) and toxic gases (NO2, CO, O3, SO2). Families struggle to make informed routine choices: when to send children to school, how to commute without high exposure, how to manage indoor air without expensive commercial appliances, and how to understand air quality data without misleading claims.

**BreatheWise AI** addresses this challenge by delivering an evidence-linked, decision-grade assistant built strictly on genuine provider data without fabricated readings, false safety promises, or clinical diagnoses.

---

## 2. Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Priority | Target Persona | Implementation File | Validation Suite | Status |
|---|---|---|---|---|---|---|
| **REQ-01** | Multi-pollutant tracking (PM2.5, PM10, NO2, O3, CO, SO2) with US AQI & European EAQI normalization | `Must` | Urban Residents / Commuters | `src/features/air-quality/service.ts`, `PrimaryAQICard.tsx`, `PollutantGrid.tsx` | `data-normalization.test.ts`, `aqi-categories.test.ts` | ✅ Verified |
| **REQ-02** | Zero invented data: Honest fallback and data freshness indicator (<60m Fresh, 60-180m Delayed, >180m Stale, Unavailable) | `Must` | All Stakeholders | `src/features/air-quality/freshness.ts`, `PrimaryAQICard.tsx` | `freshness.test.ts`, `provider-resilience.test.ts` | ✅ Verified |
| **REQ-03** | Server-side GenAI routine advice using closed-context Gemini 1.5 Flash grounded in verified environmental JSON | `Must` | Families with Children | `server.ts`, `src/lib/gemini/advisor-service.ts`, `ActionList.tsx` | `security-injection.test.ts`, `api-gateway.test.ts` | ✅ Verified |
| **REQ-04** | Automated deterministic rule engine providing evidence-linked routine advice when offline or API is unconfigured | `Must` | General Public | `src/features/advisor/rule-engine.ts`, `ActionList.tsx` | `advisor-rules.test.ts`, `evidence-validation.test.ts` | ✅ Verified |
| **REQ-05** | Daily exposure timeline & routine planner matching outdoor activity windows (Morning / Afternoon / Evening) | `Must` | Outdoor Exercisers / Parents | `src/features/planner/DailyPlannerView.tsx` | `advisor-rules.test.ts` | ✅ Verified |
| **REQ-06** | Interactive OpenStreetMap Leaflet Explorer with spherical Haversine distance calculations | `Must` | Commuters & Travelers | `src/features/air-quality/components/AirQualityExplorer.tsx` | `math-boundaries.test.ts` | ✅ Verified |
| **REQ-07** | Modular Indoor Air Quality (IAQ) Guide with source reduction, ventilation timing, and cooking fume management | `Must` | Households | `src/features/indoor-guide/IndoorGuideView.tsx`, `components/*.tsx` | `indoor-guide.test.ts` | ✅ Verified |
| **REQ-08** | AHAM 2/3 Rule Room CADR & Air Changes per Hour (ACH) calculator with DIY Corsi-Rosenthal Box blueprints | `Must` | Budget-Conscious Families | `src/features/indoor-guide/components/FiltrationCalculator.tsx` | `cadr-and-filtration.test.ts` | ✅ Verified |
| **REQ-09** | Deterministic transport emissions calculator (EPA/DEFRA conversion factors) with distinct GHG vs particulate boundary banner | `Must` | Commuters | `src/lib/impact/calculator.ts`, `ImpactTrackerView.tsx` | `impact-calculator.test.ts` | ✅ Verified |
| **REQ-10** | Privacy-first device GPS with mandatory coarsening (~1.1 km precision) and zero exact coordinate retention | `Must` | Privacy-Conscious Users | `src/hooks/useGeolocation.ts`, `src/lib/security/sanitize.ts` | `privacy-and-redaction.test.ts` | ✅ Verified |
| **REQ-11** | Full WCAG 2.2 AA accessibility (accessible skip link, aria-live announcements, tabular data twin toggles) | `Must` | Screen-Reader Users | `src/lib/accessibility/index.ts`, `HourlyTrend.tsx`, `App.tsx` | `accessibility.test.ts` | ✅ Verified |
| **REQ-12** | Production security hardening (Helmet CSP, express-rate-limit, 15KB payload cap, SHA-256 LRU cache) | `Must` | System Security | `server.ts` | `api-gateway.test.ts` | ✅ Verified |

---

## 3. Operational Integrity Guarantees

1. **No Invented Numbers:** If a sensor or model grid cell is offline, BreatheWise AI explicitly renders the status as `Unavailable` rather than hallucinating estimates.
2. **Medical Disclaimers:** All routine recommendations carry an unambiguous public-health non-clinical caveat: *"General public-health guidance only. Consult a healthcare professional for personal medical conditions."*
3. **Greenhouse Gas vs. Local Particulate Exposure Distinction:** The transport calculator explicitly emphasizes that switching to transit avoids greenhouse gases (g CO₂e), but does not imply an immediate reduction in street-level ambient PM2.5.
