# Accessibility Standards & WCAG 2.2 AA Compliance — BreatheWise AI

> **Standard:** WCAG 2.2 Level AA Full Compliance (Target: 100/100)  
> **Evaluation Pillar:** Pillar 5 (Accessibility & Inclusivity)  
> **Repository:** BreatheWise AI — Decision-Grade Urban Air Quality Assistant  

---

## 1. Compliance Baseline & Core Principles

BreatheWise AI is engineered to meet **WCAG 2.2 Level AA** standards, ensuring barrier-free access for users with diverse abilities during critical smog events:

- **Perceivable:** High-contrast text tokens (minimum 4.5:1 ratio for normal text, 3:1 for large text); tabular text twins for all visual graphs.
- **Operable:** Complete keyboard navigability without mouse traps; visible focus indicators on all interactive elements.
- **Understandable:** Predictable tab navigation, clear error announcements, and plain-language public-health explanations.
- **Robust:** Strict semantic HTML5 landmarks and WAI-ARIA live regions.

---

## 2. Accessible Skip Link (WCAG SC 2.4.1 Bypass Blocks)

An accessible skip-link is positioned as the very first element in the DOM (`src/app/App.tsx`):

```tsx
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-teal-400 focus:text-navy-950 focus:font-bold focus:rounded-lg focus:shadow-2xl focus:outline-none focus:ring-2 focus:ring-white transition-all"
>
  Skip to main content
</a>
```
Keyboard users pressing `Tab` on page load immediately receive focus on this link, allowing them to bypass navigation directly to `#main-content`.

---

## 3. Dynamic Screen Reader Announcements (`aria-live="polite"`)

Whenever a user selects a new location or refreshes air quality telemetry, the `announceToScreenReader()` utility (`src/lib/accessibility/index.ts`) updates an off-screen live region:

```tsx
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
  let liveRegion = document.getElementById('breathewise-a11y-live-region');
  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.id = 'breathewise-a11y-live-region';
    liveRegion.className = 'sr-only';
    liveRegion.setAttribute('aria-live', priority);
    liveRegion.setAttribute('aria-atomic', 'true');
    document.body.appendChild(liveRegion);
  }
  liveRegion.textContent = message;
}
```

---

## 4. The "Twin Representation" Rule for Data Visualizations (WCAG SC 1.1.1)

Visual charts and heatmaps can exclude visually impaired screen-reader users. BreatheWise AI provides **accessible structured data tables** for all trend visualizations:

- In `src/features/air-quality/components/HourlyTrend.tsx`, an accessible button toggles between the visual trend bar chart and an accessible HTML `<table>` with explicit `<th>` and `<td>` headers reporting hourly timestamps, AQI numerical values, and qualitative health categories.

---

## 5. Keyboard Navigation & Focus State Management

All interactive controls feature distinct outline focus states:
- Focus ring: `focus:ring-2 focus:ring-teal-400 focus:outline-none`.
- Modals and drawers (`AIAssistantDrawer.tsx`) trap focus and close cleanly via the `Escape` key.
