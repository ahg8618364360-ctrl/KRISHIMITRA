# KrishiMitra — REST API Design (`/api/v1`)

> **Status:** Approved API Specification (Refined). No endpoints are implemented yet.

## 1. API Conventions

- **Base URL:** `/api/v1`
- **Content-Type:** `application/json` (`multipart/form-data` for disease image upload).
- **Authentication:** `Authorization: Bearer <access_token>` for protected endpoints.
- **Language Header:** `Accept-Language: kn` or `en` (alongside persisted `preferred_language`).
- **Validation:** Strict Pydantic v2 schemas (`extra="forbid"` on JSON inputs).

### Standard Error Envelope
```json
{
  "error": {
    "code": "ACCOUNT_LOCKED",
    "message": "Too many failed PIN attempts. Try again in 15 minutes.",
    "localized_message": "ಹಲವು ತಪ್ಪು ಪಿನ್ ಪ್ರಯತ್ನಗಳಾಗಿವೆ. ದಯವಿಟ್ಟು 15 ನಿಮಿಷಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "details": null,
    "request_id": "req_9f8a7b6c"
  }
}
```

---

## 2. Endpoint Inventory

### 2.1 Health & Reference Data
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health/live` | Public | Process liveness probe |
| `GET` | `/health/ready` | Public | Verifies PostgreSQL connectivity |
| `GET` | `/reference/locations` | Public | Karnataka districts & taluks (`?district=...`) |
| `GET` | `/reference/crops` | Public | Supported Karnataka crops (`kn` + `en`) |

---

### 2.2 Authentication & PIN Recovery (`/auth`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register with `+91` phone, `full_name`, **6-digit PIN** (`^\d{6}$`), `preferred_language`. Returns tokens + **one-time recovery code** (shown once) + `is_phone_verified: false`. |
| `POST` | `/auth/login` | Public | Login with phone + 6-digit PIN. Enforces rate limit & temporary lockout (`audit_logs` recorded). |
| `POST` | `/auth/refresh` | Public (Refresh Token) | Rotate refresh token (`token_family` reuse detection); return new access + refresh tokens. |
| `POST` | `/auth/logout` | Bearer | Revoke active refresh token (`audit_logs` recorded). |
| `POST` | `/auth/pin-recovery/reset` | Public | Reset 6-digit PIN using `phone_number` + one-time `recovery_code` + `new_pin`. Revokes all existing sessions & logs security event. |
| `POST` | `/auth/pin/change` | Bearer | Authenticated PIN change (`current_pin` + `new_pin`) with audit logging. |
| `POST` | `/auth/recovery-codes/regenerate` | Bearer | Issue a fresh one-time recovery code (invalidates previous unused codes; requires `current_pin`). |

---

### 2.3 Farmer Profile & Farms (`/farmers`, `/farms`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/farmers/me` | Bearer | Profile (`full_name`, masked/formatted phone, `is_phone_verified`, `preferred_language`) |
| `PATCH` | `/farmers/me` | Bearer | Update `full_name` or `preferred_language` (`kn`/`en`) |
| `DELETE` | `/farmers/me` | Bearer | Delete farmer account + cascade farms/chats/R2 images (requires `current_pin`; anonymized audit log retained) |
| `GET` | `/farms` | Bearer | List farmer's farms |
| `POST` | `/farms` | Bearer | Create farm (Karnataka location, acres/guntas, soil, irrigation, primary crops) |
| `PATCH` | `/farms/{farm_id}` | Bearer | Update farm (ownership enforced) |
| `DELETE` | `/farms/{farm_id}` | Bearer | Delete farm (ownership enforced) |

---

### 2.4 Farmer Dashboard (`/dashboard`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/summary` | Bearer | Lightweight mobile payload: primary farm, cached Open-Meteo summary (`fetched_at`, `is_stale`), recent official APMC prices (`commodity`, `market`, `price_date`, `source`), and last 3 consultations |

---

### 2.5 AI Farming Assistant — Text-First (`/assistant`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/assistant/sessions` | Bearer | Paginated list of chat threads |
| `POST` | `/assistant/sessions` | Bearer | Start new chat thread (`farm_id`, `language`) |
| `GET` | `/assistant/sessions/{session_id}/messages` | Bearer | Paginated messages in a thread |
| `POST` | `/assistant/sessions/{session_id}/messages` | Bearer | Send text prompt in `kn` or `en`; backend calls Gemini API with farm context & safety guardrails |
| `DELETE` | `/assistant/sessions/{session_id}` | Bearer | Delete chat session |

*Deferred Post-MVP Voice Endpoint (Non-Blocking):* `POST /assistant/sessions/{session_id}/voice` will be enabled behind the modular `SpeechProvider` once real-device Android Kannada speech testing (Browser Web Speech vs. Sarvam AI vs. Bhashini) is completed.

---

### 2.6 Crop Disease Detection (`/disease`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/disease/analyze` | Bearer | `multipart/form-data`: `image` (JPEG/PNG/WebP, ≤ 5 MB), optional `farm_id`, `crop_name`, `farmer_notes`, `language`. Validates magic bytes, strips EXIF metadata, stores privately in R2/local storage, runs Gemini Vision, returns structured guidance + safety disclaimer. |
| `GET` | `/disease/history` | Bearer | Paginated past diagnoses with authorized signed/proxied image URLs |
| `GET` | `/disease/{diagnosis_id}` | Bearer | Single diagnosis details (ownership enforced) |
| `DELETE` | `/disease/{diagnosis_id}` | Bearer | Delete diagnosis record and underlying stored image (`audit_logs` recorded) |

---

### 2.7 Crop Recommendations & Fertilizer/Pesticide Guidance (`/advisory`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/advisory/crop-recommendations` | Bearer | Crop suggestions grounded in Karnataka zone, soil, irrigation, and season |
| `POST` | `/advisory/cultivation-guide` | Bearer | Stage-by-stage cultivation calendar |
| `POST` | `/advisory/fertilizer-pesticide` | Bearer | Nutrient & pest safety guidance with mandatory disclaimer (never presented as guaranteed professional prescription) |
| `GET` | `/advisory/history` | Bearer | Paginated saved advisories |

---

### 2.8 Weather Information (`/weather`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/weather` | Bearer | Open-Meteo current + 5-day forecast + agricultural advisory (`?location_id=...` or `?farm_id=...`). Always returns `provider`, `fetched_at`, `expires_at`, and `is_stale`. |

---

### 2.9 Agricultural Market Prices (`/market`)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/market/prices` | Bearer | Query stored official Karnataka APMC prices (`?district=...&commodity=...&page=1&page_size=20`). Every row includes `commodity_name`, `apmc_market_name`, `min_price_inr`, `modal_price_inr`, `max_price_inr`, `price_date`, `source`, and `fetched_at`. Never fabricates prices or marks historical snapshots as live. |
| `GET` | `/market/commodities` | Public | List commodities available in stored APMC records |
| `POST` | `/market/sync` | Admin / Cron Secret | Triggers `MarketPriceProvider` refresh (`audit_logs` recorded) |
