# KrishiMitra — Development Roadmap

> **Status:** Architecture Approved with Refinements. No code, packages, or cloud resources have been created yet. Implementation starts only upon explicit authorization.

## 1. Development & Governance Rules

1. **Local-First Cost Discipline:** Build and test locally using free local tools (Vite, Uvicorn, local PostgreSQL, local storage adapter) before provisioning paid cloud infrastructure. Keep everything portable to **Vercel**, **Render/Railway**, **Neon**, and **Cloudflare R2**.
2. **Milestone Gate Rule:** **Every milestone must run successfully, pass automated/manual verification tests, and be committed cleanly to GitHub before moving to the next milestone.**
3. **Frontend-First, Then Backend Integration:** Build and validate the mobile-first bilingual frontend screens locally with clearly labeled UI sample fixtures first, then wire them screen-by-screen to the FastAPI + PostgreSQL backend. *(Note: UI sample fixtures are strictly for local UI scaffolding and must never be shipped as real APMC market prices in production.)*
4. **Text-First AI, Modular Voice Later:** Ship reliable Kannada & English text AI interaction first; evaluate Kannada speech recognition (Browser Web Speech, Sarvam AI, Bhashini) on real Android devices after the text MVP works.

---

## 2. Planned Milestones

### Milestone 1: Foundation & Mobile-First Frontend Screens (Local)
- **Workspace & Tooling:**
  - Initialize `.gitignore`, `.env.example`, `frontend/` (React + TypeScript + Vite + Tailwind CSS + PWA manifest + `kn`/`en` i18n).
- **Planned Frontend Screens (with clearly labeled local dev sample fixtures):**
  1. Professional bilingual **Landing Page** (`kn` / `en`).
  2. **Farmer Registration & Login** (10-digit phone + 6-digit PIN + PIN recovery UI + unverified-phone notice).
  3. **Farmer Dashboard** (weather card with timestamp, sample APMC price card showing commodity/market/date/source, quick action tiles).
  4. **AI Assistant Interface** (text-first Kannada/English chat + modular non-blocking voice placeholder).
  5. **Crop Disease Detection Page** (camera/gallery upload, client-side image compression, structured diagnosis card & safety disclaimer).
  6. **Weather & Market Information Pages** (Open-Meteo forecast layout + APMC prices with explicit date & source).
  7. **Profile & Language Settings** (farm info in acres/guntas, district/taluk, soil/irrigation, `kn`/`en` toggle, account/data controls).
- **Milestone 1 Exit Gate:** `npm run build`, TypeScript check, lint/component tests pass, responsive 360px mobile check passes, committed to GitHub.

---

### Milestone 2: Backend Foundation, PostgreSQL Migrations & Auth Core
- **Backend Setup (`backend/`):**
  - FastAPI modular monolith, `pydantic-settings`, structured JSON logging, `/health/live` and `/health/ready`.
  - Async SQLAlchemy 2.0 + **Alembic** migrations for all tables (`users`, `refresh_tokens`, `recovery_codes`, `audit_logs`, `karnataka_locations`, `farms`, `crops_reference`, `chat_sessions`, `chat_messages`, `disease_diagnoses`, `crop_advisories`, `weather_cache`, `market_prices`) with indexes and unique constraints.
  - Seed Karnataka's 31 districts, taluks, agro-climatic zones, and reference crops (`kn` + `en`).
- **Authentication & Security Core:**
  - 6-digit PIN registration & login with **Argon2id** hashing, `is_phone_verified = false` separation, IP/phone rate limits, temporary lockouts, hashed rotating refresh tokens, one-time recovery-code PIN reset, and `audit_logs` recording.
  - Farmer profile, farm CRUD, and account deletion endpoints (`DELETE /farmers/me`).
- **Integration:** Connect Frontend Auth, Profile, and Farm screens to local FastAPI + PostgreSQL.
- **Milestone 2 Exit Gate:** Alembic upgrade/downgrade test, `pytest` auth/lockout/recovery/ownership tests pass, committed to GitHub.

---

### Milestone 3: Weather (Open-Meteo), Official Market Prices & Dashboard Integration
- **Pre-Implementation Verification Gate:** Verify live **Agmarknet / data.gov.in** API accessibility, schema, and Karnataka APMC coverage before writing `agmarknet_client.py`.
- **Backend:**
  - Implement modular `WeatherProvider` (`OpenMeteoClient`) + PostgreSQL `weather_cache` with `fetched_at` and `is_stale`.
  - Implement modular `MarketPriceProvider` (`AgmarknetClient`) + `market_prices` persistence strictly tracking `commodity_name`, `apmc_market_name`, `price_date`, and `source`.
  - Implement `/dashboard/summary`.
