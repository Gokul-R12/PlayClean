# 🏆 PlayClean — Features and Modules Summary

> **AI-Powered Gamified Anti-Doping Awareness and Compliance Platform**  
> *Aligned with WADA & NADA India 2026 International Standards*

---

## 📌 Executive Summary

**PlayClean** is an AI-powered anti-doping awareness, learning, and compliance-support platform engineered for athletes, coaches, sports academies, and anti-doping administrators. The platform addresses the critical challenge of involuntary doping in sports by transforming dense legal and medical anti-doping regulations (WADA & NADA India 2026) into bite-sized interactive learning modules, on-device OCR medicine packaging scanners, realistic post-competition dope-test simulators, and squad compliance oversight dashboards.

---

## 🏛️ System Architecture & Target Tech Stack

### Target Stack Specification
* **Web Client**: React 18 + Vite + Vanilla/Tailwind CSS
* **Mobile App**: React Native + Expo (Planned Phase 7)
* **Backend API**: Node.js + Express REST API Gateway (port 5000)
* **Target Database**: MongoDB + MongoDB Compass (Transitioning from legacy MySQL 8.0+)
* **AI Service**: Python 3.10+ FastAPI (port 8000)
* **LLM Engine**: Google Gemini (`gemini-2.0-flash` / `text-embedding-004`) with deterministic grounded local fallback
* **RAG Pipeline**: Semantic Chunker + PyMuPDF + ChromaDB Vector Store (534 chunks indexed)
* **Knowledge Source**: Official WADA 2025/2026 Prohibited List & NADA India Regulatory PDFs

```text
PlayClean Target System Architecture
├── Frontend Web (React 18 + Vite + Tailwind CSS + Three.js + Tesseract.js OCR)
├── Mobile App (React Native + Expo — Planned)
├── Backend API Gateway (Node.js + Express + JWT/RBAC + Timeout Isolation)
├── Primary Database (MongoDB + MongoDB Compass — In Transition from MySQL 8.0+)
└── AI Microservice (Python FastAPI + Gemini LLM + ChromaDB RAG Engine + PyMuPDF)
```

| Layer | Technologies Used | Key Responsibilities | Current Implementation Status |
| :--- | :--- | :--- | :--- |
| **Web Frontend** | React 18, Vite, Tailwind CSS, Three.js, Lucide Icons, Canvas-Confetti, Recharts / Chart.js, Tesseract.js | User interfaces, 3D landing scene, camera/image OCR processing, interactive study views, multilingual UI, local caching. | **COMPLETE** (11 views, builds cleanly in 3.87s) |
| **Mobile App** | React Native + Expo | Native iOS/Android athlete mobile client with camera scanner and offline study. | **PLANNED** (Phase 7 roadmap) |
| **Backend API** | Node.js (v18+), Express, JWT, BCrypt, Multer, Proxy Forwarder | REST API gateway, authentication, RBAC, business logic, persistence adapter, AI service proxy with timeout isolation. | **COMPLETE** (35 REST routes, 68 automated tests passing) |
| **AI Microservice** | Python 3.10+, FastAPI, ChromaDB, PyMuPDF (fitz), Sentence Embeddings | Semantic vector search, PDF ingestion registry, source-grounded question answering, RAG quiz & lesson generation, knowledge gap analysis. | **COMPLETE** (FastAPI active, 19 tests passing) |
| **LLM & Embeddings** | Google Gemini (`gemini-2.0-flash`, `text-embedding-004`) + Local ONNX fallback | Generative anti-doping guidance, RAG embeddings, grounded lesson & quiz generation. | **READY** (Code connected; fallback active when key is empty) |
| **Target Database** | **MongoDB + MongoDB Compass** | Single source of truth for all transactional documents (users, profiles, substances, medicines, quiz attempts, scans, badges). | **TARGET MIGRATION** (Active local port 27017; currently on MySQL 8.0+) |
| **Vector DB** | ChromaDB (persisted on disk) | Dense vector storage and cosine similarity retrieval for official WADA & NADA India PDFs. | **COMPLETE** (534 chunks indexed, 5 core domains verified) |

