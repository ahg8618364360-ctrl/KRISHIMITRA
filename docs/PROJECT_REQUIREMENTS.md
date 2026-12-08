# KrishiMitra — Project Requirements Specification

> **Status:** Architecture & Planning Approved with Refinements (No application code, packages, or external services are provisioned yet.)

## 1. Executive Summary

**KrishiMitra** ("Farmer's Friend") is a mobile-first, bilingual (**Kannada and English**) AI-powered agricultural assistance platform tailored for farmers in **Karnataka, India**. It provides practical, localized farming guidance covering AI agricultural assistance (text-first, with a modular voice path), image-based crop disease screening, local weather forecasts, Karnataka APMC market prices, crop recommendations, and fertilizer/pesticide safety guidance.

The platform is engineered around the real-world constraints of rural Karnataka: budget Android smartphones, intermittent 2G/3G/4G mobile connectivity, varying literacy levels, strict operational affordability, and zero unnecessary hosting spend during local development.

---

## 2. Target Users & Personas

| Persona | Profile | Core Needs | Constraints |
| :--- | :--- | :--- | :--- |
| **Smallholder Farmer (Primary)** | Owns 1–5 acres in districts like Mandya, Belagavi, Raichur, Hassan, or Kalaburagi; prefers Kannada. | Quick pest/disease screening, authentic mandi prices with dates before selling, rain alerts before spraying/harvesting. | Entry-level Android phone, small data pack, slow internet, prefers simple taps and clear Kannada. |
| **Progressive / Commercial Farmer** | Grows horticulture/cash crops (arecanut, coffee, sugarcane, tomato, chilli); bilingual. | Stage-wise cultivation guidance, safe nutrient planning, multi-plot tracking. | Needs reliable, repeatable recommendations and historical diagnosis logs. |
| **Agri-Youth / Farmer Family Member** | Assists parents with smartphone apps; comfortable in English or Kannada. | Fast onboarding, clear visual UI, ability to save/review advisories. | Wants low-friction registration and quick dashboard overview. |

---

## 3. Geographic & Agricultural Context (Karnataka)

- **Administrative Hierarchy:** State (Karnataka) → District (31 districts) → Taluk → Village.
- **Agro-Climatic Zones:** Platform data models and AI prompts account for Karnataka's 10 agro-climatic zones (e.g., Coastal, Hilly/Malnad, Northern Dry, Southern Dry, Central Dry).
- **Seasons:** *Kharif* (Mungaru, June–Sept), *Rabi* (Hingaru, Oct–Jan), and *Summer/Zaid* (Feb–May).
- **Units:** Land area commonly expressed in **Acres / Guntas** (normalized internally to acres); market prices in **INR per Quintal (100 kg)**.
- **Languages:** Kannada (`kn`) and English (`en`) as first-class UI and AI interaction languages.

---

## 4. Functional Requirements

### FR-01: Farmer Registration, Authentication & PIN Recovery
- **Registration & Login (MVP Approved):** Farmers register and log in using their **10-digit Indian mobile number** (`+91`) and a **6-digit numeric PIN** (`^\d{6}$`) hashed with **Argon2id**.
- **Phone Verification Distinction:** Registration via 6-digit PIN does **not** equate to an SMS-verified phone number. User records explicitly track `is_phone_verified` (`false` at MVP registration) separately from account creation, with a future upgrade path to SMS OTP verification.
- **Brute-Force Protection:** Strict IP and per-phone rate limiting plus temporary account lockouts after repeated failed PIN attempts.
- **Session Persistence:** Short-lived JWT access tokens + hashed, revocable rotating refresh tokens stored in PostgreSQL.
- **Safe PIN Recovery:** Supports a secure PIN reset/recovery flow using one-time recovery codes generated at registration (and/or future verified SMS OTP or admin-verified recovery with mandatory security audit logging) without exposing trivial unverified takeover paths.

### FR-02: Farmer Profile & Farm Information
- Farmers manage personal details (name, phone, verification badge, preferred language `kn`/`en`) and one or more farm profiles.
- Farm attributes: farm nickname, district, taluk, village, land size (acres/guntas), soil type (red, black/regur, laterite, alluvial, loamy), irrigation type (rainfed, borewell, canal, drip), and primary crops grown.
- Farm context automatically enriches AI prompts, weather lookups, and crop recommendations.

