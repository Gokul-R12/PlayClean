# 🏆 PlayClean — AI-Powered Anti-Doping Awareness Mobile Platform

PlayClean is an AI-powered gamified anti-doping awareness and compliance-support platform for athletes, coaches, and sports administrators. The platform transforms complex anti-doping regulations (WADA & NADA 2026) into short, personalized, interactive learning experiences, medicine packaging OCR scanners, scenario simulators, and team compliance dashboards.

---

## 🌟 Core Features

- **Personalized AI Quiz Engine**: Adaptive difficulty (EASY to EXPERT) and grounded RAG question generation tailored to the athlete's sport (Athletics, Weightlifting, Football, Swimming, etc.).
- **Medicine & Supplement OCR Scanner**: Camera simulation and label image OCR to extract ingredients and match them against verified prohibited substance databases.
- **Interactive Scenario Simulator**: Realistic "Dope-Test Simulator" post-competition walkthroughs, sample collection choices, and decision quality scoring.
- **Gamification Engine**: Daily Quests, XP system, level progression (Rookie to Clean Sport Leader), 7-day streak tracker, unlockable badges, and multi-tier leaderboards (Global, Sport, Academy).
- **Multilingual Support**: Instant live translation between **English, Tamil (தமிழ்), Hindi (हिन्दी), and Malayalam (മലയാളം)**.
- **Offline-First Architecture**: Local caching of modules and questions with sync status indicators (`ONLINE`, `OFFLINE`, `SYNCING`).
- **Coach & Academy Dashboard**: Squad compliance score %, risk alerts (e.g. low TUE awareness), athlete performance tracking, and detailed analytics.
- **Administrator Management Console**: User management, quiz question editor, prohibited substance database editor, and platform system metrics.
- **Safety Disclaimer**: Prominent NADA/WADA verification disclaimers on all medicine scanning and substance queries.

---

## 📁 Repository Structure

```text
PlayClean-main/
├── backend/                  # Node.js + Express REST API
│   ├── src/
│   │   ├── db/               # MySQL connection pooling, repository layer, & init scripts
│   │   │   ├── connection.js # MySQL pool, DATABASE_URL/env parsing, fail-safe logic
│   │   │   ├── repository.js # Relational data access layer for all models
│   │   │   └── initDb.js     # Automated MySQL schema & seed runner
│   │   ├── middleware/       # JWT Auth & Role-Based Authorization
│   │   ├── routes/           # REST API routes (quizzes, scanner, games, auth, admin)
│   │   ├── db.js             # Explicit local-development fallback in-memory store
│   │   └── server.js         # Express server entry point
│   ├── package.json
│   └── .env.example
│
├── ai-service/               # Python FastAPI AI Engine
│   ├── app/
│   │   ├── rag/              # Verified WADA/NADA 2026 RAG Knowledge Base (ChromaDB)
│   │   ├── services/         # Quiz generator, scenario engine, gap analyzer
│   │   └── main.py           # FastAPI server entry point
│   └── requirements.txt
│
├── database/
│   ├── schema.sql            # Primary MySQL 8.0+ schema (InnoDB, utf8mb4)
│   └── seed.sql              # Baseline seed data (sports, academies, substances, badges, users)
│
├── docs/
│   └── database.md           # Database architecture, configuration & lifecycle guide
│
├── frontend/                 # React + Vite + Tailwind CSS Mobile & Web App
│   ├── src/
│   │   ├── components/       # Navbar, BottomNav, OnboardingModal, DisclaimerBanner
│   │   ├── views/            # Dashboard, Quiz, Scenario, Scanner, Explorer, Map, Coach, Admin
│   │   ├── locales/          # en.json, ta.json, hi.json, ml.json
│   │   ├── store/            # AppContext state provider
│   │   └── App.jsx           # Main App wrapper
│   └── package.json
└── README.md
```

---

## 🏛️ Database Architecture

- **Primary Application Database**: **MySQL (8.0+)** is the sole primary application database for all structured relational data (users, athlete & coach profiles, substances, medicine verification, quizzes, games, and audit history).
- **Secondary Databases**: SQLite, PostgreSQL, and MongoDB are **not used**.
- **Vector Knowledge Base**: **ChromaDB** is used exclusively by the Python FastAPI service (`ai-service/`) for dense vector embeddings of official 2026 WADA/NADA anti-doping documents.
- **Local Fallback**: An in-memory store is provided strictly as an explicit fallback during local development when MySQL is not running. In production (`NODE_ENV=production`), startup safely halts if MySQL is unavailable.
- Detailed documentation: [docs/database.md](docs/database.md).

---

## 🚀 Quick Start Guide

### One-Command Launch (All Services Concurrently)
Run everything (Backend + Frontend + AI Service) together directly from the root repository directory:
```bash
npm run dev
# OR double-click / run:
.\start.bat
```

---

### Individual Service Setup

#### 1. Database Initialization (MySQL)
Ensure your MySQL server is running and configure `.env` (using `DATABASE_URL` or `MYSQL_*` variables). Then run:
```bash
npm run db:init
# (or cd backend && npm run db:init)
```
*(Tip: Use `npm run db:reset` to recreate and re-seed from scratch).*

### 2. Backend API Setup (Node.js)
```bash
cd backend
npm install
npm run dev
```
Running on `http://localhost:5000`. Health check at `http://localhost:5000/api/health`.

### 3. Frontend Setup & Launch
```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. AI Service Setup (Python FastAPI)
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```
Running on `http://localhost:8000`.

---

## 👥 Demo User Accounts

You can switch between roles directly using the top navigation role dropdown or test with these accounts:

| Role | Email | Password | Description |
| :--- | :--- | :--- | :--- |
| **Athlete** | `aarav@playclean.org` | `password123` | Track Sprinter (State Level) |
| **Coach** | `coach@nsa.org` | `password123` | Head Coach, National Sports Academy |
| **Admin** | `admin@playclean.org` | `password123` | System Administrator / NADA Official |

---

## ⚠️ Compliance & Safety Statement

PlayClean provides educational and informational support only. Scanning a medicine or querying a substance result does NOT constitute medical clearance or official anti-doping approval. Always verify with official WADA/NADA guidance or a qualified sports doctor before consuming any medication.