---

## 📦 Detailed Modules & Features Breakdown

### 1. 🤖 Grounded AI & WADA/NADA RAG Engine (`ai-service/`)

The AI service operates as an autonomous, grounded microservice designed specifically to prevent AI hallucination when delivering anti-doping guidance:

* **Official PDF Knowledge Ingestion Pipeline**:
  * Ingests, parses, and indexes official anti-doping documentation:
    * *WADA 2025/2026 Prohibited List* (S1 to S9, P1 classes)
    * *Amendment to NADA India Rules 2021*
    * *NADA India Athlete's Guide 2026*
    * *Therapeutic Use Exemptions (TUE) Procedure Guidelines*
    * *Managing the Risk of Nutritional Supplements Advisory*
    * *Athlete Biological Passport (ABP) Guidelines*
    * *Doping Control Process Manual*
* **Semantic Chunker & PDF Extractor (`pdf_extractor.py`, `semantic_chunker.py`)**:
  * Extracts structural layout using PyMuPDF.
  * Preserves document title, issuing organization, exact 1-based page numbers, and official regulatory citations across all text chunks.
  * Automatically detects and flags empty or scanned-image PDFs.
* **Deterministic Ingestion Registry (`registry.py`, `ingest.py`)**:
  * Tracks SHA-256 hashes of PDF files to enable fast, incremental re-indexing without redundant embedding recomputations.
* **Semantic Retriever & Grounded QA (`retriever.py`, `rag_service.py`)**:
  * Performs cosine-similarity retrieval with configurable minimum similarity thresholds.
  * **Strict Anti-Hallucination Refusal Policy**: If retrieved passages do not supply sufficient evidence, the service returns an explicit refusal (`"could not find sufficient verified information"`).
* **Grounded Quiz Generator (`quiz_generator.py`)**:
  * Generates scenario-based quiz questions grounded directly in retrieved PDF passages, returning verbatim quotes, document name, page number, and official citation.
* **Grounded Curriculum Lessons (`lesson_service.py`)**:
  * Generates structured learning modules with key takeaways, citations, and disclaimers.
* **Knowledge Gap Analyzer (`gap_analyzer.py`)**:
  * Evaluates athlete mastery scores across 4 key pillars (Medicine Safety, TUE, Testing, Prohibited Substances) and pinpoints highest-risk knowledge deficits.
* **PlayClean AI Assistant Modal (`AiAssistantModal.jsx`)**:
  * Global modal in the frontend navbar offering two modes:
    * **Ask Grounded AI**: Instant conversational answers strictly grounded in official PDFs.
    * **Semantic Knowledge Search**: Exploration of raw verified regulatory passages with citations.

---

### 2. 🔐 Authentication, RBAC & Profile Management

* **Role-Based Access Control (RBAC)**:
  * Three protected roles: **Athlete**, **Coach**, and **Admin**.
  * Enforced on backend routes via JWT verification and role authorization middleware (`authenticateToken`, `requireRole`).
* **Athlete Onboarding & Personalization**:
  * Captures athlete’s primary sport (Athletics, Weightlifting, Football, Swimming, Cricket, Boxing, Wrestling, Cycling, Badminton, Basketball).
  * Records competition level (*School*, *District*, *State*, *National*, *International*), age, gender, height/weight, and academy affiliation.
* **Session Persistence**:
  * Token-based authentication with session restoration (`GET /api/auth/me`).
  * Restores user profile, badges, quiz attempt history, scenario logs, and module progress upon app reload.

---

### 3. 🔍 Medicine & Supplement OCR Scanner (`ScannerView.jsx`, `scanner.js`)

* **Multi-Modal Input**:
  * **Live Camera Simulation**: Direct device camera capture for scanning physical packaging labels.
  * **Image File Upload**: Support for PNG, JPG, and WEBP image uploads.
  * **Manual Text Search**: Direct search by commercial product name or active pharmaceutical ingredient.
