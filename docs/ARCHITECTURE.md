# KrishiMitra — System Architecture

> **Status:** Approved Modular Monolith Architecture (Refined). No application code, packages, or cloud services have been created or provisioned yet.

## 1. Architectural Philosophy

KrishiMitra uses a **Modular Monolith** architecture with independent deployment capability for the frontend (React PWA) and backend (FastAPI REST service), backed by PostgreSQL.

- **Local-First Development:** All development and early testing run locally using free/local tools (local PostgreSQL, local filesystem/emulated R2 adapter, Vite dev server, Uvicorn) with zero paid infrastructure until production readiness.
- **Modular & Replaceable External Integrations:** Every external service (Gemini AI, Weather, Market Prices, Object Storage, Speech STT/TTS, future SMS OTP) sits behind a clean Python `Protocol` / abstract provider interface so implementations can be swapped without touching domain logic or API contracts.
- **Production Portability:** Remains directly deployable to **Vercel** (frontend), **Render or Railway** (backend), **Neon** (PostgreSQL), and **Cloudflare R2** (object storage).

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
    User["Farmer (Mobile Browser / PWA)<br/>Kannada & English, Slow Rural Mobile Network"]

    subgraph FEHost["Frontend (Local Vite -> Production: Vercel)"]
        FE["React + TypeScript + Vite + Tailwind CSS (PWA)<br/>Landing, Auth, Dashboard, AI Text Chat, Disease Scan,<br/>Weather, Market Prices, Profile & Language"]
    end

    subgraph BEHost["Backend Modular Monolith (Local Uvicorn -> Production: Render / Railway)"]
        API["FastAPI + Pydantic v2<br/>Auth & Lockout Guard | Rate Limiter | Audit Logger | Input Validation"]
        ModAuth["Auth, Recovery & Farmers Module"]
        ModAI["AI Assistant & Disease Vision Module"]
        ModAdv["Crop & Fertilizer Advisory Module"]
        ModExt["Weather & Market Sync Module"]
        Interfaces["Modular Provider Interfaces<br/>(AIProvider | WeatherProvider | MarketProvider | StorageProvider | SpeechProvider)"]
        API --> ModAuth & ModAI & ModAdv & ModExt
        ModAI & ModAdv & ModExt --> Interfaces
    end

    subgraph Data["Data & Storage Layer"]
        PG[("PostgreSQL (Local -> Neon)<br/>Users, Farms, Hashed Refresh Tokens, Audit Logs,<br/>Chats, Diagnoses, Weather Cache, Market Prices")]
        OBJ[("Object Storage (Local Adapter -> Cloudflare R2)<br/>Compressed EXIF-Stripped Crop Images")]
    end

    subgraph External["External Adapters (Server-Side Secrets Only)"]
        Gemini["Google Gemini API<br/>(Text & Vision)"]
        OpenMeteo["Open-Meteo API<br/>(Weather Forecast)"]
        Mandi["Agmarknet / data.gov.in<br/>(Official APMC Prices)"]
        Speech["Future Speech Provider<br/>(Sarvam AI / Bhashini / Web Speech)"]
    end

    User <-->|"HTTPS / JSON + Compressed Upload"| FE
    FE <-->|"HTTPS REST (/api/v1)"| API
    ModAuth & ModAI & ModAdv & ModExt --> PG
    Interfaces --> OBJ
    Interfaces <-->|"GEMINI_API_KEY"| Gemini
    Interfaces -->|"HTTPS"| OpenMeteo
    Interfaces -->|"DATA_GOV_API_KEY"| Mandi
    Interfaces -.->|"Post-MVP Modular Hook"| Speech
