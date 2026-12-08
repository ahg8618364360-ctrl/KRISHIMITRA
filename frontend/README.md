# KrishiMitra Frontend (`frontend/`)

Mobile-first, bilingual (**Kannada & English**) React + TypeScript + Vite + Tailwind CSS application shell for **KrishiMitra**.

> **Current Implementation Status (Milestone 1 — Frontend Foundation):**
> - **Implemented locally:** Responsive mobile-first shell, `en`/`kn` translation context, client-side form validation, and 7 preview pages (`/`, `/login`, `/register`, `/dashboard`, `/assistant`, `/disease`, `/profile`).
> - **Not connected yet:** Backend FastAPI server, PostgreSQL database, real Argon2id authentication, Gemini AI responses, Open-Meteo weather, Agmarknet / data.gov.in APMC prices, Cloudflare R2 image uploads, and voice STT/TTS.
> - **Data honesty:** Weather and APMC market cards explicitly display placeholder/not-connected states—no fake live market prices are shown.

---

## Prerequisites

- **Node.js:** `18+` (verified locally on `v26.9.0`)
- **npm:** `10+` (on Windows PowerShell with restricted execution policy, use `npm.cmd`)

---

## Installation & Development Commands

Run from `c:\KRISHIMITRA\frontend`:

```bash
# Install dependencies
npm install
# (Windows PowerShell if npm.ps1 is blocked):
npm.cmd install

# Start local development server
npm run dev

# Run strict TypeScript type-checking
npm run typecheck

# Build production bundle (runs tsc -b && vite build)
npm run build

# Preview built production output locally
npm run preview
```

---

## Folder Structure

```text
frontend/
├── index.html                        # Loads Noto Sans Kannada + Plus Jakarta Sans, manifest
├── package.json                      # React 18, TypeScript, Vite, Tailwind, React Router, Lucide
├── tsconfig.json                     # Project references
├── tsconfig.app.json                 # Strict TypeScript settings for src/
├── tsconfig.node.json                # Strict TypeScript settings for Vite/Tailwind configs
├── vite.config.ts                    # Chunk splitting & Vite config
├── tailwind.config.ts                # Deep agricultural green & off-white design tokens
├── postcss.config.js
├── public/
│   └── manifest.webmanifest          # PWA manifest foundation
└── src/
    ├── main.tsx                      # React root entry
    ├── App.tsx                       # Lazy-loaded routes & LanguageProvider
    ├── index.css                     # Tailwind layers & Kannada line-height adjustments
    ├── app/
    │   └── LanguageContext.tsx       # English ('en') / Kannada ('kn') context + localStorage
    ├── locales/
    │   ├── en.ts                     # English translation dictionary
    │   ├── kn.ts                     # Kannada translation dictionary
    │   └── index.ts                  # Template formatter & lookup
    ├── components/
    │   ├── common/                   # Button, Card, FormField, LanguageToggle, StatusBanner, StateViews
    │   └── layout/
    │       └── AppShell.tsx          # Top header, desktop nav, mobile bottom nav, footer
    ├── data/
    │   └── sampleData.ts             # Clearly labeled Milestone 1 UI sample fixtures
    ├── features/
    │   ├── landing/LandingPage.tsx
    │   ├── auth/LoginPage.tsx
    │   ├── auth/RegisterPage.tsx
    │   ├── dashboard/DashboardPage.tsx
    │   ├── assistant/AssistantPage.tsx
    │   ├── disease/DiseaseDetectionPage.tsx
    │   └── profile/ProfilePage.tsx
    ├── services/
    │   └── validation.ts             # Indian mobile (+91 10-digit) & 6-digit PIN client validation
    └── types/
        └── index.ts                  # Shared frontend TypeScript types
```