* **Client-Side Optical Character Recognition (OCR)**:
  * Powered by **Tesseract.js** running in the browser with real-time progress indicators.
  * Extracts active ingredients directly from package photos.
* **Automated Risk Categorization**:
  * Cross-references extracted ingredients against the MySQL database of prohibited substances and commercial products.
  * Classifies products into three distinct risk tiers:
    * 🔴 **Potentially Prohibited**: Contains substances banned in- or out-of-competition (e.g., Pseudoephedrine above threshold, Furosemide, Clenbuterol).
    * 🟡 **Requires Verification**: Permitted under specific administration routes or threshold limits (e.g., Inhaled Salbutamol up to 1600 mcg/24h), or unlisted products requiring physician review.
    * 🟢 **No Relevant Match Found**: Safe baseline ingredients (e.g., unadulterated Paracetamol).
* **Audit Logging & Compliance Disclaimers**:
  * Logs all scans to `scan_results` in MySQL for user historical review.
  * Displays prominent statutory NADA/WADA verification disclaimers on every scan.
  * Triggers milestone badge unlock ("Medicine Checker") after 5 completed scans.

---

### 4. 🗺️ Interactive Learning Map & Curriculum (`LearningMapView.jsx`)

* **8-Stage Progressive Curriculum Path**:
  1. *Anti-Doping Basics & Strict Liability* (NADA India Code Article 2)
  2. *WADA Prohibited List & Categories* (S1 to S9 classification system)
  3. *Nutritional Supplements & Contamination* (Managing risks & batch testing)
  4. *Therapeutic Use Exemptions (TUE)* (Criteria, 30-day rule & emergency exemptions)
  5. *Sample Collection & DCO Protocol* (Step-by-step urine & blood testing protocol)
  6. *Testing Procedures & Chain of Custody* (Rights and responsibilities of athletes)
  7. *Athlete Whereabouts & Testing Pool* (60-minute testing window & RTP)
  8. *Sanctions & Results Management* (Anti-Doping Rule Violations & ineligibility)
* **Interactive Study Modal**:
  * Connects dynamically to the AI service (`/api/ai/grounded-module/:topic`) to display source citations, key takeaways, and verbatim regulatory quotes.
* **Module Progression Engine**:
  * Tracks completed lessons, completion timestamps, earned XP, and unlocks subsequent stages upon completion.

---

### 5. 🎯 Adaptive Quiz Engine (`QuizView.jsx`, `quizzes.js`)

* **Sport-Tailored Questions**:
  * Dynamically filters questions relevant to the athlete's primary sport and high-risk substances.
* **Dynamic Difficulty**:
  * Multi-tier questions: `EASY`, `MEDIUM`, `HARD`, `EXPERT`.
* **AI Grounded Question Generation**:
  * Includes an on-demand generator button that queries ChromaDB to generate fresh, grounded questions with document name, page number, and source quote.
* **Immediate Feedback & Gamification**:
  * Visual green/red answer highlighting, comprehensive explanations, confetti animations, and instant XP awards.
* **Attempt Tracking & Offline Resilience**:
  * Records attempts to MySQL (`quiz_attempts`) and calculates user accuracy percentage.
  * Supports offline fallback questions when network connectivity is lost.

---

### 6. 🎮 Realistic Scenario Simulator ("Dope-Test Simulator") (`ScenarioSimulatorView.jsx`, `games.js`)

* **Real-World Interactive Dilemmas**:
  * *Post-Competition Sample Collection Walkthrough*: Step-by-step notification by a Doping Control Officer (DCO), chaperone observation, hydration choices, and signing forms.
  * *Uncertified Dietary Supplement Offer*: Evaluating gym peer pressure, unlisted pre-workout stimulants, and strict liability consequences.
* **Branching Decision Trees**:
  * Immediate educational consequence feedback on every choice made.
  * Decision quality scoring (e.g., 95% compliant vs. 40% violation risk) and XP rewards.

---

### 7. 📖 Prohibited Substances Catalog & Explorer (`SubstanceExplorerView.jsx`, `substances.js`)