```

---

## 3. Approved Monorepo Folder Structure

```text
KRISHIMITRA/
├── README.md
├── .gitignore
├── .env.example                       # Environment variable template (never commit real secrets)
├── docs/
│   ├── PROJECT_REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DESIGN.md
│   └── DEVELOPMENT_ROADMAP.md
├── frontend/                          # React + TypeScript + Vite + Tailwind CSS (PWA)
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── public/
│   │   ├── manifest.webmanifest
│   │   └── icons/
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── app/                       # Router, auth context, query/state setup
│       ├── locales/
│       │   ├── en/                    # English UI strings
│       │   └── kn/                    # Kannada UI strings
│       ├── components/                # Shared mobile-first UI primitives
│       │   ├── layout/                # Shell, bottom nav, language toggle, offline banner
│       │   ├── common/                # Touch buttons, cards, disclaimers, timestamps, error states
│       │   └── speech/                # Modular voice adapter stub (for post-MVP activation)
│       ├── features/
│       │   ├── landing/               # Public bilingual landing page
│       │   ├── auth/                  # 6-digit PIN registration, login, recovery, refresh
│       │   ├── dashboard/             # Farmer home dashboard
│       │   ├── farm/                  # Profile, language settings, farm management
│       │   ├── assistant/             # Text-first Kannada/English AI chat
│       │   ├── disease/               # Image upload, compression, diagnosis & disclaimers
│       │   ├── crops/                 # Crop recommendations & cultivation calendar
│       │   ├── fertilizer/            # Fertilizer & pesticide safety guidance
│       │   ├── weather/               # Open-Meteo forecast & freshness indicator
│       │   └── market/                # Official Karnataka APMC prices (date + source badges)
│       ├── services/
│       │   ├── apiClient.ts           # Fetch wrapper, auth header, refresh rotation, timeout
│       │   ├── imageCompressor.ts     # Client-side resize & WebP/JPEG compression
│       │   └── offlineCache.ts        # Local read cache with explicit timestamps
│       ├── hooks/
│       └── types/
└── backend/                           # Python + FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic
    ├── pyproject.toml
    ├── alembic.ini
    ├── alembic/
    │   └── versions/
    └── app/
        ├── main.py
        ├── core/
        │   ├── config.py              # Pydantic BaseSettings
        │   ├── security.py            # Argon2id PIN hashing, JWT, SHA-256 token hashing
        │   ├── logging.py             # Structured JSON application logging
        │   ├── audit.py               # Security audit log service (writes to audit_logs)
        │   ├── rate_limit.py          # IP/Phone login throttling & per-user AI quotas
        │   └── exceptions.py          # Consistent localized error responses
        ├── db/
        │   ├── base.py
        │   ├── session.py             # Async SQLAlchemy 2.0 engine/session
        │   └── seed_karnataka.py      # 31 districts, taluks, agro-zones, reference crops
        ├── models/                    # SQLAlchemy ORM models (incl. audit_logs, recovery)
        ├── schemas/                   # Pydantic v2 schemas
        ├── api/
        │   ├── deps.py
        │   └── v1/                    # auth, farmers, farms, dashboard, assistant, disease, advisory, weather, market, health
        ├── services/                  # Business logic + safety disclaimers
        ├── integrations/
        │   ├── interfaces.py          # Abstract Protocols (AI, Weather, Market, Storage, Speech, SMS)
        │   ├── gemini_client.py       # Gemini API adapter
        │   ├── open_meteo_client.py   # Open-Meteo weather adapter
        │   ├── agmarknet_client.py    # data.gov.in / Agmarknet market adapter
        │   ├── r2_storage_client.py   # Cloudflare R2 S3-compatible adapter
        │   ├── local_storage_client.py# Local disk adapter for free local development
        │   └── speech_stub.py         # Modular speech interface (Sarvam/Bhashini/Browser hook)
        └── tests/
