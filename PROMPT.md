# KrushiRaah — Project Context & Prompt File

> **Purpose:** This document gives any AI agent or human developer the full context needed to understand, navigate, and extend the KrushiRaah codebase. Read this before implementing any feature, fixing any bug, or making any architectural decision.

---

## 1. Project Overview

**KrushiRaah** ("Krushi" = Agriculture, "Raah" = Path) is a full-stack smart farming companion web application designed for Indian farmers. It provides AI-driven crop recommendations, disease detection, market price monitoring, expert consultation, an agricultural marketplace, and a multilingual AI chatbot — all behind a modern, responsive UI that supports **23 Indian languages**.

### Target Users
- Indian farmers and agricultural enthusiasts
- Agricultural experts providing remote consultation
- Marketplace vendors selling seeds, tools, fertilizers, and equipment
- Operators/admins managing the platform

### Key Features

| Feature | Description |
|---|---|
| **Disease Detection** | Upload a leaf image → AI identifies diseases and suggests treatments |
| **Crop Recommendation** | Enter soil/climate parameters (N, P, K, pH, temp, humidity, rainfall) → rule-based crop suggestion |
| **Market Prices** | View static commodity prices across Indian markets |
| **AI Chatbot (KrushiBot)** | Gemini-powered conversational assistant for farming queries (supports multilingual replies) |
| **Expert Consultation** | Multi-step flow: select problem type → upload image → describe issue → choose expert → send via WhatsApp |
| **Vendor Marketplace** | CRUD listings for buying/selling agricultural supplies with filters, tags, pagination, image upload |
| **Farm Analytics** | Personalized dashboard for farmers to track crop cycles, harvests, revenue, and view aggregated farm health stats |
| **Soil & Crop Analysis** | Client-side soil health report generation from nutrient parameters |
| **News & Schemes** | Aggregated agricultural news and government scheme information |
| **Interactive India Map** | SVG map — click any state to view its soils, crops, and agricultural brief |
| **Operator Dashboard** | Admin panel for managing experts, consultation queries, and marketplace moderation |
| **Multi-language Support** | 23 languages via a custom i18n system (JSON locale files + React context) |
| **User Profile Editor** | Edit user details and upload, zoom, and rotate a custom profile picture |

---

## 2. Architecture Overview

```
┌────────────────────────────────────────────────────────────────┐
│                     FRONTEND (Vite + React)                    │
│                        Port: 8080                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌───────────┐  │
│  │  Pages   │  │Components│  │   Contexts    │  │ Services  │  │
│  │ (18 pgs) │  │ (ui+app) │  │(Auth, i18n)  │  │ (api.ts)  │  │
│  └──────────┘  └──────────┘  └──────────────┘  └─────┬─────┘  │
│                                                       │        │
└───────────────────────────────────────────────────────┼────────┘
                                                        │ HTTP/REST
                                                        ▼
┌────────────────────────────────────────────────────────────────┐
│                   BACKEND (FastAPI + Python)                    │
│                        Port: 8000                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │  Routes  │  │  Models  │  │ Database │  │  External    │   │
│  │(10 files)│  │(6 tables)│  │ (SQLite) │  │  Services    │   │
│  └──────────┘  └──────────┘  └──────────┘  │ - Gemini AI  │   │
│                                             │ - Cloudinary │   │
│                                             └──────────────┘   │
└────────────────────────────────────────────────────────────────┘
```

### Communication Pattern
- Frontend ↔ Backend: RESTful API calls via **Axios** (with bearer token interceptor)
- Base URL: Configured via `VITE_API_BASE_URL` env var (defaults to `http://localhost:8000`)
- CORS: Backend allows all origins (`allow_origins=["*"]`)

---

## 3. Technology Stack

### Frontend

| Category | Technology | Version |
|---|---|---|
| Framework | React | 18.3.x |
| Build Tool | Vite | 5.4.x |
| Language | TypeScript | 5.8.x |
| Styling | Tailwind CSS | 3.4.x |
| Component Library | shadcn/ui (Radix UI primitives) | Various |
| Routing | React Router DOM | 6.30.x |
| Server State | TanStack React Query | 5.83.x |
| Image Cropping | react-easy-crop | Latest |
| HTTP Client | Axios | 1.13.x |
| Forms & Validation | React Hook Form + Zod | 7.x + 3.x |
| Animation | Framer Motion | 12.40.x |
| Charts | Recharts | 2.15.x |
| Icons | Lucide React | 0.462.x |
| Notifications | Sonner + Radix Toast | Latest |
| SWC Compiler | @vitejs/plugin-react-swc | 3.11.x |
| Testing | Vitest + Testing Library + jsdom | 3.2.x |

### Backend