* **Comprehensive Searchable Catalog**:
  * Filterable by WADA substance categories:
    * *S1: Anabolic Agents* (Stanozolol, Clenbuterol, Nandrolone)
    * *S2: Peptide Hormones & Growth Factors* (EPO, HGH)
    * *S3: Beta-2 Agonists* (Salbutamol, Formoterol)
    * *S5: Diuretics & Masking Agents* (Furosemide, Hydrochlorothiazide)
    * *S6: Stimulants* (Pseudoephedrine, Modafinil, Methylphenidate)
    * *S9: Glucocorticoids* (Prednisolone, Dexamethasone)
    * *P1: Beta-blockers* (Propranolol — prohibited in precision sports)
* **Detailed Substance Cards**:
  * Displays WADA classification code, in-competition vs. out-of-competition prohibition status, common commercial brand names, legitimate medical uses, and severe health hazards.

---

### 8. 🏅 Gamification & Personalization System

* **XP & Leveling Progression**:
  * **Level 1 — Rookie** (0 XP)
  * **Level 2 — Aware Athlete** (1,000 XP)
  * **Level 3 — Clean Competitor** (2,000 XP)
  * **Level 4 — Clean Champion** (3,000 XP)
  * **Level 5 — Anti-Doping Pro / Clean Sport Leader** (4,000+ XP)
* **Streak Multiplier**:
  * 7-day clean learning streak counter with active flame indicators.
* **Unlockable Badges**:
  * 🏅 `first_quest`: First daily anti-doping quest completed.
  * 🔥 `streak_7`: Maintained a 7-day clean learning streak.
  * 💊 `medicine_checker`: Scanned or searched 5 medicines.
  * 🧠 `rule_master`: 100% accuracy in Prohibited Substances Quiz.
  * 🎯 `perfect_score`: 100% on 3 consecutive quizzes.
  * 🏆 `clean_champion`: Achieved Champion rank (2,000+ XP).
  * 📚 `knowledge_builder`: Completed 10 curriculum learning modules.
  * ⚡ `speed_learner`: Answered 5 questions correctly in under 10 seconds.
  * 📋 `tue_expert`: Mastered Therapeutic Use Exemption regulations.
  * 🛡️ `doping_guardian`: Completed all realistic dope-test scenario simulations.
* **Dynamic Daily Quests**:
  * Sport-specific daily challenges (e.g., *"Athletics Cold Medicine Challenge"*) with 3-minute completion targets and bonus XP.
* **Personalized AI Recommendations**:
  * Automatically analyzes knowledge scores and recommends targeted repair challenges for the athlete’s weakest topic.

---

### 9. 🏆 Multi-Tier Leaderboards (`LeaderboardView.jsx`, `leaderboard.js`)

* **Tiered Competitive Rankings**:
  * **Global Leaderboard**: Top athletes across all sports and academies.
  * **Sport-Specific Leaderboard**: Peer rankings within the athlete's specific sport.
  * **Academy-Specific Leaderboard**: Inter-squad rankings within the athlete's regional sports academy.
* **Leaderboard Metrics**: Shows rank, athlete name, academy, level title, streak, knowledge score, and total XP.

---

### 10. 👥 Role-Based Portals

#### Athlete Portal (`AthleteDashboard.jsx`)
* Overview of XP progress, current rank badge, daily streak, and overall knowledge score.
* 4-pillar mastery breakdown (Medicine Safety, TUE, Testing, Prohibited Substances).
* Daily Quest card with action trigger.
* Quick-access launcher cards for Scanner, Quiz, Simulator, and Learning Map.
* Integrated AI Gap Analysis button.

#### Coach & Academy Dashboard (`CoachDashboard.jsx`)
* Academy-level compliance metrics: Overall Academy Compliance Score %, Total Athletes, Active Athletes, and Module Completion Rate.
* Automated Compliance Risk Alerts (e.g., *"Squad TUE Awareness Below Target"*, *"Missing Supplement Verification"*).
* Squad Athlete Directory displaying each athlete's mastery score, TUE score, streak, and real-time risk tag (*Low Risk*, *TUE Risk*, *High Risk*).
* Detailed athlete inspection modal.

