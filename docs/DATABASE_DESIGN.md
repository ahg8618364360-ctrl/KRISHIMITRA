# KrishiMitra — PostgreSQL Database Design

> **Status:** Approved Schema Design (Refined). Managed via SQLAlchemy 2.0 + Alembic migrations. No tables or migrations have been executed yet.

## 1. Design Principles

- **Database Engine:** PostgreSQL 15+ (local PostgreSQL in development; **Neon** as preferred initial cloud host).
- **Schema Governance:** Every schema change is tracked via **Alembic** migrations (`backend/alembic/versions/`).
- **Primary Keys:** `UUID` (`gen_random_uuid()`) for user-owned entities; `SERIAL` keys for compact Karnataka reference lookup tables.
- **Verification Separation:** Registration with a 6-digit PIN does **not** verify phone ownership; `users.is_phone_verified` explicitly separates registered accounts from SMS-verified accounts.
- **Indexing & Integrity:** Explicit unique constraints, foreign-key cascade/null rules, check constraints, and composite indexes for low-latency mobile queries.
- **Security & Privacy:** Argon2id hashes for PINs and recovery codes; SHA-256 hashes only for refresh tokens; dedicated `audit_logs` table for security-sensitive actions.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : has
    USERS ||--o{ RECOVERY_CODES : has
    USERS ||--o{ AUDIT_LOGS : triggers
    USERS ||--o{ FARMS : owns
    USERS ||--o{ CHAT_SESSIONS : starts
    CHAT_SESSIONS ||--o{ CHAT_MESSAGES : contains
    USERS ||--o{ DISEASE_DIAGNOSES : submits
    FARMS ||--o{ DISEASE_DIAGNOSES : relates_to
    USERS ||--o{ CROP_ADVISORIES : requests
    FARMS ||--o{ CROP_ADVISORIES : contextualizes
    KARNATAKA_LOCATIONS ||--o{ FARMS : locates
    KARNATAKA_LOCATIONS ||--o{ WEATHER_CACHE : caches_for
    KARNATAKA_LOCATIONS ||--o{ MARKET_PRICES : hosts_apmc
    CROPS_REFERENCE ||--o{ MARKET_PRICES : priced_in

    USERS {
        uuid id PK
        varchar phone_number UK
        boolean is_phone_verified
        timestamptz phone_verified_at
        varchar full_name
        varchar pin_hash
        varchar preferred_language
        varchar role
        smallint failed_login_attempts
        timestamptz locked_until
        boolean is_active
        timestamptz last_login_at
    }

    REFRESH_TOKENS {
        uuid id PK
        uuid user_id FK
        uuid token_family
        varchar token_hash UK
        timestamptz expires_at
        timestamptz revoked_at
    }

    RECOVERY_CODES {
        uuid id PK
        uuid user_id FK
        varchar code_hash
        timestamptz used_at
        timestamptz expires_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        varchar event_type
        varchar outcome
        varchar ip_address
        varchar user_agent
        jsonb details
        timestamptz created_at
    }

    KARNATAKA_LOCATIONS {
        serial id PK
        varchar district_en
        varchar district_kn
        varchar taluk_en
        varchar taluk_kn
        varchar agro_climatic_zone
        numeric latitude
        numeric longitude
    }

    FARMS {
        uuid id PK
        uuid user_id FK
        int location_id FK
        varchar name
        varchar village_name
        numeric area_acres
        varchar soil_type
        varchar irrigation_type
        jsonb primary_crops
        boolean is_primary
    }

    CHAT_SESSIONS {
        uuid id PK
        uuid user_id FK
        uuid farm_id FK
        varchar title
        varchar language
        timestamptz last_message_at
    }

    CHAT_MESSAGES {
        uuid id PK
        uuid session_id FK
        varchar sender
        varchar input_mode
        text content
        jsonb metadata
        timestamptz created_at
    }

    DISEASE_DIAGNOSES {
        uuid id PK
        uuid user_id FK
        uuid farm_id FK
        varchar crop_name
        varchar image_key UK
        text farmer_notes
        varchar detected_condition_en
        varchar detected_condition_kn
        varchar confidence_level
        jsonb structured_advice
        varchar language
        varchar status
    }

    CROP_ADVISORIES {
        uuid id PK
        uuid user_id FK
        uuid farm_id FK
        varchar advisory_type
        varchar season
        varchar target_crop
        varchar language
        jsonb request_params
        jsonb structured_guidance
    }

    CROPS_REFERENCE {
        serial id PK
        varchar slug UK
        varchar name_en
        varchar name_kn
        varchar category
        jsonb seasons
    }

    WEATHER_CACHE {
        uuid id PK
        int location_id UK
        varchar provider
        jsonb current_data
        jsonb forecast_data
        jsonb agri_advisory
        timestamptz fetched_at
        timestamptz expires_at
    }

    MARKET_PRICES {
        uuid id PK
        int crop_id FK
        int location_id FK
        varchar commodity_name
        varchar variety
        varchar apmc_market_name
        varchar district_name
        numeric min_price_inr
        numeric modal_price_inr
        numeric max_price_inr
        date price_date
        varchar source
    }
```

---

## 3. Detailed Table Specifications, Constraints & Indexes

### 3.1 `users`
Stores farmer accounts, PIN credentials, and explicit phone verification status.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `phone_number`: `VARCHAR(15) NOT NULL` (E.164 `+91XXXXXXXXXX`)
- `is_phone_verified`: `BOOLEAN NOT NULL DEFAULT FALSE` (explicitly distinguishes PIN registration from SMS-verified identity)
- `phone_verified_at`: `TIMESTAMPTZ NULL`
- `full_name`: `VARCHAR(100) NOT NULL`
- `pin_hash`: `VARCHAR(255) NOT NULL` (**Argon2id** hash of 6-digit PIN)
- `preferred_language`: `VARCHAR(5) NOT NULL DEFAULT 'kn'` (`CHECK (preferred_language IN ('kn', 'en'))`)
- `role`: `VARCHAR(20) NOT NULL DEFAULT 'farmer'` (`CHECK (role IN ('farmer', 'admin'))`)
- `is_active`: `BOOLEAN NOT NULL DEFAULT TRUE`
- `failed_login_attempts`: `SMALLINT NOT NULL DEFAULT 0`
- `locked_until`: `TIMESTAMPTZ NULL`
- `last_login_at`: `TIMESTAMPTZ NULL`
- `created_at`, `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Unique Constraints:** `UNIQUE (phone_number)`
- **Indexes:** `idx_users_phone_number (phone_number)`

### 3.2 `refresh_tokens`
Enables refresh token rotation, reuse detection, and immediate revocation. Never stores raw tokens.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `token_family`: `UUID NOT NULL` (links rotated tokens to revoke the full family on replay detection)
- `token_hash`: `VARCHAR(128) NOT NULL` (SHA-256 hash of opaque token)
- `device_label`: `VARCHAR(100) NULL`
- `expires_at`: `TIMESTAMPTZ NOT NULL`
- `revoked_at`: `TIMESTAMPTZ NULL`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Unique Constraints:** `UNIQUE (token_hash)`
- **Indexes:** `idx_refresh_tokens_user_id (user_id)`, `idx_refresh_tokens_family (token_family)`, `idx_refresh_tokens_expires_at (expires_at)`

### 3.3 `recovery_codes`
Supports safe MVP PIN recovery using single-use, Argon2id-hashed recovery codes generated at registration or settings.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `code_hash`: `VARCHAR(255) NOT NULL` (Argon2id hash)
- `used_at`: `TIMESTAMPTZ NULL`
- `expires_at`: `TIMESTAMPTZ NULL`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Indexes:** `idx_recovery_codes_user_active (user_id) WHERE used_at IS NULL`

### 3.4 `audit_logs`
Immutable security audit trail for security-sensitive operations.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID NULL REFERENCES users(id) ON DELETE SET NULL` (preserved anonymized if user deletes account)
- `event_type`: `VARCHAR(50) NOT NULL` (e.g., `auth.register`, `auth.login_success`, `auth.login_failed`, `auth.account_locked`, `auth.pin_reset`, `auth.token_reuse_detected`, `disease.image_deleted`, `account.deleted`, `market.sync_run`)
- `outcome`: `VARCHAR(20) NOT NULL` (`success`, `failure`, `blocked`)
- `ip_address`: `VARCHAR(45) NULL`
- `user_agent`: `VARCHAR(255) NULL`
- `details`: `JSONB NOT NULL DEFAULT '{}'` (never contains raw PINs, tokens, or full phone PII)
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Indexes:** `idx_audit_logs_user_created (user_id, created_at DESC)`, `idx_audit_logs_event_created (event_type, created_at DESC)`

### 3.5 `karnataka_locations`
Pre-seeded reference table of Karnataka's 31 districts and taluks with agro-climatic zone & centroid coordinates.
- `id`: `SERIAL PRIMARY KEY`
- `district_en`: `VARCHAR(80) NOT NULL`
- `district_kn`: `VARCHAR(80) NOT NULL`
- `taluk_en`: `VARCHAR(80) NOT NULL`
- `taluk_kn`: `VARCHAR(80) NOT NULL`
- `agro_climatic_zone`: `VARCHAR(80) NOT NULL`
- `latitude`: `NUMERIC(8, 5) NOT NULL`
- `longitude`: `NUMERIC(8, 5) NOT NULL`
- **Unique Constraints:** `UNIQUE (district_en, taluk_en)`
- **Indexes:** `idx_locations_district_en (district_en)`, `idx_locations_taluk_en (taluk_en)`

### 3.6 `farms`
Stores farmer land/farm profiles used to ground AI, weather, and crop advice.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `location_id`: `INTEGER NOT NULL REFERENCES karnataka_locations(id)`
- `name`: `VARCHAR(80) NOT NULL`
- `village_name`: `VARCHAR(100) NULL`
- `area_acres`: `NUMERIC(8, 2) NOT NULL CHECK (area_acres > 0)`
- `soil_type`: `VARCHAR(30) NOT NULL` (`CHECK (soil_type IN ('red', 'black', 'laterite', 'alluvial', 'loamy', 'other'))`)
- `irrigation_type`: `VARCHAR(30) NOT NULL` (`CHECK (irrigation_type IN ('rainfed', 'borewell', 'canal', 'drip', 'tank', 'mixed'))`)
- `primary_crops`: `JSONB NOT NULL DEFAULT '[]'`
- `is_primary`: `BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at`, `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Unique Constraints:** Partial unique index `uq_farms_one_primary_per_user ON farms(user_id) WHERE is_primary = TRUE`
- **Indexes:** `idx_farms_user_id (user_id)`, `idx_farms_location_id (location_id)`

### 3.7 `chat_sessions` & `chat_messages`
Persists text-first (and future modular voice) AI assistant conversations.
- **`chat_sessions`**: `id (PK)`, `user_id (FK CASCADE)`, `farm_id (FK SET NULL)`, `title`, `language`, `last_message_at`, `created_at`, `updated_at`
- **`chat_messages`**: `id (PK)`, `session_id (FK CASCADE)`, `sender ('user'|'assistant')`, `input_mode ('text'|'voice')`, `content (TEXT)`, `metadata (JSONB)`, `created_at`
- **Indexes:** `idx_chat_sessions_user_recent (user_id, last_message_at DESC)`, `idx_chat_messages_session_asc (session_id, created_at ASC)`

### 3.8 `disease_diagnoses`
Stores uploaded crop disease image references (EXIF-stripped in R2/local storage) and structured Gemini vision screening results.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `farm_id`: `UUID NULL REFERENCES farms(id) ON DELETE SET NULL`
- `crop_name`: `VARCHAR(80) NULL`
- `image_key`: `VARCHAR(255) NOT NULL` (private opaque object key)
- `farmer_notes`: `TEXT NULL`
- `detected_condition_en`: `VARCHAR(150) NULL`
- `detected_condition_kn`: `VARCHAR(150) NULL`
- `severity`: `VARCHAR(20) NULL`
- `confidence_level`: `VARCHAR(20) NULL`
- `structured_advice`: `JSONB NOT NULL DEFAULT '{}'`
- `language`: `VARCHAR(5) NOT NULL DEFAULT 'kn'`
- `status`: `VARCHAR(20) NOT NULL DEFAULT 'completed'`
- `created_at`, `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Unique Constraints:** `UNIQUE (image_key)`
- **Indexes:** `idx_disease_user_created (user_id, created_at DESC)`

### 3.9 `crop_advisories`
Stores generated crop recommendations, cultivation calendars, and fertilizer/pesticide safety advisories.
- `id`, `user_id (FK CASCADE)`, `farm_id (FK SET NULL)`, `advisory_type`, `season`, `target_crop`, `language`, `request_params (JSONB)`, `structured_guidance (JSONB)`, `created_at`
- **Indexes:** `idx_advisories_user_type_created (user_id, advisory_type, created_at DESC)`

### 3.10 `crops_reference`
Pre-seeded catalog of major Karnataka crops (`id`, `slug UNIQUE`, `name_en`, `name_kn`, `category`, `seasons`).

### 3.11 `weather_cache`
Caches Open-Meteo forecasts per Karnataka taluk with clear freshness timestamps.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `location_id`: `INTEGER NOT NULL REFERENCES karnataka_locations(id) ON DELETE CASCADE`
- `provider`: `VARCHAR(40) NOT NULL DEFAULT 'open-meteo'`
- `current_data`: `JSONB NOT NULL`
- `forecast_data`: `JSONB NOT NULL`
- `agri_advisory`: `JSONB NOT NULL`
- `fetched_at`: `TIMESTAMPTZ NOT NULL`
- `expires_at`: `TIMESTAMPTZ NOT NULL`
- **Unique Constraints:** `UNIQUE (location_id)`
- **Indexes:** `idx_weather_cache_expires_at (expires_at)`

### 3.12 `market_prices`
Persists verified official Karnataka APMC prices (Agmarknet / data.gov.in).
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `crop_id`: `INTEGER NULL REFERENCES crops_reference(id) ON DELETE SET NULL`
- `location_id`: `INTEGER NULL REFERENCES karnataka_locations(id) ON DELETE SET NULL`
- `commodity_name`: `VARCHAR(100) NOT NULL`
- `variety`: `VARCHAR(100) NOT NULL DEFAULT 'Standard'` (non-null default prevents duplicate NULL uniqueness issues in PostgreSQL)
- `apmc_market_name`: `VARCHAR(120) NOT NULL`
- `district_name`: `VARCHAR(80) NOT NULL`
- `min_price_inr`: `NUMERIC(10, 2) NOT NULL CHECK (min_price_inr >= 0)`
- `modal_price_inr`: `NUMERIC(10, 2) NOT NULL CHECK (modal_price_inr >= 0)`
- `max_price_inr`: `NUMERIC(10, 2) NOT NULL CHECK (max_price_inr >= 0)`
- `unit`: `VARCHAR(20) NOT NULL DEFAULT 'Quintal'`
- `price_date`: `DATE NOT NULL`
- `source`: `VARCHAR(60) NOT NULL` (e.g., `'agmarknet_data_gov_in'`)
- `fetched_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- **Unique Constraints:** `UNIQUE (commodity_name, variety, apmc_market_name, price_date, source)`
- **Indexes:** `idx_market_district_date (district_name, price_date DESC)`, `idx_market_commodity_date (commodity_name, price_date DESC)`, `idx_market_price_date (price_date DESC)`

---

## 4. Data Retention & Deletion Policy

1. **User-Initiated Deletion:**
   - Farmers can delete individual `chat_sessions`, `farms`, or `disease_diagnoses` (which also deletes the associated private image object from Cloudflare R2 / local storage).
   - Farmers can delete their entire account (`DELETE /api/v1/farmers/me`), triggering `ON DELETE CASCADE` for farms, refresh tokens, recovery codes, chats, advisories, and queued R2 image cleanup.
2. **Automated Retention Windows:**
   - `refresh_tokens`: Purge expired/revoked records older than **30 days**.
   - `disease_diagnoses` images: Configurable object lifecycle retention of **180 days** (keeping metadata summary or pruning expired objects cleanly).
   - `audit_logs`: Retained **180–365 days**; user linkage set to `NULL` on account deletion to maintain security auditability without retaining personal profile details.
   - `market_prices`: Retained **12–24 months** for seasonal trend queries.