| Category | Technology | Version |
|---|---|---|
| Framework | FastAPI | 0.115.0 |
| Server | Uvicorn | 0.30.6 |
| Language | Python | 3.9+ |
| ORM | SQLAlchemy | 2.0+ |
| Database | SQLite | File-based (`backend/app.db`) |
| Validation | Pydantic | 2.9.2 |
| AI | Google Generative AI (Gemini) | 0.8.0+ |
| Image Storage | Cloudinary | 1.36.0+ |
| Env Management | python-dotenv | 1.0.1 |
| File Upload | python-multipart | 0.0.9 |

---

## 4. Project Directory Structure

```
KrushiRaah/
├── backend/                          # Python FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                   # FastAPI app entry, CORS, router registration, startup seeding
│   │   ├── database.py               # SQLAlchemy engine, session factory, Base class
│   │   ├── models.py                 # All ORM models (User, Session, Expert, ConsultationQuery, Tag, VendorProfile, MarketplaceListing, ListingTag)
│   │   ├── deps.py                   # Shared dependencies (get_current_user via bearer token)
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── auth.py               # POST /auth/login, POST /auth/signup
│   │       ├── chat.py               # POST /chat/message (Gemini AI)
│   │       ├── disease.py            # POST /disease/predict (dummy — returns random mock data)
│   │       ├── recommendation.py     # POST /recommendation/predict (rule-based scoring)
│   │       ├── market.py             # GET /market/prices (static data)
│   │       ├── experts.py            # CRUD: POST/GET/PUT/DELETE /experts/
│   │       ├── queries.py            # CRUD: POST/GET/PATCH /queries/
│   │       ├── upload.py             # POST /upload/image (Cloudinary)
│   │       ├── operator_auth.py      # POST /operator/login (password-based)
│   │       ├── marketplace.py        # Full marketplace CRUD (vendor profiles, listings, tags, admin)
│   │       ├── farm.py               # CRUD for crop cycles and harvest logs
│   │       └── analytics.py          # Dashboard aggregation and CSV export
│   ├── .env                          # Secrets (gitignored)
│   ├── .env.example                  # Template for env vars
│   ├── requirements.txt              # Python dependencies
│   ├── app.db                        # SQLite database file (auto-created)
│   └── users.json                    # Legacy user data (unused — migrated to SQLite)
│
├── src/                              # React frontend source
│   ├── main.tsx                      # React DOM entry
│   ├── App.tsx                       # Root component: providers, router, all route definitions
│   ├── index.css                     # Global CSS: Tailwind + CSS custom properties (design tokens)
│   ├── vite-env.d.ts                 # Vite type declarations
│   │
│   ├── pages/                        # Route-level page components (18 files)
│   │   ├── Index.tsx                 # Landing redirect
│   │   ├── Login.tsx                 # Login form
│   │   ├── Signup.tsx                # Signup form
│   │   ├── Dashboard.tsx             # Main dashboard with weather, map, state info cards
│   │   ├── DiseaseDetection.tsx      # Image upload + AI disease analysis
│   │   ├── CropRecommendation.tsx    # Soil parameter form + crop suggestion
│   │   ├── MarketPrices.tsx          # Market price table
│   │   ├── AnalysisService.tsx       # Soil health analysis (client-side)
│   │   ├── NewsSchemes.tsx           # News & government schemes display
│   │   ├── ExpertConsultation.tsx    # Multi-step expert consultation flow
│   │   ├── StateDetail.tsx           # Individual state agricultural info
│   │   ├── Marketplace.tsx           # Browse/search marketplace listings
│   │   ├── CreateListing.tsx         # Create/edit marketplace listing (also handles edit via /marketplace/edit/:id)
│   │   ├── ListingDetail.tsx         # Single listing detail view
│   │   ├── MyListings.tsx            # Seller's listing management
│   │   ├── MyFarm.tsx                # Farm analytics dashboard (Overview, Crop Log, Health)
│   │   ├── OperatorLogin.tsx         # Admin login
│   │   ├── OperatorDashboard.tsx     # Admin panel (experts, queries, marketplace moderation)
│   │   └── NotFound.tsx              # 404 page
│   │
│   ├── components/                   # Shared components
│   │   ├── AppLayout.tsx             # Main layout: top navbar, collapsible sidebar, ChatBot
│   │   ├── ChatBot.tsx               # Floating AI chatbot widget
│   │   ├── IndiaMap.tsx              # Interactive SVG India map
│   │   ├── StateInfoCards.tsx        # State agriculture info cards
│   │   ├── LanguageSelectorModal.tsx # Language picker modal (shown on first visit)
│   │   ├── NavLink.tsx               # Reusable navigation link
│   │   ├── ProtectedRoute.tsx        # Auth guard (redirects to /login if not authenticated)
│   │   ├── OperatorProtectedRoute.tsx# Operator auth guard (checks sessionStorage)
│   │   └── ui/                       # shadcn/ui components (51 files — DO NOT edit manually)
│   │       ├── button.tsx, card.tsx, dialog.tsx, form.tsx, input.tsx, select.tsx,
│   │       │   table.tsx, tabs.tsx, toast.tsx, tooltip.tsx, sidebar.tsx, sheet.tsx,
│   │       │   chart.tsx, pagination.tsx, badge.tsx, skeleton.tsx, ... (51 total)
│   │       ├── PageTransition.tsx    # Framer Motion page transition wrapper
│   │       └── StaggerContainer.tsx  # Framer Motion stagger animation wrapper
│   │
│   ├── contexts/                     # React Context providers
│   │   ├── AuthContext.tsx           # Auth state (user, token, login/signup/logout)
│   │   └── LanguageContext.tsx       # i18n state (language, setLanguage, t() function)
│   │
│   ├── services/
│   │   └── api.ts                    # Axios instance + all API service functions (typed interfaces)
│   │
│   ├── hooks/
│   │   ├── use-mobile.tsx            # useIsMobile() hook (media query based)
│   │   └── use-toast.ts              # Toast notification hook
│   │
│   ├── lib/
│   │   └── utils.ts                  # cn() utility (clsx + tailwind-merge)
│   │
│   ├── data/
│   │   ├── statesData.ts             # StateInfo[] — soils, crops, briefs for each Indian state
│   │   ├── indiaMapPaths.ts          # SVG path data for the interactive India map (~193KB)
│   │   └── states/                   # Additional per-state data (if any)
│   │
│   ├── locales/                      # i18n translation JSON files (23 languages)
│   │   ├── en.json                   # English (source/reference — ~179 translation keys)
│   │   ├── hi.json                   # Hindi
│   │   ├── gu.json                   # Gujarati
│   │   ├── bn.json, ta.json, te.json, mr.json, kn.json, ml.json, pa.json, ur.json,
│   │   │   as.json, brx.json, doi.json, ks.json, kok.json, mai.json, mni.json,
│   │   │   ne.json, or.json, sa.json, sat.json, sd.json
│   │   ├── apply_final_translations.py   # Batch translation helper script
│   │   ├── apply_final_translations2.py  # Another translation script
│   │   └── patch_batch_expert.py         # Expert translation patching script
│   │
│   ├── assets/                       # Static assets (images, etc.)
│   └── test/
│       ├── setup.ts                  # Vitest test setup (jsdom)
│       └── example.test.ts           # Example test file
│
├── public/                           # Vite public assets (served as-is)
├── dist/                             # Production build output (gitignored in practice)
│
├── index.html                        # Vite HTML entry point
├── package.json                      # Frontend dependencies & scripts
├── vite.config.ts                    # Vite config (SWC plugin, path alias @/ → ./src/, port 8080)
├── tailwind.config.ts                # Tailwind config (custom colors, fonts, animations, shadcn tokens)
├── tsconfig.json                     # TypeScript project references + path alias
├── tsconfig.app.json                 # App-level TypeScript config
├── tsconfig.node.json                # Node-level TypeScript config (vite config, etc.)
├── vitest.config.ts                  # Vitest test configuration
├── postcss.config.js                 # PostCSS (Tailwind + Autoprefixer)
├── eslint.config.js                  # ESLint config
├── components.json                   # shadcn/ui CLI configuration
├── .gitignore                        # Git ignore patterns
├── .github/CODEOWNERS                # GitHub code owners
└── README.md                         # User-facing README
```