### FR-03: Kannada & English Language Selection
- Global language switcher accessible from the landing page, navigation header, and profile settings.
- Persists language preference locally (for instant unauthenticated UI rendering) and on the backend user profile.
- All UI labels, error messages, crop names (`kn` + `en`), weather advisories, and AI responses adapt to the selected language.

### FR-04: Professional Landing Page & Farmer Dashboard
- **Landing Page:** Clear, lightweight mobile-first entry page in Kannada and English explaining KrishiMitra's capabilities with direct Registration / Login actions.
- **Farmer Dashboard:** Single-screen mobile-first home view:
  - Personalized greeting + active farm/taluk badge.
  - Today's cached weather summary (with explicit timestamp) & farming suitability indicator.
  - Recent official APMC market prices for relevant crops/districts (always displaying commodity, market, price date, and source — never fictional or unlabeled data).
  - Quick action tiles: **Ask AI**, **Scan Crop Disease**, **Crop Advice**, **Fertilizer Guide**, **Market Prices**.
  - Recent AI/disease consultation history.

### FR-05: AI Farming Assistant (Text-First + Modular Voice Path)
- **MVP Priority (Text-First):** Conversational Q&A in Kannada and English powered by the **Gemini API** (backend-only), grounded with the farmer's profile (district, soil, season, crops) and structured agricultural safety guardrails.
- Maintains conversation threads per farmer for natural follow-up questions.
- **Modular Voice Architecture (Post-MVP / Non-Blocking):** Speech input (STT) and read-aloud output (TTS) are designed behind a replaceable `SpeechProvider` interface. Browser Web Speech API will be tested on actual Android devices after text MVP, with **Sarvam AI** or **Bhashini** evaluated next if higher Kannada dialect accuracy is needed. Voice support is explicitly **not** a blocker for the first working release.

### FR-06: Crop Disease Detection from Uploaded Images
- Farmers capture or upload a photo of an affected leaf, stem, or fruit, optionally adding crop name and symptoms.
- Client-side image compression before upload (target ≤ 400 KB WebP/JPEG) to succeed on slow rural mobile data.
- Backend validates file size and magic-byte file type, **strips EXIF and unnecessary personal metadata**, verifies authorization, stores the image privately in **Cloudflare R2** (via modular storage interface), and invokes Gemini multimodal vision analysis.
- Structured diagnosis output includes: likely condition (`en` + `kn`), confidence/uncertainty level, observed symptoms, immediate cultural/organic steps, general chemical guidance, and mandatory safety/KVK verification disclaimers.

### FR-07: Crop Recommendations & Cultivation Guidance
- Given farm parameters (district/zone, soil type, water availability, season, land size), recommends suitable crops with duration, water needs, and cultivation calendar stages (land preparation, seed selection, sowing, irrigation, weeding, harvesting).

### FR-08: Weather Information
- Initially powered by **Open-Meteo** behind a modular `WeatherProvider` interface.
- Displays current conditions, short-term outlook, and 5–7 day forecast for the farmer's taluk/district alongside practical farming advisories (e.g., avoid spraying before rain).
- Cached in PostgreSQL with explicit `fetched_at` and `is_stale` indicators so users always know the freshness of weather data.

### FR-09: Agricultural Market Prices (Mandi / APMC)
- Powered by official **Agmarknet / data.gov.in** APIs behind a modular `MarketPriceProvider` interface (API accessibility to be verified prior to backend implementation).
- Displays commodity, variety, APMC market name, district, min/modal/max price (INR/quintal), **price date**, and **data source**.
- **Strict Authenticity Rule:** Never invent fictional mandi prices and never present cached/historical prices as live prices. When upstream data is unavailable, display the last verified snapshot with its exact `price_date` and `source`, or an explicit "Data temporarily unavailable" state.

### FR-10: Fertilizer & Pesticide Guidance
- Crop- and growth-stage-specific nutrient (NPK / organic manure / micronutrient) and pest management guidance.
- **Mandatory Safety Guardrail:** AI fertilizer and pesticide recommendations must never be presented as guaranteed professional or agronomic prescriptions. Outputs must explicitly advise checking product labels, wearing PPE, observing pre-harvest intervals, and consulting local Raitha Samparka Kendra / Krishi Vigyan Kendra (KVK) officers.