- **Frontend Integration:** Replace dashboard, weather, and market sample fixtures with live `/api/v1` responses, offline read-cache timestamps, and honest unavailable/cached states.
- **Milestone 3 Exit Gate:** Mocked upstream failure/stale-cache tests pass, UI verified showing commodity/market/date/source accurately, committed to GitHub.

---

### Milestone 4: Gemini AI Assistant (Text-First), Crop Advisories & Disease Detection
- **Backend:**
  - Implement modular `AIAdvisorProvider` (`GeminiClient`, backend-only `GEMINI_API_KEY`) with timeouts, per-user daily quotas, structured JSON outputs, and mandatory agronomic/chemical safety disclaimers.
  - Implement text-first Kannada/English `/assistant` endpoints and `/advisory/*` (crop recommendations, cultivation guide, fertilizer/pesticide safety).
  - Implement modular `StorageProvider` (`LocalStorageClient` for local dev + `R2StorageClient` for Cloudflare R2) with 5 MB size cap, magic-byte validation, EXIF metadata stripping, authorization checks, and `/disease/*` endpoints.
- **Frontend Integration:** Connect AI Assistant, Crop/Fertilizer Guidance, and Disease Detection pages to live backend APIs.
- **Milestone 4 Exit Gate:** Prompt safety/disclaimer tests, upload validation & EXIF-stripping tests, quota tests pass, committed to GitHub.

---

### Milestone 5: Hardening, Optional Voice Evaluation & Cloud Deployment
- **Hardening & Retention:**
  - Verify token/image retention purge jobs, security audit log coverage, CORS allowlist, Lighthouse mobile audit, and bundle size (< 200 KB gzipped).
- **Post-MVP Voice Evaluation (Non-Blocking):**
  - Test browser Web Speech API on real Android devices in Kannada; evaluate **Sarvam AI** or **Bhashini** behind `SpeechProvider` if dialect accuracy requires it.
- **Production Deployment (Only When Ready):**
  - Provision **Neon** (PostgreSQL), **Cloudflare R2** (images), **Vercel** (frontend), and **Render or Railway** (backend). Run production Alembic migrations, seed data, and end-to-end smoke tests.
- **Milestone 5 Exit Gate:** Production smoke tests pass and final release tagged on GitHub.

---

## 3. Approved Decisions & Remaining Unresolved Items

### Approved Decisions
| Area | Approved Decision |
| :--- | :--- |
| **Architecture** | Modular Monolith (React/Vite/TS/Tailwind PWA + FastAPI/Pydantic v2/SQLAlchemy 2.0/Alembic) |
| **Database** | PostgreSQL (Local dev → **Neon** candidate for cloud) |
| **Authentication** | Mobile number + 6-digit PIN, Argon2id, rate limits, lockouts, hashed rotating refresh tokens, `is_phone_verified` separation, safe PIN recovery, security `audit_logs` |
| **AI** | Gemini API via backend only, with safety disclaimers |
| **Voice** | Text-first Kannada/English MVP; modular `SpeechProvider` for later Android testing (Web Speech / Sarvam AI / Bhashini); non-blocking |
| **Weather** | **Open-Meteo** initially + PostgreSQL cache & explicit timestamps |
| **Market Prices** | Official **Agmarknet / data.gov.in** (verify API accessibility first); display commodity, market, date, source; never invent or misrepresent cached data |
| **Image Storage** | **Cloudflare R2** candidate (local adapter in dev); size/type validation, authorization, EXIF/metadata stripping |
| **Hosting** | Local-first development; production target **Vercel** (FE) + **Render or Railway** (BE) |

### Remaining Unresolved Decisions
1. **Agmarknet / data.gov.in Live Accessibility:** Needs API key & endpoint verification before Milestone 3 backend implementation.
2. **PIN Recovery Fallback When Recovery Code Is Lost:** Confirm whether admin/KVK-assisted verification is acceptable prior to adding paid SMS OTP.
3. **Final Backend Host (Render vs. Railway):** Decide before Milestone 5 based on measured RAM/latency and current free/starter terms.
4. **Final Voice Provider (Post-MVP):** Choose Browser Web Speech vs. **Sarvam AI** vs. **Bhashini** after real-device Kannada testing.
5. **Custom Domain for Cookie Scope:** Decide prior to production deployment whether to use a custom domain (`app.` + `api.`) for `SameSite=Lax` cookies or cross-origin Bearer refresh rotation.