---

## 5. Backend — Detailed Technical Reference

### 5.1 Application Entry (`backend/app/main.py`)

- **App creation:** `FastAPI(title="KrushiRaah API", version="1.0.0", lifespan=lifespan)`
- **Lifespan events:**
  - Startup: `Base.metadata.create_all(bind=engine)` — auto-creates all tables
  - Startup: `_seed_default_tags()` — inserts default marketplace tags if missing
- **CORS:** Allows all origins, methods, and headers
- **Router registration** — all routers are registered with prefixes and tags

### 5.2 Database (`backend/app/database.py`)

- **Engine:** SQLite at `backend/app.db` (file-based, check_same_thread=False)
- **Session:** `sessionmaker(autocommit=False, autoflush=False)`
- **Base:** `DeclarativeBase` subclass — all models inherit from this
- **Dependency:** `get_db()` generator yields a session and auto-closes

### 5.3 ORM Models (`backend/app/models.py`)

```
┌─────────────────┐     ┌─────────────────┐
│     User         │────>│    Session       │  (1:N — bearer tokens)
│─────────────────│     │─────────────────│
│ id (PK)         │     │ id (PK)         │
│ email (unique)  │     │ user_id (FK)    │
│ salt            │     │ token (unique)  │
│ password_hash   │     │ created_at      │
│ profile_picture │     └─────────────────┘
└────────┬────────┘
         │
         ├──────────────>┌───────────────────────┐
         │ (1:N)         │  CropCycle            │
         │               │───────────────────────│
         │               │ id (PK)               │
         │               │ crop_name, area       │
         │               │ status, season        │
         │               └───────────┬───────────┘
         │                           │ (1:N)
         │               ┌───────────┴───────────┐
         │               │  HarvestLog           │
         │               │───────────────────────│
         │               │ quantity_kg, price    │
         │               │ harvest_date          │
         │               └───────────────────────┘
         │
         ├──────────────>┌───────────────────────┐
         │ (1:N)         │  ConsultationQuery     │
         │               │───────────────────────│
         │               │ id (PK)               │
         │               │ farmer_id (FK→users)  │
         │               │ expert_id (FK→experts)│
         │               │ problem_type          │
         │               │ description           │
         │               │ image_url             │
         │               │ status (pending|resolved) │
         │               │ created_at, resolved_at│
         │               └───────────┬───────────┘
         │                           │
         │               ┌───────────┴───────────┐
         │               │       Expert           │
         │               │───────────────────────│
         │               │ id (PK)               │
         │               │ name, phone           │
         │               │ languages (JSON str)  │
         │               │ specialization (JSON) │
         │               │ rating, is_active     │
         │               │ created_at            │
         │               └───────────────────────┘
         │
         └──────────────>┌───────────────────────┐
           (1:1)         │   VendorProfile        │
                         │───────────────────────│
                         │ id (PK)               │
                         │ user_id (FK, unique)  │
                         │ display_name, phone   │
                         │ whatsapp, state       │
                         │ district, created_at  │
                         └───────────┬───────────┘
                                     │ (1:N)
                         ┌───────────┴───────────┐
                         │  MarketplaceListing    │
                         │───────────────────────│
                         │ id (PK)               │
                         │ vendor_id (FK)        │
                         │ title, description    │
                         │ price, condition      │
                         │ state, district       │
                         │ status (active|sold|expired) │
                         │ images (JSON arr str) │
                         │ created_at, expires_at│
                         └───────────┬───────────┘
                                     │ M2M via listing_tags
                         ┌───────────┴───────────┐
                         │        Tag             │
                         │───────────────────────│
                         │ id (PK)               │
                         │ name (unique)         │
                         │ created_at            │
                         └───────────────────────┘
```