---

## 5. Non-Functional Requirements

| Category | Target / Requirement |
| :--- | :--- |
| **Mobile-First & PWA** | Usable on 360px–414px screens; ≥ 44×44 px touch targets; high-contrast outdoor-readable UI; installable PWA with offline shell caching. |
| **Low-Bandwidth Performance** | Initial JS bundle target < 200 KB gzipped; client-compressed uploads (≤ 400 KB); API pagination; gzip/brotli responses; cached dashboard/weather/mandi reads. |
| **Reliability & Honesty** | Localized friendly errors; graceful stale-cache fallback with explicit timestamps; zero fabricated prices or overconfident AI claims. |
| **Security & Privacy** | Zero secrets in frontend; Argon2id PIN hashing; hashed revocable refresh tokens; security audit logging; EXIF/personal metadata stripping on images; strict upload validation and authorization. |
| **Data Retention & Deletion** | Explicit retention rules for images, chat logs, refresh tokens, and audit logs, plus user-initiated farm/image/account deletion support. |
| **Local-First Cost Discipline** | Develop and test locally using free resources first; avoid paid cloud hosting until production deployment is justified. |
| **Modularity** | All external integrations (Gemini, Speech, Weather, Market Prices, Object Storage, future SMS OTP) wrapped behind replaceable interfaces. |

---

## 6. Out of Scope (Phase 1 / MVP)

- E-commerce marketplace, UPI payments, or input ordering.
- IoT soil sensor or drone telemetry ingestion.
- Peer-to-peer farmer community forums.
- Native iOS/Android app store binaries (React PWA serves mobile installation).
- Paid SMS OTP / Aadhaar e-KYC (deferred until SMS/DLT budget is approved; phone verification status is modeled cleanly now).

---

## 7. Approved Decisions & Remaining Unresolved Decisions

### Approved Decisions (Locked for Implementation)
- **Architecture:** Modular Monolith (`React + TypeScript + Vite + Tailwind CSS` PWA frontend; `Python + FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic` backend).
- **Database:** PostgreSQL (**Neon** as preferred initial cloud candidate; local PostgreSQL during development).
- **Authentication:** Mobile number + 6-digit PIN (Argon2id, rate limiting, lockouts, hashed rotating refresh tokens, explicit `is_phone_verified` flag, safe PIN recovery).
- **AI:** Gemini API through backend only, with safety disclaimers.
- **Voice:** Text-first Kannada/English in MVP; modular speech provider interface; later evaluate browser Web Speech on Android, Sarvam AI, and Bhashini.
- **Weather:** Open-Meteo initially with PostgreSQL caching and explicit timestamps.
- **Market Prices:** Official Agmarknet / data.gov.in sources (verify accessibility before backend build), displaying commodity, market, price date, and source; never fabricated.
- **Image Storage:** Cloudflare R2 preferred (local dev storage adapter allowed locally), with size/type validation, authorization, and metadata stripping.
- **Hosting:** Local development first; production targets Vercel (frontend) and Render or Railway (backend).

### Remaining Unresolved Decisions (To Verify Before Respective Milestones)
1. **data.gov.in / Agmarknet API Accessibility & Rate Limits:** Verify live endpoint reliability, API key issuance, and Karnataka APMC coverage before Milestone 2 backend sync implementation.
2. **PIN Recovery UX Preference for Unverified Phones:** Choose between (a) one-time printed/saved 8-character backup recovery codes shown once at registration (zero cost, works offline) vs. (b) KVK/admin-assisted reset only until SMS OTP is added.
3. **Production Backend Host Final Selection:** Choose between **Render** and **Railway** after local benchmarking of memory/latency and budget review prior to Milestone 5 deployment.
4. **Post-MVP Voice Provider Selection:** Decide between **Sarvam AI**, **Bhashini**, or **Browser Web Speech API** after real-device Kannada testing in Milestone 3/4.
5. **Custom Domain for Cross-Origin Cookies:** Decide whether to register a custom domain (e.g., `krishimitra.in` with `app.` and `api.` subdomains for `SameSite=Lax` cookies) or use rotated Bearer refresh tokens across `vercel.app` and `onrender.com`/`railway.app`.