```

---

## 4. Frontend Architecture (Mobile-First PWA)

1. **Planned Screens (Aligned for Milestone Delivery):**
   - **Landing Page:** Lightweight bilingual introduction + quick entry to Registration / Login.
   - **Registration & Login (+ PIN Recovery):** 10-digit mobile number + 6-digit numeric PIN input with large keypad-friendly fields, clear password/PIN visibility toggle, and verification status clarity.
   - **Farmer Dashboard:** Compact single-screen overview (farm badge, cached weather with timestamp, recent APMC prices with market/date/source, quick action tiles, recent consultations).
   - **AI Assistant Interface:** Text-first Kannada & English chat with farm context toggle, prompt suggestions, and modular placeholder hook for future voice input/output.
   - **Crop Disease Detection Page:** Camera/gallery picker, client-side resize/compression (`≤ 400 KB`), structured diagnosis card, and prominent safety/KVK disclaimers.
   - **Weather & Market Information Pages:** Open-Meteo forecast + agricultural advisories; searchable Karnataka APMC rates always showing commodity, market, price date, and source.
   - **Profile, Farm & Language Settings:** Farm CRUD (acres/guntas, district/taluk, soil, irrigation, crops), `kn`/`en` switcher, phone verification indicator, and data deletion/export controls.
2. **Slow Internet & Low-End Device Optimizations:**
   - Route-based `React.lazy()` code splitting; initial JS bundle < 200 KB gzipped.
   - PWA service worker (`vite-plugin-pwa`) caching static shell assets and `Noto Sans Kannada` font subsets.
   - Local read cache (`localStorage`/IndexedDB) storing last fetched weather, market prices, and saved advisories with an explicit "Cached from `<date/time>`" badge—never masquerading as live data.

---

## 5. Backend Architecture & Modular Integrations

1. **FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic:**
   - Strict schema validation (`Pydantic v2`) on every request body, query param, and file upload.
   - Async SQLAlchemy 2.0 with indexed queries and Alembic-managed migrations.
2. **Replaceable Provider Interfaces (`integrations/interfaces.py`):**
   - `AIAdvisorProvider`: Currently implemented by `GeminiClient` (text & multimodal vision).
   - `WeatherProvider`: Currently implemented by `OpenMeteoClient`.
   - `MarketPriceProvider`: Currently implemented by `AgmarknetClient` (after verifying live `data.gov.in` accessibility).
   - `StorageProvider`: `LocalStorageClient` in local dev → `R2StorageClient` (Cloudflare R2) in staging/production.
   - `SpeechProvider`: Deferred post-MVP interface ready for **Sarvam AI**, **Bhashini**, or hybrid browser Web Speech evaluation.
   - `PhoneVerificationProvider`: Stub interface for future SMS OTP integration.
3. **External Data Integrity Rules:**
   - **Weather (Open-Meteo):** Cached in PostgreSQL `weather_cache` with `fetched_at`, `expires_at`, and `is_stale`.
   - **Market Prices (Agmarknet / data.gov.in):** Never fabricated. Every record stores and returns `commodity_name`, `apmc_market_name`, `price_date`, and `source`. If upstream fetch fails, cached records retain their original `price_date` and are explicitly flagged as cached historical snapshots.

---

## 6. Authentication, PIN Recovery & Security Audit Logging

1. **6-Digit PIN Authentication (MVP):**
   - Phone numbers normalized to `+91XXXXXXXXXX`.
   - 6-digit PINs validated against weak sequences (optional guidance against `000000`/`123456`) and hashed using **Argon2id**.
   - **Verification Separation:** `users.is_phone_verified` defaults to `FALSE` at registration. UI and API responses distinguish unverified PIN accounts from future OTP-verified accounts.
2. **Brute-Force & Token Controls:**
   - Rate limiting per IP and per phone number (e.g., max 5 login attempts per 15 minutes).
   - Account lockout after consecutive failures (`failed_login_attempts >= 5` → temporary lockout window `locked_until` of 15–30 minutes, logged to `audit_logs`).
   - JWT access tokens (15 min expiry).
   - Opaque refresh tokens stored **only as SHA-256 hashes** in `refresh_tokens` with single-use rotation and reuse detection (if a rotated token is replayed, revoke the entire token family and log an audit alert).
3. **Safe PIN Recovery Design (Without Paid SMS OTP in MVP):**
   - **Primary MVP Mechanism — One-Time Recovery Code:** Upon registration (or from Profile settings), the farmer receives a single-use 8–10 character recovery code (hashed with Argon2id in `recovery_codes` table) to write down or save safely. Resetting the PIN requires `phone_number + recovery_code + new_pin`, invalidates all active refresh tokens, and emits an `audit_logs` entry.
   - **Secondary Fallback:** Admin/support-assisted reset workflow (audited in `audit_logs`) for farmers who lose both PIN and recovery code, until SMS OTP (`PhoneVerificationProvider`) is enabled.

---

## 7. Image Privacy, Storage & Data Retention Policies

1. **Image Validation & Privacy:**
   - Enforce max upload size (e.g., 5 MB raw API ceiling; frontend compresses to ≤ 400 KB).
   - Validate real MIME type via file magic bytes (`JPEG`, `PNG`, `WebP` only).
   - Re-encode/strip all **EXIF metadata** (GPS coordinates, camera/phone serials, timestamps) on the backend before storing in Cloudflare R2 or sending to Gemini.
   - Store objects under opaque UUID keys (`diagnoses/{user_hash}/{uuid}.webp`) in a private R2 bucket; serve only to the owning authenticated user via short-lived signed URLs or authorized proxy endpoints.
2. **Data Retention & Deletion Policy:**

| Data Category | Retention Policy | Deletion Behavior |
| :--- | :--- | :--- |
| **Refresh Tokens (`refresh_tokens`)** | Expired/revoked tokens purged after 30 days. | Revoked immediately on logout, PIN reset, or token reuse detection. |
| **Crop Disease Images (R2 + `disease_diagnoses`)** | Retained up to 180 days (configurable) or until user deletes diagnosis. | Deleting a diagnosis or user account deletes the DB row and triggers R2 object deletion. |
| **Chat & Advisory History** | Retained while account is active (max 12–24 months inactive archival). | Farmer can delete individual sessions or entire account (`ON DELETE CASCADE`). |
| **Weather Cache (`weather_cache`)** | Rolling TTL (1–3 hours active, overwritten on refresh). | Ephemeral operational cache; no PII. |
| **Market Prices (`market_prices`)** | Retained 12–24 months for price history trends. | Non-PII public agricultural data. |
| **Security Audit Logs (`audit_logs`)** | Retained 180–365 days for security forensics. | Anonymized/pseudonymized (`user_id` nulled or masked) on account deletion rather than erased immediately, preserving security integrity. |

---

## 8. AI Integration & Safety Controls

- **Backend-Only Proxy:** `GEMINI_API_KEY` lives strictly in backend environment variables (`.env` locally, secret manager in Render/Railway).
- **Agricultural Safety Disclaimers:**
  - Every disease diagnosis, crop guide, and fertilizer/pesticide response includes a localized (`kn`/`en`) disclaimer stating that outputs are AI-assisted informational guidance, **not guaranteed professional agronomic prescriptions**, and instructing farmers to verify chemical labels and consult Raitha Samparka Kendra / KVK officers.
- **Prompt & Cost Guardrails:**
  - System prompts enforce simple Kannada/English explanations, block fabricated statistics, require stating uncertainty when leaf photos are blurry, and cap per-user daily AI requests.

---

## 9. Deployment Strategy (Local-First → Production)

| Environment | Frontend | Backend | PostgreSQL | Object Storage |
| :--- | :--- | :--- | :--- | :--- |
| **Local Dev (Milestone 1–4)** | Vite dev server (`localhost:5173`) | Uvicorn (`localhost:8000`) | Local PostgreSQL (Docker or local install) | Local filesystem adapter (`./storage_dev`, gitignored) |
| **Production (Milestone 5+)** | **Vercel** (Free Hobby tier) | **Render** or **Railway** | **Neon** (Free/Starter PostgreSQL with SSL) | **Cloudflare R2** (10 GB free, zero egress) |

- **No Paid Hosting Until Needed:** All Milestone 1–4 development and testing happen locally or on free tiers. Production hosting selection between Render and Railway is finalized after measuring actual memory footprint and latency.