**Important model conventions:**
- JSON array columns (e.g., `Expert.languages`, `MarketplaceListing.images`) are stored as JSON strings (`Text`). Use helper methods like `get_languages()`, `get_images()` to deserialize.
- Timestamps use `datetime.now(timezone.utc)` via helper functions `_utcnow()` and `_expires_default()`.
- Listings auto-expire after 30 days.
- Expert deletion is soft-delete (`is_active = False`).

### 5.4 Authentication System

**User Auth (JWT-like bearer tokens):**
1. **Signup:** `POST /auth/signup` → validates email/password → PBKDF2-HMAC-SHA256 hashing with random salt → creates User + Session → returns `{token, user: {email}}`
2. **Login:** `POST /auth/login` → verifies password via `hmac.compare_digest` → creates new Session → returns token
3. **Token storage:** Token saved in `sessions` table, no expiry (persistent until manually revoked)
4. **Request auth:** `deps.py → get_current_user()` resolves bearer token → Session → User, raises 401 if invalid
5. **Frontend storage:** Token in `localStorage["krushiraah_token"]`, user object in `localStorage["krushiraah_session"]`

**Operator Auth:**
- Simple password check via `POST /operator/login` — compares against `OPERATOR_PASSWORD` env var
- Frontend stores auth state in `sessionStorage["operator_auth"]`

### 5.5 API Reference

#### Auth (`/auth`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/auth/login` | `{email, password}` | `{token, user: {email}}` | None |
| POST | `/auth/signup` | `{email, password}` | `{token, user: {email}}` | None |
| PUT | `/auth/profile` | `{name, mobile_number, location, profile_picture}` | `UserResponse` | Bearer |

#### Disease Detection (`/disease`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/disease/predict` | `multipart/form-data` with `file`, optional `target_candidate` | `{diagnosis, confidence, confidence_band, reasoning, treatment}` | None/Bearer (optional persistence) |

> **Multi-Stage ML Pipeline**: 
> 1. Validates image quality (brightness, blur)
> 2. Uses Specialist ML model (Hugging Face `foduucom/plant-leaf-detection-and-classification`)
> 3. Falls back to Gemini AI if specialist confidence is low
> 4. Consolidates response and returns a confidence band (Green/Yellow/Gray)

#### Crop Recommendation (`/recommendation`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/recommendation/predict` | `{nitrogen, phosphorus, potassium, ph, temperature, humidity, rainfall}` | `{recommended_crop, score}` | None |

> Uses rule-based scoring across 5 crops (Rice, Wheat, Maize, Cotton, Sugarcane). Extend `CROP_RULES` to add more.

#### Market Prices (`/market`)
| Method | Endpoint | Response | Auth |
|---|---|---|---|
| GET | `/market/prices` | `[{crop, price_per_quintal, market}]` | None |

> ⚠️ **Static data** — returns hardcoded prices. Integrate a real market API for live data.

#### Chat (`/chat`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/chat/message` | `{message, history: [{role, text}]}` | `{reply}` | None |

> Uses Google Gemini API with a detailed system prompt (KrushiBot persona). Model configurable via `GEMINI_MODEL` env var (default: `gemini-2.5-flash`).

