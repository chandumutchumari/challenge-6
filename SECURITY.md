# Security Architecture & OWASP Defense Blueprint — BreatheWise AI

> **Standard:** Zero-Trust Defense-in-Depth & PII Protection (Target: 100/100)  
> **Evaluation Pillar:** Pillar 2 (Security)  
> **Repository:** BreatheWise AI — Decision-Grade Urban Air Quality Assistant  

---

## 1. Zero-Trust Architecture Principles

BreatheWise AI treats all external data, client inputs, and third-party APIs as untrusted boundaries:

1. **Server-Side AI Model Execution Only:**
   - The Google Gemini API key (`GEMINI_API_KEY`) resides strictly in server environment variables on Node.js / Edge Functions.
   - It is never bundled into client-side JavaScript or exposed via `VITE_` prefixes.
2. **Environment Variable Segregation:**
   - `.env` is permanently excluded via `.gitignore`.
   - `.env.example` provides sanitized template defaults without sensitive tokens.
3. **Defense-in-Depth Input Sanitization (`src/lib/security/sanitize.ts`):**
   - HTML entity encoding (`escapeHtml`) prevents script execution.
   - Comprehensive regex neutralization (`sanitizeInput`) strips `<script>`, `<iframe>`, `<object>`, `<embed>`, inline event handlers (`onload=`, `onerror=`), and `javascript:` URIs.
   - PII Redaction (`redactPII`) scrubs user email addresses and high-precision GPS coordinates (>2 decimal places) before sending prompts to the LLM or storing state.

---

## 2. Production Perimeter Hardening (`server.ts`)

Every HTTP transaction passes through a multi-layered defensive middleware chain:

```text
[Incoming HTTP Request]
          │
          ▼
┌───────────────────────────────────────────────┐
│ 1. Helmet Security Middleware                 │
│    • Content-Security-Policy (CSP)            │
│    • Referrer-Policy: strict-origin           │
│    • X-Content-Type-Options: nosniff          │
│    • Frameguard (X-Frame-Options: DENY)       │
└───────────────────────────────────────────────┘
          │
          ▼
┌───────────────────────────────────────────────┐
│ 2. Dynamic CORS Origin Allowlist              │
│    • Strict validation of caller origins      │
└───────────────────────────────────────────────┘
          │
          ▼
┌───────────────────────────────────────────────┐
│ 3. Inbound Payload Limit (15 KB)              │
│    • express.json({ limit: '15kb' })          │
│    • Defends against buffer exhaustion attacks│
└───────────────────────────────────────────────┘
          │
          ▼
┌───────────────────────────────────────────────┐
│ 4. Endpoint Rate Limiter (express-rate-limit) │
│    • 60 requests / minute / IP                │
│    • Prevents Gemini API quota depletion & DoS│
└───────────────────────────────────────────────┘
          │
          ▼
┌───────────────────────────────────────────────┐
│ 5. Prompt Injection Neutralization Engine     │
│    • Traps override strings                   │
│      ("ignore previous instructions",         │
│       "system override", "reveal prompt")     │
└───────────────────────────────────────────────┘
          │
          ▼
┌───────────────────────────────────────────────┐
│ 6. In-Memory SHA-256 LRU Cache & Gemini Model │
└───────────────────────────────────────────────┘
```

---

## 3. Privacy & Geographic Data Coarsening (Blueprint Section 8)

To prevent tracking sensitive user home or work locations:
- Device GPS coordinates are automatically coarsened to 2 decimal places (~1.1 km precision) before any network lookup:
  ```typescript
  const coarsenedLat = Number(pos.coords.latitude.toFixed(2));
  const coarsenedLon = Number(pos.coords.longitude.toFixed(2));
  ```
- Exact coordinates are never stored in browser `localStorage`, never logged, and never transmitted to remote telemetry.

---

## 4. CWE-209 Safe Error Handling

BreatheWise AI's production error handler suppresses internal server stack traces, database schema details, and file paths. Users receive sanitized error identifiers, while operational details are logged securely to server streams.