#### Admin Management Console (`AdminDashboard.jsx`)
* Platform health and system metrics: Total users, registered athletes, quizzes taken, and medicine scans conducted.
* User directory with role filters and profile inspection.
* Interactive Quiz Question Editor: Add/modify curriculum questions, options, correct answers, and XP rewards.
* Prohibited Substance Database Editor: Add/modify chemical substances, WADA codes, and prohibition status.

---

### 11. 🌐 Multilingual Localization (`locales/`)

* Instant live language switching across the entire platform via top navbar:
  * 🇬🇧 **English** (`en.json`)
  * 🇮🇳 **Hindi (हिन्दी)** (`hi.json`)
  * 🇮🇳 **Tamil (தமிழ்)** (`ta.json`)
  * 🇮🇳 **Malayalam (മലയാളം)** (`ml.json`)
* Full coverage across dashboard labels, navigation menus, disclaimers, and gamification feedback.

---

### 12. 🎨 Visual Aesthetics & 3D Interactive Graphics

* **Modern Sports-Tech Visual Design**:
  * Dark carbon background (`#090A09` / `slate-950`) paired with high-energy athletic lime (`#B8F34A`) and emerald accents.
  * Glassmorphism cards, glowing status badges, and micro-interactions.
* **Interactive Three.js 3D Emblem (`heroScene.js`)**:
  * 3D extruded metallic shield geometry rotating in real-time.
  * Gold/orange inner orbit ring and athletic lime particle stars responsive to user mouse movement.
* **Animated Geometric Polyhedron Wireframe (`LandingPageView.jsx`)**:
  * Responsive rotating geometric mesh symbolizing structural integrity and fair play.

---

## 💾 Relational Database Schema Summary (MySQL 8.0+)

| Table Name | Primary Key | Foreign Keys / Key Indexes | Description |
| :--- | :--- | :--- | :--- |
| `users` | `id` (VARCHAR 36) | `UNIQUE(email)`, `INDEX(role)` | User authentication credentials, role, country, language. |
| `sports` | `id` | `UNIQUE(name)` | Sports catalog, category, high-risk substance associations. |
| `academies` | `id` | `UNIQUE(code)` | Regional academies, codes, locations. |
| `athlete_profiles` | `user_id` | `FK(users)`, `FK(sports)`, `FK(academies)` | Athlete XP, level, streak, 4-pillar anti-doping mastery scores. |
| `coach_profiles` | `user_id` | `FK(users)`, `FK(academies)` | Coach assignments and academy affiliations. |
| `substances` | `id` | `INDEX(category)`, `INDEX(name)` | Official WADA/NADA 2026 prohibited substance catalog. |
| `medicine_products`| `id` | `FK(substances)`, `INDEX(product_name)`| Commercial pharmaceutical products and active ingredients. |
| `quiz_questions` | `id` | `FK(sports)`, `INDEX(topic)` | Curated and AI-grounded quiz question bank with citations. |
| `quiz_attempts` | `id` | `FK(users)`, `FK(quiz_questions)` | Detailed log of athlete quiz responses, correctness, XP. |
| `scenarios` | `id` | `FK(sports)` | Dope-test and decision simulation scenarios with JSON choices. |
| `scenario_attempts`| `id` | `FK(users)`, `FK(scenarios)` | Log of athlete choices, feedback received, decision scores. |
| `badges` | `id` | `UNIQUE(code)` | Achievement badge definitions, icons, XP requirements. |
| `user_badges` | `(user_id, badge_id)`| `FK(users)`, `FK(badges)` | Junction table recording unlocked badges and timestamps. |
| `scan_results` | `id` | `FK(users)` | Audit trail of OCR scans, extracted text, and risk verdicts. |
| `module_progress` | `id` | `FK(users)`, `UNIQUE(user_id, module_id)` | Status and completed lessons across curriculum modules. |
| `audit_logs` | `id` | `FK(users)` | Administrative and security activity audit log. |