#### Experts (`/experts`)
| Method | Endpoint | Body/Params | Response | Auth |
|---|---|---|---|---|
| POST | `/experts/` | `{name, phone, languages[], specialization[], rating}` | ExpertResponse | None |
| GET | `/experts/` | Query: `?problem_type=&language=&active_only=true` | ExpertResponse[] | None |
| GET | `/experts/{id}` | — | ExpertResponse | None |
| PUT | `/experts/{id}` | Partial update body | ExpertResponse | None |
| DELETE | `/experts/{id}` | — | `{message, id}` (soft delete) | None |

#### Consultation Queries (`/queries`)
| Method | Endpoint | Body/Params | Response | Auth |
|---|---|---|---|---|
| POST | `/queries/` | `{farmer_id, expert_id, problem_type, description, image_url}` | QueryResponse | None |
| GET | `/queries/` | Query: `?status=&expert_id=&problem_type=` | QueryResponse[] | None |
| GET | `/queries/{id}` | — | QueryResponse | None |
| PATCH | `/queries/{id}/status` | `{status: "pending"|"resolved"}` | QueryResponse | None |

#### Upload (`/upload`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/upload/image` | `multipart/form-data` with `file` (image only) | `{image_url}` | None |

> Uploads to Cloudinary under `consultation-images` folder. Returns secure URL.

#### Operator (`/operator`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/operator/login` | `{password}` | `{authenticated: true, message}` | None |

#### Marketplace (`/marketplace`)
| Method | Endpoint | Body/Params | Response | Auth |
|---|---|---|---|---|
| GET | `/marketplace/tags` | — | `TagOut[]` | None |
| GET | `/marketplace/states` | — | `string[]` (Indian states) | None |
| GET | `/marketplace/vendor-profile` | — | `VendorProfileOut \| null` | Bearer |
| POST | `/marketplace/vendor-profile` | `{display_name, phone, whatsapp, state, district}` | VendorProfileOut | Bearer |
| GET | `/marketplace/listings` | Query: `?q=&tags=&state=&min_price=&max_price=&condition=&sort=&page=&limit=` | PaginatedListings | None |
| GET | `/marketplace/listings/{id}` | — | ListingOut | None |
| POST | `/marketplace/listings` | `{title, description, price, condition, state, district, images[], tag_names[]}` | ListingOut | Bearer |
| PUT | `/marketplace/listings/{id}` | Partial update | ListingOut | Bearer (owner) |
| DELETE | `/marketplace/listings/{id}` | — | 204 | Bearer (owner) |
| PATCH | `/marketplace/listings/{id}/status` | `{status: "active"\|"sold"}` | ListingOut | Bearer (owner) |
| GET | `/marketplace/my-listings` | — | ListingOut[] | Bearer |
| GET | `/marketplace/admin/listings` | Query: `?status_filter=` | ListingOut[] | None |
| DELETE | `/marketplace/admin/listings/{id}` | — | 204 | None |

**Marketplace constraints:**
- Max 3 images per listing (validated server-side)
- Condition must be: `New`, `Used`, or `Refurbished`
- Listings auto-expire after 30 days
- Tags are created on-the-fly if new names are provided
- Default tags seeded at startup: `seeds, fertilizer, tools, pesticide, organic, irrigation, machinery`
- Sorting: `newest` (default), `price_asc`, `price_desc`

#### Farm Analytics (`/farm`, `/analytics`)
| Method | Endpoint | Body/Params | Response | Auth |
|---|---|---|---|---|
| POST | `/farm/crops` | `{crop_name, field_area_acres, ...}` | CropCycleOut | Bearer |
| GET | `/farm/crops` | Query: `?status=&season=` | CropCycleOut[] | Bearer |
| GET | `/farm/crops/{id}` | — | CropCycleOut | Bearer |
| PUT | `/farm/crops/{id}` | Partial update body | CropCycleOut | Bearer |
| DELETE | `/farm/crops/{id}` | — | 204 | Bearer |
| POST | `/farm/crops/{id}/harvests` | `{harvest_date, quantity_kg, price_per_kg, ...}` | HarvestOut | Bearer |
| GET | `/farm/crops/{id}/harvests` | — | HarvestOut[] | Bearer |
| DELETE | `/farm/harvests/{id}` | — | 204 | Bearer |
| GET | `/analytics/summary` | — | FarmSummary | Bearer |
| GET | `/analytics/yield-timeline` | Query: `?months=` | TimelinePoint[] | Bearer |
| GET | `/analytics/revenue-breakdown` | — | RevenueBreakdownItem[] | Bearer |
| GET | `/analytics/disease-stats` | — | DiseaseStatsItem[] | Bearer |
| GET | `/analytics/crop-distribution` | — | CropDistributionItem[] | Bearer |
| GET | `/analytics/marketplace-stats` | — | MarketplaceStatsOut | Bearer |
| GET | `/analytics/consultation-stats`| — | ConsultationStatsItem[] | Bearer |
| GET | `/analytics/export/csv` | Query: `?export_type=all` | CSV file (StreamingResponse) | Bearer |

