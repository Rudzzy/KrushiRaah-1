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
| **Disease Detection** | Upload a leaf image → multi-stage ML pipeline (YOLO leaf detection → specialist disease classifier → Gemini LLM second opinion → confidence reconciliation) with treatment lookup and expert escalation |
| **Crop Recommendation** | Enter soil/climate parameters (N, P, K, pH, temp, humidity, rainfall) → pre-trained Random Forest classifier returns top-3 ranked crop recommendations with model confidence scores |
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
| AI (LLM) | Google Generative AI (Gemini) | 0.8.0+ |
| AI (Object Detection) | Ultralytics YOLOv8 | ≥8.2.0 |
| AI (Deep Learning) | PyTorch + TorchVision | ≥2.2.0 / ≥0.17.0 |
| AI (Transformers) | HuggingFace Transformers | ≥4.40.0 |
| AI (Model Hub) | HuggingFace Hub | ≥0.23.0 |
| AI (ML Classical) | scikit-learn + joblib | Latest |
| Computer Vision | OpenCV (headless) | ≥4.9.0 |
| Numerical Computing | NumPy | Latest |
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
│   │   ├── models.py                 # All ORM models (User, Session, Expert, ConsultationQuery, DiseaseDetectionLog, Tag, VendorProfile, MarketplaceListing, ListingTag)
│   │   ├── deps.py                   # Shared dependencies (get_current_user via bearer token)
│   │   ├── services/
│   │   │   └── disease/              # Disease detection ML pipeline
│   │   │       ├── __init__.py
│   │   │       ├── model_registry.json # Source-of-truth for all models, thresholds, species coverage
│   │   │       ├── model_manager.py   # Auto-download, load, cache, health-check for HF models
│   │   │       ├── quality_check.py   # Blur (Laplacian variance) & exposure pre-checks
│   │   │       ├── foduu_detector.py  # FODUU YOLOv8s leaf detection + multi-detection logic
│   │   │       ├── specialist_models.py # Registry-driven specialist classifiers (EfficientNet, PlantNet, MobileNetV2)
│   │   │       ├── gemini_assessor.py # Independent Gemini multimodal assessment (structured JSON output)
│   │   │       ├── reconcile.py       # Confidence-band reconciliation (green/yellow/gray) with expert escalation
│   │   │       ├── disease_info.py    # Static severity & treatment lookup table
│   │   │       ├── pipeline.py        # Orchestrator tying all stages together
│   │   │       └── model_cache/       # Auto-downloaded HF model weights (gitignored)
│   │   ├── government/
│   │   │   └── sources/               # Government schemes/news fetchers
│   │   │       ├── pib.py             # Press Information Bureau feed
│   │   │       ├── ikhedut.py         # iKhedut portal integration
│   │   │       └── myscheme.py        # MyScheme portal integration
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── auth.py               # POST /auth/login, POST /auth/signup, PUT /auth/profile
│   │       ├── chat.py               # POST /chat/message (Gemini AI)
│   │       ├── disease.py            # POST /disease/predict, POST /disease/predict/{id}/select, POST /disease/predict/{id}/feedback
│   │       ├── recommendation.py     # POST /recommendation/predict (Random Forest ML model)
│   │       ├── market.py             # GET /market/prices (static data)
│   │       ├── experts.py            # CRUD: POST/GET/PUT/DELETE /experts/
│   │       ├── queries.py            # CRUD: POST/GET/PATCH /queries/
│   │       ├── upload.py             # POST /upload/image (Cloudinary)
│   │       ├── operator_auth.py      # POST /operator/login (password-based)
│   │       ├── marketplace.py        # Full marketplace CRUD (vendor profiles, listings, tags, admin)
│   │       ├── farm.py               # CRUD for crop cycles and harvest logs
│   │       └── analytics.py          # Dashboard aggregation and CSV export
│   ├── models/
│   │   └── crop_model_complete.pkl   # Pre-trained Random Forest crop recommendation model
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
│   ├── pages/                        # Route-level page components (19 files)
│   │   ├── Index.tsx                 # Landing redirect
│   │   ├── Login.tsx                 # Login form
│   │   ├── Signup.tsx                # Signup form
│   │   ├── Dashboard.tsx             # Main dashboard with weather, map, state info cards
│   │   ├── Atlas.tsx                 # Interactive State Info Map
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
│   │   ├── disease/                  # Disease detection UI components
│   │   │   ├── ConfidenceBadge.tsx   # Color-coded confidence band badge (green/yellow/gray)
│   │   │   ├── LeafCandidatePicker.tsx# Multi-leaf selection UI for ambiguous detections
│   │   │   └── TopPredictionsChart.tsx# Pie chart of specialist top-3 class probabilities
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
│   │   ├── indiaMapPaths.ts          # SVG path data for the interactive India map (~193KB)
│   │   └── states/                   # Per-state data modules
│   │       ├── index.ts              # Exports aggregated statesData array
│   │       ├── types.ts              # TypeScript definitions for state data
│   │       └── *.ts                  # 36 individual state/UT data files (gujarat.ts, maharashtra.ts, etc.)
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
| POST | `/disease/predict` | `multipart/form-data` with `file` | `DiseaseQualityRejected \| DiseaseNeedsSelection \| DiseaseComplete` | None/Bearer (optional persistence) |
| POST | `/disease/predict/{detection_id}/select` | `{candidate_index: int}` | `DiseaseComplete` | None/Bearer |
| POST | `/disease/predict/{detection_id}/feedback` | `{feedback: "up" \| "down"}` | `{message: "ok"}` | None/Bearer |