---

## 📡 REST API & Service Endpoints

### Backend API (`http://localhost:5000`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health and MySQL connection status | No |
| `POST` | `/api/auth/register` | Register athlete or coach | No |
| `POST` | `/api/auth/login` | Login and obtain JWT token | No |
| `GET` | `/api/auth/me` | Restore user session and profiles | JWT |
| `GET` | `/api/athlete/dashboard`| Fetch athlete stats, scores, and daily quest | JWT (Athlete/Admin) |
| `PUT` | `/api/athlete/profile` | Update athlete sport, level, or language | JWT (Athlete/Admin) |
| `GET` | `/api/athlete/recommendations` | Get AI personalization recommendations | JWT (Athlete/Admin) |
| `GET` | `/api/athlete/modules` | Get curriculum modules and completion progress | JWT |
| `POST` | `/api/athlete/modules/:id/complete` | Mark a learning module as completed | JWT |
| `GET` | `/api/quizzes` | Fetch quiz questions (filterable by sport/topic)| JWT |
| `POST` | `/api/quizzes/:id/submit` | Submit answer, earn XP, update streak/badges | JWT |
| `GET` | `/api/quizzes/attempts`| Fetch quiz attempt history and accuracy stats | JWT |
| `GET` | `/api/games` | Fetch interactive scenario simulations | JWT |
| `POST` | `/api/games/:id/complete` | Submit scenario choice and get decision score | JWT |
| `POST` | `/api/scanner/check` | Analyze medicine name or OCR text for risks | JWT |
| `GET` | `/api/scanner/history` | Get user's medicine scan history | JWT |
| `GET` | `/api/substances` | Search prohibited substances catalog | No |
| `GET` | `/api/substances/:id` | Get specific substance details | No |
| `GET` | `/api/leaderboard` | Get rankings (`global`, `sport`, `academy`) | No |
| `GET` | `/api/coach/dashboard` | Get academy squad compliance and risk alerts | JWT (Coach/Admin) |
| `GET` | `/api/admin/metrics` | Get platform metrics and system counts | JWT (Admin) |
| `GET` | `/api/admin/users` | Get user list with role details | JWT (Admin) |
| `POST` | `/api/admin/quizzes` | Add a new quiz question | JWT (Admin) |
| `POST` | `/api/admin/substances` | Add a new prohibited substance | JWT (Admin) |
| `POST` | `/api/ai/ask` | Proxy to Grounded AI question answering | No |
| `POST` | `/api/ai/search` | Proxy to Knowledge Base semantic search | No |
| `POST` | `/api/ai/generate-grounded-quiz` | Proxy to generate grounded quiz question | No |
| `GET` | `/api/ai/grounded-modules` | Proxy to list grounded learning modules | No |
| `GET` | `/api/ai/grounded-module/:topic` | Proxy to fetch grounded module with quotes | No |

### AI Microservice (`http://localhost:8000`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Service health, version, and vector store chunk count |
| `POST` | `/api/knowledge/search` | Dense vector semantic search against official NADA/WADA PDFs |
| `POST` | `/api/ai/ask` | Grounded QA with citation verification and refusal logic |
| `GET` | `/api/knowledge/stats` | Vector store and ingestion registry statistics |
| `POST` | `/api/ai/generate-grounded-quiz` | Grounded scenario-based quiz generation with exact PDF citation |
| `GET` | `/api/ai/grounded-modules` | List grounded curriculum modules |
| `GET` | `/api/ai/grounded-module/{topic}` | Fetch authoritative synthesized lesson with citations & quotes |
| `POST` | `/api/ai/analyze-gap` | Multi-pillar athlete knowledge gap diagnostic |

---

## 👥 Demo User Accounts

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Athlete** | `aarav@playclean.org` | `password123` | Track Sprinter (State Level, 2,450 XP, Level 4 Clean Champion) |
| **Athlete** | `priya@playclean.org` | `password123` | Weightlifter (National Level, 1,850 XP, Level 3) |
| **Coach** | `coach@nsa.org` | `password123` | Head Athletics Coach, National Sports Academy |
| **Coach** | `coach@oec.org` | `password123` | Senior Coach, Olympic Excellence Center |
| **Admin** | `admin@playclean.org` | `password123` | System Administrator / NADA India Official |