### 5.6 Environment Variables

**Backend (`backend/.env`):**
```env
GEMINI_API_KEY=<your_gemini_api_key>        # Required — Google Generative AI key
GEMINI_MODEL=gemini-2.5-flash               # Optional — Gemini model name
CLOUDINARY_CLOUD_NAME=<cloud_name>          # Required for image uploads
CLOUDINARY_API_KEY=<api_key>                # Required for image uploads
CLOUDINARY_API_SECRET=<api_secret>          # Required for image uploads
OPERATOR_PASSWORD=<secure_password>         # Required — operator dashboard login password
```

**Frontend (`.env` in root):**
```env
VITE_API_BASE_URL=http://localhost:8000     # Optional — backend URL (defaults to localhost:8000)
```

---

## 6. Frontend — Detailed Technical Reference

### 6.1 Routing Map

```
/                    → Index (redirects to dashboard/login)
/login               → Login                    [Public]
/signup              → Signup                   [Public]
/dashboard           → Dashboard                [Protected]
/state/:stateId      → StateDetail              [Protected]
/disease             → DiseaseDetection         [Protected]
/recommendation      → CropRecommendation       [Protected]
/market              → MarketPrices             [Protected]
/analysis            → AnalysisService          [Protected]
/my-farm             → MyFarm                   [Protected]
/news                → NewsSchemes              [Protected]
/consultation        → ExpertConsultation       [Protected]
/marketplace         → Marketplace              [Protected]
/marketplace/new     → CreateListing            [Protected]
/marketplace/edit/:id→ CreateListing (edit mode) [Protected]
/marketplace/:id     → ListingDetail            [Protected]
/my-listings         → MyListings               [Protected]
/operator            → OperatorLogin            [Public]
/operator/dashboard  → OperatorDashboard        [Operator Protected]
*                    → NotFound                 [Public]
```

### 6.2 Provider Hierarchy

```tsx
<QueryClientProvider>        // TanStack React Query
  <LanguageProvider>         // i18n context (language, t() function)
    <LanguageSelectorModal/> // Shown on first visit
    <TooltipProvider>        // Radix UI tooltips
      <AuthProvider>         // Auth context (user, token, login/signup/logout)
        <Toaster/>           // Radix toast notifications
        <Sonner/>            // Sonner toast notifications
        <BrowserRouter>      // React Router
          <Routes>...</Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </LanguageProvider>
</QueryClientProvider>
```

### 6.3 Layout System

The `AppLayout` component provides the main application shell:
- **Top navbar:** Logo, dashboard link, service links (hidden on service pages), language selector, user email, logout button
- **Sidebar (desktop):** Shown only on service pages; collapsible between 56px (collapsed) and 224px (expanded)
- **Sidebar (mobile):** Slide-out Sheet component, triggered by hamburger menu
- **ChatBot:** Floating widget always present in the layout

**Service pages** (pages that show the sidebar): `/disease`, `/recommendation`, `/market`, `/analysis`, `/news`, `/consultation`, `/marketplace`, `/my-listings`

### 6.4 API Service Layer (`src/services/api.ts`)

Central Axios instance with:
- **Base URL:** `VITE_API_BASE_URL || "http://localhost:8000"`
- **Default header:** `Content-Type: application/json`
- **Request interceptor:** Automatically attaches `Authorization: Bearer <token>` from `localStorage["krushiraah_token"]`

All API calls are organized into service objects:
- `authService` - login, signup, updateProfile
- `diseaseService` — predict (multipart upload)
- `cropService` — predict
- `marketService` — getPrices
- `chatService` — sendMessage (with history)
- `expertService` — CRUD operations
- `queryService` — CRUD operations
- `uploadService` — image upload (multipart)
- `marketplaceService` — listings CRUD, vendor profile, tags, admin operations

All service functions return typed Axios responses with corresponding TypeScript interfaces.

### 6.5 State Management

| State Type | Mechanism | Details |
|---|---|---|
| Auth state | React Context (`AuthContext`) | Manages user object, token, login/signup/logout |
| Language state | React Context (`LanguageContext`) | Current language code, t() translation function, modal visibility |
| Server state | TanStack React Query | Used for data fetching/caching in pages |
| Form state | React Hook Form + Zod | Form validation and submission |
| UI state | React `useState` | Sidebar collapse, modal visibility, etc. |
| Persistent storage | localStorage | Auth token (`krushiraah_token`), user session (`krushiraah_session`), language preference (`krushiraah_lang`) |
| Operator auth | sessionStorage | Operator authentication (`operator_auth`) |

### 6.6 Internationalization (i18n) System

**How it works:**
1. Translation files live in `src/locales/<code>.json` (flat key-value JSON)
2. `LanguageContext.tsx` statically imports ALL locale files and builds a `localeMap`
3. `t(key)` function resolves: `localeMap[currentLang][key] ?? localeMap["en"][key] ?? key`
4. Default language is Hindi (`hi`), not English
5. First-time visitors see a language selection modal
6. Selected language persists in `localStorage["krushiraah_lang"]`