> Uses a multi-stage ML pipeline: image quality check → FODUU YOLOv8s leaf detection → registry-routed specialist classifier → optional Gemini independent assessment → confidence-band reconciliation. See Section 13 for full pipeline details.

#### Crop Recommendation (`/recommendation`)
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/recommendation/predict` | `{nitrogen, phosphorus, potassium, ph, temperature, humidity, rainfall, temperature_unit?, rainfall_unit?}` | `{recommendations: [{crop, confidence}]}` | None |

> Uses a pre-trained Random Forest classifier (`crop_model_complete.pkl`) with `predict_proba()` for ranked top-3 recommendations across 22 crop classes. See Section 14 for full model details.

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

#### Government Intelligence (`/government`)
| Method | Endpoint | Body/Params | Response | Auth |
|---|---|---|---|---|
| GET | `/government/news` | Query: `?limit=` | NewsResponse[] | None |
| GET | `/government/schemes` | Query: `?status=&limit=` | SchemeResponse[] | None |

> Background scheduler (`apscheduler`) fetches live data from government RSS feeds (e.g., PIB) every 30 minutes and stores it in the database.

### 5.6 Environment Variables

**Backend (`backend/.env`):**
```env
GEMINI_API_KEY=<your_gemini_api_key>        # Required — Google Generative AI key
GEMINI_MODEL=gemini-2.5-flash               # Optional — Gemini model name
CLOUDINARY_CLOUD_NAME=<cloud_name>          # Required for image uploads
CLOUDINARY_API_KEY=<api_key>                # Required for image uploads
CLOUDINARY_API_SECRET=<api_secret>          # Required for image uploads
OPERATOR_PASSWORD=<secure_password>         # Required — operator dashboard login password

# Disease Detection — ML Pipeline
DISEASE_MODEL_CACHE_DIR=backend/app/services/disease/model_cache
DISEASE_MODEL_REGISTRY_PATH=backend/app/services/disease/model_registry.json
HF_TOKEN=<huggingface_token>                # Required for gated HF models (e.g. PlantNet)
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
/atlas               → Atlas                    [Protected]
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
- `authService` — login, signup, updateProfile
- `diseaseService` — predict (multipart upload), select (candidate selection), feedback (thumbs up/down)
- `cropService` — predict (returns top-3 recommendations with confidence scores)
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
| Disease Detection | Initial model thresholds are engineering defaults, not field-calibrated | Run a field-photo benchmark and recalibrate per-model confidence thresholds |
| Disease Detection | PlantNet requires gated HF access; MobileNetV2 and PlantNet overlap in coverage | Benchmark overlapping models on the same field-photo set and update registry priorities |
| Crop Recommendation | Model trained on one public dataset; 99.32% test accuracy does not guarantee field accuracy | Validate on real Indian farm data before treating as a production decision system |
| Market Prices | **Static hardcoded data** | Integrate with a real-time Indian mandi price API (e.g., eNAM, Agmarknet) |
| Authentication | No token expiry, no password reset, no email verification | Add JWT with expiry, password reset flow, email verification |
| Operator Auth | Simple password comparison, no RBAC | Implement proper role-based access control |
| Database | SQLite (single-file, no concurrent writes in production) | Migrate to PostgreSQL for production deployment |
| Image Upload | No image compression or size limits enforced | Add server-side image optimization and size validation |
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

