# KrishiMitra (ಕೃಷಿಮಿತ್ರ)

**KrishiMitra** is a mobile-first, bilingual (**Kannada & English**) AI-powered agricultural assistance platform designed primarily for farmers in **Karnataka, India**.

> **Current Project Status:** **Architecture & Planning Approved (Refined).**  
> No frontend code, backend code, packages, or cloud services have been created or provisioned yet. Development will proceed locally milestone-by-milestone upon implementation authorization.

---

## Approved Architecture & Stack

- **Architecture:** Modular Monolith (independent frontend & backend deployments, modular replaceable external provider interfaces)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Progressive Web App (PWA)
- **Backend:** Python, FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), Alembic migrations
- **Database:** PostgreSQL (local PostgreSQL in dev → **Neon** candidate in production)
- **AI:** Google Gemini API (backend-only proxy, text-first Kannada/English + crop disease vision with safety disclaimers)
- **Weather:** **Open-Meteo** (cached in PostgreSQL with explicit timestamps)
- **Market Prices:** Official **Agmarknet / data.gov.in** (verifying accessibility before Milestone 3; always displays commodity, market, price date, and source; never fabricated)
- **Image Storage:** **Cloudflare R2** candidate (local adapter in dev; size/magic-byte validation, authorization, EXIF metadata stripping)
- **Voice:** Text-first MVP; modular `SpeechProvider` interface for post-MVP evaluation (**Sarvam AI**, **Bhashini**, or Android browser speech)
- **Authentication:** Mobile number + 6-digit PIN (Argon2id hashing, brute-force rate limits & lockouts, hashed rotating refresh tokens, explicit `is_phone_verified` separation, safe PIN recovery, security `audit_logs`)
- **Hosting Strategy:** Local development first; production targets **Vercel** (frontend) and **Render or Railway** (backend)

---

## Proposed Monorepo Structure

```text
KRISHIMITRA/
├── README.md
├── .gitignore
├── .env.example                 # Environment variable template (never commit real secrets)
├── docs/
│   ├── PROJECT_REQUIREMENTS.md  # Requirements, personas, approved & open decisions
│   ├── ARCHITECTURE.md          # Modular monolith, security, privacy, retention & deployment
│   ├── DATABASE_DESIGN.md       # PostgreSQL ERD, tables, indexes, constraints, audit_logs
│   ├── API_DESIGN.md            # REST /api/v1 endpoints, PIN recovery, error envelopes
│   └── DEVELOPMENT_ROADMAP.md   # Local-first milestones & GitHub commit gates
├── frontend/                    # Planned React + TypeScript + Vite + Tailwind PWA
└── backend/                     # Planned FastAPI + SQLAlchemy 2.0 + Alembic service
```

---

## Planned Frontend Screens (Milestone 1)

1. Professional bilingual Landing Page
2. Farmer Registration, 6-Digit PIN Login & Recovery
3. Farmer Dashboard
4. AI Assistant Interface (text-first Kannada & English)
5. Crop Disease Detection Page
6. Weather & Karnataka APMC Market Information
7. Profile, Farm & Language Settings

---

## Documentation Index

- [Project Requirements](file:///c:/KRISHIMITRA/docs/PROJECT_REQUIREMENTS.md)
- [System Architecture](file:///c:/KRISHIMITRA/docs/ARCHITECTURE.md)
- [Database Design](file:///c:/KRISHIMITRA/docs/DATABASE_DESIGN.md)
- [REST API Design](file:///c:/KRISHIMITRA/docs/API_DESIGN.md)
- [Development Roadmap](file:///c:/KRISHIMITRA/docs/DEVELOPMENT_ROADMAP.md)