**Supported Languages (23):**
English, Hindi, Assamese, Bengali, Bodo, Dogri, Gujarati, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu, Urdu

**To add a new language:**
1. Copy `src/locales/en.json` → `src/locales/<code>.json`
2. Translate all values
3. Import in `LanguageContext.tsx`
4. Add entry to `LANGUAGES` array and `localeMap`

**Translation key naming convention:** `section.subsection.key` (e.g., `nav.dashboard`, `disease.title`, `expert.step1Title`)

**Current key count:** ~179 keys (see `en.json` for the full reference)

---

## 7. Design System & Styling

### 7.1 Design Tokens (CSS Custom Properties)

All color tokens are defined in `src/index.css` using HSL values (without `hsl()` wrapper — the wrapper is applied in Tailwind config):

```
Primary:     hsl(145, 63%, 32%)  — deep green
Accent:      hsl(38, 92%, 50%)   — warm amber/orange
Background:  hsl(40, 33%, 97%)   — warm off-white
Foreground:  hsl(150, 25%, 12%)  — dark green-gray
Card:        hsl(0, 0%, 100%)    — white
Success:     hsl(145, 63%, 42%)  — green
Warning:     hsl(38, 92%, 50%)   — amber
Info:        hsl(200, 80%, 50%)  — blue
Destructive: hsl(0, 72%, 51%)    — red
```

Dark mode tokens are also defined under `.dark` class.

### 7.2 Typography

- **Display font:** `Plus Jakarta Sans` (headings)
- **Body font:** `Inter` (body text)
- Loaded via Google Fonts in `index.css`

### 7.3 Custom Animations

Defined in `tailwind.config.ts`:
- `fade-in`: translateY(8px) → 0 with opacity
- `slide-in`: translateX(-12px) → 0 with opacity
- `accordion-down/up`: Height animations for accordions

### 7.4 Custom CSS Classes

- `.gradient-hero` — Primary gradient background
- `.gradient-accent` — Accent gradient background
- `.shadow-card` — Subtle card shadow
- `.shadow-card-hover` — Elevated card shadow
- `.shadow-hero` — Prominent hero shadow

### 7.5 shadcn/ui Configuration

- **Style:** `default`
- **RSC:** `false` (not using React Server Components)
- **TSX:** `true`
- **Base color:** `slate`
- **CSS Variables:** `true`
- **Path aliases:** `@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks`

### 7.6 Path Alias

`@/` maps to `./src/` — configured in both `vite.config.ts` and `tsconfig.json`.

---

## 8. Common Patterns & Conventions

### 8.1 Adding a New Backend Route

1. Create `backend/app/routes/<feature>.py`
2. Define Pydantic request/response schemas
3. Create the `APIRouter()` and endpoints
4. Register in `backend/app/main.py`:
   ```python
   from app.routes import <feature>
   app.include_router(<feature>.router, prefix="/<feature>", tags=["<Feature>"])
   ```

### 8.2 Adding a New Database Table

1. Define the model in `backend/app/models.py` inheriting from `Base`
2. Import it in `backend/app/main.py` (so `create_all` detects it)
3. Restart the server — table is auto-created

### 8.3 Adding a New Frontend Page

1. Create `src/pages/<PageName>.tsx`
2. Add route in `src/App.tsx`:
   ```tsx
   <Route path="/<path>" element={<ProtectedRoute><PageName /></ProtectedRoute>} />
   ```
3. If it should appear in the sidebar, add entry to `serviceItems` in `src/components/AppLayout.tsx`
4. Add API service functions to `src/services/api.ts`
5. Add translation keys to all locale files (at minimum `en.json`)

### 8.4 Adding a New Frontend Component

1. For **shadcn/ui components:** Use the shadcn CLI: `npx shadcn-ui@latest add <component>`
2. For **custom components:** Create in `src/components/` and import with `@/components/<name>`
3. Follow existing patterns — use `cn()` for conditional classes, `useLanguage().t()` for text

### 8.5 Adding a New Language

1. Copy `src/locales/en.json` → `src/locales/<code>.json`
2. Translate all ~179 values
3. In `src/contexts/LanguageContext.tsx`:
   - Add `import <code> from "@/locales/<code>.json"`
   - Add to `LANGUAGES` array: `{ code: "<code>", nativeName: "<native>", englishName: "<english>" }`
   - Add to `localeMap`: `<code>: <imported_variable>`

### 8.6 Making API Calls from Frontend

```tsx
import { someService } from "@/services/api";

// In a component:
const handleSubmit = async () => {
  try {
    const response = await someService.someMethod(data);
    // response.data contains the typed response
  } catch (error) {
    // Handle error — use axios.isAxiosError() for type narrowing
  }
};
```