---

## 13. Disease Detection Pipeline — Technical Architecture

This section documents the multi-stage ML pipeline that replaces the previous dummy disease detection endpoint. The pipeline uses a registry-driven architecture where models are discovered, downloaded, loaded, and routed dynamically from a single JSON configuration file.

### 13.1 Pipeline Overview

```
Farmer uploads leaf image
         │
         ▼
┌─────────────────────┐
│  Quality Check       │ ── blurry/over/underexposed → REJECT (retake)
│  (OpenCV)            │
└─────────┬───────────┘
          │ passed
          ▼
┌─────────────────────┐
│  FODUU YOLOv8s       │ ── no leaf detected ──────────→ Gemini-only assessment
│  Leaf Detection      │ ── weed only ─────────────────→ REJECT
│  (46 plant classes)  │ ── multiple species ──────────→ NEEDS_SELECTION (farmer picks)
└─────────┬───────────┘
          │ single species auto-selected
          ▼
┌─────────────────────┐
│  Registry Router     │ ── match species → highest-priority specialist
│  (model_registry)    │ ── no specialist found ──────→ Gemini-only assessment
└─────────┬───────────┘
          │ specialist selected
          ▼
┌─────────────────────┐
│  Specialist Model    │ → softmax top-3 predictions + confidence
│  (crop to bbox)      │
└─────────┬───────────┘
          │
          ├── confidence ≥ high_confidence_min ──→ GREEN band (confident, no Gemini needed)
          │
          ├── confidence < high_confidence_min ──→ Gemini independent assessment
          │        │
          │        ├── specialist & Gemini agree ────→ YELLOW band (likely, confirmed)
          │        └── specialist & Gemini disagree ─→ GRAY band (escalate to expert)
          │
          ▼
┌─────────────────────┐
│  Reconciliation      │ → FinalResult with confidence_band, severity, treatment
│  + Disease Info      │
└─────────────────────┘
```

### 13.2 Models Used

| Model | Architecture | Role | Species Coverage | Source |
|---|---|---|---|---|
| FODUU Plant Leaf Detection | YOLOv8s | Stage 1: Object detection — localizes leaves, identifies plant species across 46 classes, provides bounding boxes for cropping | 46 plant species | `foduucom/plant-leaf-detection-and-classification` (HuggingFace) |
| VisionaryQuant 5-Crop Disease | EfficientNet-B3 | Specialist classifier — 17 disease/healthy classes | Rice, Wheat, Sugarcane, Corn, Potato | `VisionaryQuant/5_Crop_Disease_Detection` (HuggingFace) |
| PlantNet Disease Detection | ResNet152 + EfficientNet-B4 + ViT + Swin Ensemble | Specialist classifier — 38-class PlantVillage diseases (gated HF access) | Apple, Corn, Grape, Peach, Pepper, Potato, Strawberry, Tomato, Cherry, Blueberry, Raspberry, Soybean, Squash | `prof-freakenstein/plantnet-disease-detection` (HuggingFace) |
| Plant Disease MobileNetV2 | MobileNetV2 | Lightweight specialist classifier — 38-class PlantVillage diseases | Same 13 PlantVillage species as PlantNet | `linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification` (HuggingFace) |
| Gemini 2.5 Flash | Large Multimodal Model | Universal fallback — independent visual assessment when specialist is unavailable, unsupported, or low-confidence | Any crop/plant | Google Generative AI API (`gemini-2.5-flash`) |

PlantNet and MobileNetV2 intentionally overlap in PlantVillage coverage to enable model comparison and replacement. PlantNet has higher default priority (110 vs 90) but is heavier and gated. PlantNet requires HuggingFace authentication (gated repository).