---

## 🧪 Verification & Test Coverage

The platform is backed by comprehensive automated test suites:

* **AI Service Grounded RAG Tests (`ai-service/tests/`)**:
  * `test_knowledge_engine.py`: 13 automated tests covering PDF extraction, semantic chunking, embedding generation, similarity threshold filtering, and source citation preservation.
  * `test_rag_expansion.py`: Verifies over 500 chunks indexed across 5 official WADA/NADA regulatory PDFs, metadata quality, and honest refusal behavior when queries lack evidence.
* **Backend API & RBAC Tests (`backend/tests/`)**:
  * `database_mysql.test.js`: Verifies MySQL connection, schema integrity, and repository CRUD operations.
  * `role_rbac.test.js`: Validates JWT authentication and role-based permissions (Athlete, Coach, Admin).
  * `quizzes.test.js` & `quizzes_api.test.js`: Validates quiz flows, score submissions, and XP increments.
  * `scanner_substances.test.js`: Validates OCR ingredient matching and substance risk categorization.
  * `ai_proxy.test.js`: Validates backend proxy forwarding and timeout handling.
  * `e2e_frontend_api_integration.test.js`: End-to-end integration tests connecting frontend client routines to backend endpoints.

---

## 📊 Feature Audit Matrix & Project Maturity Status