For server-state management with caching, use TanStack React Query:
```tsx
import { useQuery, useMutation } from "@tanstack/react-query";

const { data, isLoading } = useQuery({
  queryKey: ["someKey"],
  queryFn: () => someService.someMethod().then(r => r.data),
});
```

---

## 9. Development Workflow

### Starting the Backend
```bash
cd backend
python -m venv venv                    # Create virtual environment (first time)
.\venv\Scripts\activate                # Activate (Windows)
pip install -r requirements.txt        # Install dependencies
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
API docs: `http://localhost:8000/docs` (Swagger UI)

### Starting the Frontend
```bash
npm install                            # Install dependencies (first time)
npm run dev                            # Start Vite dev server
```
Frontend: `http://localhost:8080`

### Running Tests
```bash
npm run test                           # Run Vitest tests once
npm run test:watch                     # Run Vitest in watch mode
```

### Building for Production
```bash
npm run build                          # Production build → dist/
npm run preview                        # Preview production build
```

---

## 10. Known Limitations & TODO Items

| Area | Limitation | Suggested Improvement |
|---|---|---|
| Market Prices | **Static hardcoded data** | Integrate with a real-time Indian mandi price API (e.g., eNAM, Agmarknet) |
| Crop Recommendation | Simple **rule-based** with only 5 crops | Train an ML model on agricultural datasets, support more crops |
| Authentication | No token expiry, no password reset, no email verification | Add JWT with expiry, password reset flow, email verification |
| Operator Auth | Simple password comparison, no RBAC | Implement proper role-based access control |
| Database | SQLite (single-file, no concurrent writes in production) | Migrate to PostgreSQL for production deployment |
| Image Upload | No image compression or size limits enforced | Add server-side image optimization and size validation |
| News & Schemes | Data appears to be client-side/static | Integrate a real news API or RSS feed |
| Soil Analysis | Entirely **client-side** computation | Move analysis to backend for consistency and extensibility |
| Search | Basic `ILIKE` text search on marketplace | Add full-text search (e.g., SQLite FTS5 or Elasticsearch) |
| Tests | Only example test exists | Add comprehensive unit and integration tests |
| Deployment | No CI/CD, no Docker | Add Dockerfile, docker-compose, and GitHub Actions |

---

## 11. Quick Reference

### Key File Paths (what to edit for common tasks)

| Task | Files to Edit |
|---|---|
| Add new API endpoint | `backend/app/routes/<new>.py`, `backend/app/main.py` |
| Add new database table | `backend/app/models.py`, `backend/app/main.py` (import) |
| Add new frontend page | `src/pages/<Page>.tsx`, `src/App.tsx`, `src/components/AppLayout.tsx` |
| Add API call from frontend | `src/services/api.ts` |
| Add translation key | `src/locales/en.json` + all other locale files |
| Modify design tokens/colors | `src/index.css` (CSS custom properties) |
| Add shadcn component | Run `npx shadcn-ui@latest add <component>` |
| Change Gemini AI behavior | `backend/app/routes/chat.py` (SYSTEM_PROMPT) |
| Modify auth flow | `backend/app/routes/auth.py`, `src/contexts/AuthContext.tsx` |
| Modify layout/navigation | `src/components/AppLayout.tsx` |

### localStorage Keys
| Key | Purpose |
|---|---|
| `krushiraah_token` | Bearer auth token |
| `krushiraah_session` | Serialized user object `{email}` |
| `krushiraah_lang` | Selected language code |

### sessionStorage Keys
| Key | Purpose |
|---|---|
| `operator_auth` | Operator authentication flag |

### Default Ports
| Service | Port |
|---|---|
| Frontend (Vite) | 8080 |
| Backend (Uvicorn) | 8000 |

---

## 12. For AI Agents — Implementation Checklist

When implementing a new feature, follow this checklist:

- [ ] **Read this file** to understand the architecture and conventions
- [ ] **Check existing patterns** — look at similar features for code structure
- [ ] **Backend first:** Define models → routes → register router
- [ ] **Frontend API layer:** Add service functions to `src/services/api.ts` with proper TypeScript interfaces
- [ ] **Frontend page:** Create page component in `src/pages/`
- [ ] **Register route** in `src/App.tsx` (wrap with `<ProtectedRoute>` if auth required)
- [ ] **Add to navigation** if needed (update `serviceItems` in `AppLayout.tsx`)
- [ ] **Add translation keys** to `src/locales/en.json` (and ideally all locale files)
- [ ] **Use `t()` function** for all user-facing text (never hardcode display strings)
- [ ] **Use shadcn/ui components** for UI elements (Button, Card, Input, Select, etc.)
- [ ] **Use `cn()` utility** for conditional Tailwind classes
- [ ] **Use design tokens** (Tailwind classes like `bg-primary`, `text-foreground`, etc.)
- [ ] **Handle loading states** — show skeletons or spinners
- [ ] **Handle error states** — display user-friendly error messages
- [ ] **Responsive design** — test on mobile (use `useIsMobile()` hook if needed)
- [ ] **Test the feature** end-to-end (frontend + backend)