### 13.3 Model Registry (`model_registry.json`)

The single source of truth for model configuration. Contains per-model fields:
- `repo`: HuggingFace repository identifier
- `revision`: Pinned HF commit hash (mandatory for production)
- `loader_type`: Architecture-specific loader key (`yolov8`, `efficientnet_b3`, `plantnet_ensemble`, `mobilenet_v2`)
- `input_size`: Required input resolution (640, 300, 384, 224)
- `handles_species`: List of species this model can classify
- `high_confidence_min` / `low_confidence_max`: Per-model confidence thresholds
- `load_policy`: `eager` (load at startup) or `lazy` (load on first request)
- `priority`: Integer routing priority (higher = preferred when multiple specialists cover the same species)
- `enabled` / `status`: Lifecycle controls (`active`, `experimental`, `deprecated`, `disabled`)
- `requires_hf_auth`: Whether gated HF token is needed for download

**Registry routing rule:** For a detected species, select the highest-priority model where `enabled=true`, `status=active`, health is OK, and `handles_species` contains the species. No hard-coded crop-to-model mapping exists in Python code.

### 13.4 Pipeline Stages (Backend Service Modules)

#### Stage 1: Quality Check (`quality_check.py`)
- **Blur detection:** Laplacian variance (OpenCV) below threshold → reject as "blurry"
- **Exposure check:** Mean pixel brightness outside acceptable range → reject as "too_dark" or "too_bright"
- Returns `QualityCheckResult(passed: bool, reason: Optional[Literal["blurry", "too_dark", "too_bright"]])`

#### Stage 2: Leaf Detection (`foduu_detector.py`)
- Runs FODUU YOLOv8s on the full image
- Returns all detections above internal threshold with species label, confidence, and bounding box
- Multi-detection logic:
  - No non-weed detections → `status="no_detection"` → falls through to Gemini-only
  - One species, one or more leaves → `status="auto"`, selects highest-confidence detection
  - Multiple distinct species → `status="needs_selection"`, returns candidates for farmer to pick
  - Only weeds → `status="no_detection"`

#### Stage 3: Specialist Classification (`specialist_models.py`)
- Registry router selects the best eligible specialist for the detected species
- Crops the image to the FODUU bounding box before classification
- Returns top prediction plus ranked top-3 predictions with raw model scores
- Loader adapters per `loader_type` handle architecture-specific preprocessing and inference
- If specialist fails, the pipeline tries the next-highest-priority eligible specialist before falling back to Gemini

#### Stage 4: Gemini Independent Assessment (`gemini_assessor.py`)
- Invoked only when: specialist confidence < `high_confidence_min`, no specialist available, or specialist inference failed
- **Critical rule:** Gemini receives the raw image only — never the specialist's diagnosis as a hint (prevents anchoring bias)
- Uses Gemini API structured JSON output with schema: `{crop, diagnosis, certainty: "high"|"medium"|"low", visual_evidence: string[], needs_expert: bool}`
- `visual_evidence` is 2–4 short descriptive phrases, not chain-of-thought reasoning

#### Stage 5: Confidence Reconciliation (`reconcile.py`)

The core decision logic produces a `FinalResult` with a three-tier confidence band:

| Case | Condition | Confidence Band | Expert Escalation |
|---|---|---|---|
| A | No specialist ran (unsupported crop / inference failure) | `gray` | If Gemini certainty is medium/low or `needs_expert=true` |
| B | Specialist confidence ≥ `high_confidence_min` | `green` | No |
| C | Specialist below threshold + Gemini agrees on same diagnosis | `yellow` | No |
| D | Specialist below threshold + Gemini disagrees | `gray` | **Always** — two confident, disagreeing systems are not a confident answer |
| E | Specialist below threshold + no Gemini result available | `gray` | Yes |

**Critical design rule:** Confidence and severity are separate fields from separate sources. Confidence describes model certainty about *what* the disease is. Severity comes from a static lookup table (`disease_info.py`), never from the classifier's softmax score.