*Full end-to-end audit details available in [STATUS_AUDIT_REPORT.md](file:///d:/DesignThinking/STATUS_AUDIT_REPORT.md).*

### Core Anti-Doping Features Audit (26 Features)

| # | Feature | Status | Responsible Files / Endpoints | Notes |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Login / Register** | **COMPLETE** | `AuthView.jsx`, `routes/auth.js` | Bcrypt, JWT, role selection (Athlete/Coach). |
| 2 | **Athlete Profile** | **COMPLETE** | `AthleteDashboard.jsx`, `routes/athlete.js` | Sport, level, age, physical stats, 4-pillar scores. |
| 3 | **Coach Functionality** | **COMPLETE** | `CoachDashboard.jsx`, `routes/coach.js` | Squad compliance rate, risk alerts, athlete directory. |
| 4 | **Admin Functionality** | **COMPLETE** | `AdminDashboard.jsx`, `routes/admin.js` | System metrics, user directory, quiz/substance editors. |
| 5 | **Learn Curriculum** | **COMPLETE** | `LearningMapView.jsx`, `routes/athlete.js` | 8 progressive stages with grounded lesson modals. |
| 6 | **AI Anti-Doping Q&A** | **COMPLETE** | `AiAssistantModal.jsx`, `routes/ai.js` | Grounded answers with strict anti-hallucination refusal. |
| 7 | **RAG Knowledge Search** | **COMPLETE** | `AiAssistantModal.jsx`, `routes/ai.js` | Raw verified regulatory passages with page citations. |
| 8 | **Quiz Engine** | **COMPLETE** | `QuizView.jsx`, `routes/quizzes.js` | Timer, multi-choice, immediate explanations. |
| 9 | **Adaptive Quiz** | **COMPLETE** | `QuizView.jsx`, `quiz_generator.py` | Sport-filtered, difficulty tiers, weak topic repair. |
| 10 | **Quiz Scoring** | **COMPLETE** | `QuizView.jsx`, `routes/quizzes.js` | Scores attempts, calculates accuracy, updates 4 pillars. |
| 11 | **XP Progression** | **COMPLETE** | `AppContext.jsx`, `repository.js` | Awarded on quizzes, simulations, and modules. |
| 12 | **Levels Progression** | **COMPLETE** | `AppContext.jsx`, `repository.js` | 5 tiers: Rookie to Anti-Doping Pro (1,000 XP/level). |
| 13 | **Badges System** | **COMPLETE** | `AthleteDashboard.jsx`, `repository.js` | 10 distinct badges (`b-1` to `b-10`) stored in DB. |
| 14 | **Achievements** | **PARTIAL** | Integrated into Badges system | Handled via Badges; no separate achievements tab. |
| 15 | **Learning Streaks** | **COMPLETE** | `AthleteDashboard.jsx`, `repository.js` | Daily active clean learning streaks. |
| 16 | **Leaderboards** | **COMPLETE** | `LeaderboardView.jsx`, `routes/leaderboard.js` | Filterable by Global, Sport, and Academy. |
| 17 | **Scenario Simulator** | **COMPLETE** | `ScenarioSimulatorView.jsx`, `routes/games.js`| Branching DCO dope-testing & supplement dilemmas. |
| 18 | **Activity Tracking** | **PARTIAL** | `quiz_attempts`, `scan_results` | Logged in database; no single unified timeline UI. |
| 19 | **AI Gap Analysis** | **COMPLETE** | `AthleteDashboard.jsx`, `routes/ai.js` | 4-pillar deficit diagnostics & targeted repair action. |
| 20 | **Product/Substance Scanner**| **COMPLETE** | `ScannerView.jsx`, `routes/scanner.js` | Matches ingredients against WADA database. |
| 21 | **Optical Character Recog (OCR)**| **COMPLETE** | `ScannerView.jsx` (`tesseract.js`) | Client-side OCR extracts ingredients from packaging. |
| 22 | **Barcode Scanning** | **NOT IMPLEMENTED**| N/A | Barcode reader library not yet integrated. |
| 23 | **Scanner History** | **COMPLETE** | `ScannerView.jsx`, `routes/scanner.js` | Persists scan results to audit logs. |
| 24 | **Notifications** | **MOCK / PARTIAL** | `AdminDashboard.jsx` | Toast alerts only; no push notification service. |
| 25 | **AI Recommendations** | **COMPLETE** | `AthleteDashboard.jsx`, `routes/athlete.js` | Tailored knowledge repair challenges. |
| 26 | **Mobile Application** | **NOT IMPLEMENTED**| N/A | React Native + Expo planned for Phase 7. |

### Project Maturity Summary: ~72%
* **Backend API & RBAC**: 90%
* **Frontend Web (React 18)**: 90%
* **Learning & Quiz Engine**: 95%
* **Gamification & Leaderboard**: 95%
* **AI & ChromaDB RAG Engine**: 85%
* **Medicine Scanner**: 75%
* **Database (MongoDB Target)**: 30% (MySQL implemented; MongoDB migration pending)
* **Mobile (React Native + Expo)**: 0%

---

## 🗺️ Database Migration Roadmap: Transition to MongoDB + MongoDB Compass

The platform backend currently utilizes MySQL 8.0+ / in-memory store. The target single source of truth is **MongoDB + MongoDB Compass**:

1. **Add Mongoose**: Introduce `mongoose` to `backend/package.json` and configure `src/db/mongoConnection.js` pointing to `mongodb://localhost:27017/playclean`.
2. **Define Mongoose Models**: Create schema definitions for `User`, `AthleteProfile`, `CoachProfile`, `Sport`, `Academy`, `Substance`, `MedicineProduct`, `QuizQuestion`, `QuizAttempt`, `Scenario`, `ScenarioAttempt`, `Badge`, `ScanResult`, and `ModuleProgress`.
3. **Refactor Repository**: Update `src/db/repository.js` to execute Mongoose queries, preserving all 35 existing REST route contracts.
4. **Seed MongoDB Data**: Run `seedMongo.js` to populate WADA 2026 substances, medicines, sports, academies, and quizzes for instant inspection in MongoDB Compass.

---

## ⚠️ Compliance & Safety Statement

> **Notice**: PlayClean provides educational and informational guidance only. Scanning a medicine or searching a substance does **not** constitute medical clearance or official anti-doping authorization. Athletes must always verify medications with official WADA/NADA 2026 Prohibited Lists or consult an accredited sports physician before consuming any medication or dietary supplement.