#### Stage 6: Disease Info Lookup (`disease_info.py`)
- Static dictionary keyed by normalized diagnosis name
- Provides: `display_name`, `severity_default` (Mild/Moderate/Severe), `high_risk` flag, `treatment` text
- High-risk diseases force expert escalation regardless of confidence band

### 13.5 Model Lifecycle Management (`model_manager.py`)

- **Automatic download:** Missing model weights are automatically downloaded from HuggingFace at startup or on first request
- **File/process lock:** Prevents concurrent downloads of the same model by multiple backend workers
- **Gated models:** Uses `HF_TOKEN` env var for authenticated HF downloads (e.g., PlantNet)
- **Revision pinning:** Each model pinned to a specific HF commit in the registry for reproducibility
- **Load policies:** `eager` models loaded at startup; `lazy` models loaded on first request
- **LRU eviction:** If machine cannot hold all models in memory, least-recently-used models are unloaded
- **Health checks:** Each model reports `ready`/`unavailable` status; unhealthy models are skipped by the router

### 13.6 Database Logging (`DiseaseDetectionLog`)

Every detection request is logged with full provenance:
- Image URL (Cloudinary), quality check result
- FODUU detections (JSON), selected species and confidence
- Specialist model key, revision, diagnosis, confidence, top-3 predictions (JSON)
- Gemini invocation flag, diagnosis, certainty, visual evidence (JSON)
- Final diagnosis, confidence band (`green`/`yellow`/`gray`), agreement status
- Severity, expert recommendation (with reason)
- User feedback (`up`/`down`), retry count
- Pending selection state for multi-leaf cases

### 13.7 Frontend State Machine (`DiseaseDetection.tsx`)

```
idle → uploading → quality_rejected   (show reason + retake button)
                 → needs_selection    (render LeafCandidatePicker)
                 → complete           (render result card)
```

**Loading states** are progressive, not a single spinner: "Checking image quality…" → "Identifying crop…" → "Analyzing for diseases…"

**Result card** displays:
- `ConfidenceBadge` (green/yellow/gray with label)
- `TopPredictionsChart` (pie chart of specialist top-3 + Other slice; omitted for Gemini-only results)
- Diagnosis name, visual evidence chips, severity (separate from confidence), recommended action
- Thumbs up/down feedback buttons
- "Talk to an expert" button (highlighted as primary when `expert_recommended=true`)

### 13.8 Response Shapes

```json
// Quality rejected
{"status": "quality_rejected", "reason": "blurry"}

// Needs farmer selection
{
  "status": "needs_selection",
  "detection_id": 123,
  "candidates": [
    {"index": 0, "species": "rice", "confidence": 0.91},
    {"index": 1, "species": "wheat", "confidence": 0.79}
  ]
}

// Complete result
{
  "status": "complete",
  "detection_id": 123,
  "diagnosis": "Rice Leaf Blast",
  "crop": "rice",
  "confidence_band": "green",
  "ai_confidence_label": "High confidence",
  "prediction_source": "specialist",
  "visual_evidence": ["diamond-shaped lesions", "gray centers"],
  "top_predictions": [
    {"label": "Rice Leaf Blast", "confidence": 0.82},
    {"label": "Rice Brown Spot", "confidence": 0.10},
    {"label": "Rice Neck Blast", "confidence": 0.04}
  ],
  "severity": "Moderate",
  "recommended_action": "Apply Tricyclazole fungicide...",
  "expert_recommended": false,
  "agreement_status": "specialist_only_confident"
}
```

---

## 14. ML Crop Recommendation — Technical Architecture

This section documents the ML-based crop recommendation system that replaces the previous rule-based scoring logic.

### 14.1 Overview

The existing rule-based system scored only 5 crops (Rice, Wheat, Maize, Cotton, Sugarcane) using manually defined parameter ranges. The new implementation uses a pre-trained **Random Forest Classifier** that supports **22 crop classes** and returns ranked recommendations with calibrated model confidence scores via `predict_proba()`.

### 14.2 Model Specification

| Property | Value |
|---|---|
| Model Type | Random Forest Classifier (scikit-learn) |
| Model File | `backend/models/crop_model_complete.pkl` |
| Loading | `joblib.load()` or `pickle.load()` at application startup (loaded once, kept in memory) |
| Training Data | PAIshanMadusha Crop Recommendation Dataset (7 features, 22 crop classes) |
| Reported Test Accuracy | ~99.32% (on the training dataset — **not** guaranteed real-world accuracy) |
| Inference Method | `model.predict_proba()` for ranked probability distribution across all classes |
| Class Labels | Obtained dynamically from `model.classes_` — never hardcoded |

### 14.3 Supported Crops (22 Classes)

Rice, Maize, Chickpea, Kidney Beans, Pigeon Peas, Moth Beans, Mung Bean, Black Gram, Lentil, Pomegranate, Banana, Mango, Grapes, Watermelon, Muskmelon, Apple, Orange, Papaya, Coconut, Cotton, Jute, Coffee

### 14.4 Input Features

The model requires exactly **7 numerical features** in a strict order:

| # | Feature | Unit (Model Expects) | Frontend Unit Selector | Conversion |
|---|---|---|---|---|
| 1 | Nitrogen (N) | kg/ha | kg/ha only (no conversion) | None |
| 2 | Phosphorus (P) | kg/ha | kg/ha only (no conversion) | None |
| 3 | Potassium (K) | kg/ha | kg/ha only (no conversion) | None |
| 4 | Temperature | °C | °C or °F | `C = (F - 32) × 5/9` |
| 5 | Humidity | % | % only | None |
| 6 | Soil pH | dimensionless | No unit dropdown | None |
| 7 | Rainfall | mm | mm, cm, or inches | `1 cm = 10 mm`, `1 inch = 25.4 mm` |

**Feature vector construction:** `[[N, P, K, temperature_celsius, humidity_percent, pH, rainfall_mm]]`

The feature order must never change — the Random Forest model is order-dependent.

### 14.5 Input Validation (Model-Domain Ranges)

Inputs are validated against the approximate range covered by the model's training data:

| Parameter | Valid Range |
|---|---|
| Nitrogen | 0–140 |
| Phosphorus | 5–145 |
| Potassium | 5–205 |
| Temperature | ~8–44 °C |
| Humidity | ~14–100 % |
| pH | ~3.5–10 |
| Rainfall | ~20–300 mm |

Values outside these ranges return a clear validation error rather than being silently passed to the model. These are model-domain boundaries, not agricultural safety recommendations.

### 14.6 Prediction Algorithm

```
1. Receive Pydantic-validated request
2. Convert units to model-expected representation (°F→°C, cm/inches→mm)
3. Construct 7-feature vector in exact order: [N, P, K, temp, humidity, pH, rainfall]
4. Call model.predict_proba(feature_vector)
5. Pair each probability with its class label from model.classes_
6. Sort descending by confidence
7. Select top 3
8. Return as JSON array: [{crop, confidence}]
```

### 14.7 Response Format

```json
{
  "recommendations": [
    {"crop": "rice", "confidence": 94.2},
    {"crop": "maize", "confidence": 81.7},
    {"crop": "cotton", "confidence": 68.4}
  ]
}
```

- `confidence` is a percentage (0–100) derived from `predict_proba()` output
- Labeled as "Model confidence" or "Suitability score" — never as "probability of farming success"
- Always returns at least 3 recommendations, sorted descending, no duplicates

### 14.8 Frontend Display

- Existing `CropRecommendation.tsx` page is modified (not redesigned)
- Input form split into two sections: **Soil Conditions** (N, P, K, pH) and **Climate Conditions** (Temp, Humidity, Rainfall)
- Unit selector dropdowns added where applicable (Temperature: °C/°F, Rainfall: mm/cm/inches)
- Results displayed as ranked cards with crop name and model confidence percentage
- Loading state: "Analyzing conditions…" with disabled submit button
- Error states: input validation errors, out-of-range warnings, service unavailable

### 14.9 Important Design Constraints

- The model does **not** predict yield, harvest success, or economic return — only crop suitability
- The ~99.32% reported accuracy is on the training dataset and must **not** be displayed as a guaranteed real-world metric
- N/P/K unit conversions are restricted to verified model-compatible representations to avoid scientifically incorrect transformations
- No database persistence is added for recommendations in this version
- No weather API integration, soil report OCR, or automatic location-based recommendations (deferred to future enhancements)
