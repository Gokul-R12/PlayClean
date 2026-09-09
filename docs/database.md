# PlayClean Database Architecture & MySQL Guide

## 1. Architecture Decision

**MySQL (8.0+) is the sole primary application database for PlayClean.**

- **Single Production Store**: All core business entities—including user authentication, athlete profiles, coach oversight, prohibited substances catalog, quiz attempts, scenario simulations, scan audit history, and badges—are persisted exclusively in MySQL.
- **No Secondary Application Databases**: PostgreSQL, MongoDB, SQLite, or any secondary application databases are **not used** and must not be introduced into the PlayClean architecture.
- **ChromaDB Vector Store**: Kept exclusively within the Python FastAPI AI service (`ai-service/`) for dense vector embeddings and semantic retrieval of the official WADA/NADA 2026 PDF regulatory knowledge base.
- **In-Memory Store Policy**: The in-memory data store exists strictly as an explicit local-development fallback when a local MySQL instance is temporarily unavailable. It is **never** used as a production path.

---

## 2. Environment Configuration

The backend supports both unified connection strings and discrete configuration variables. If `DATABASE_URL` is set, it is parsed first; discrete variables act as granular overrides.

### Option A: Unified Connection String
```env
DATABASE_URL=mysql://<user>:<password>@<host>:<port>/<database>
```
*Example:*
```env
DATABASE_URL=mysql://root:password@localhost:3306/playclean
```

### Option B: Discrete MySQL Environment Variables
```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_secure_password
MYSQL_DATABASE=playclean
MYSQL_SSL=false
MYSQL_CONNECTION_LIMIT=10
MYSQL_CONNECT_TIMEOUT=5000
```
*(Aliases `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL` are also recognized).*

### Fail-Safe & Fallback Controls
```env
# Enforces production safety. When NODE_ENV=production, startup fails immediately
# if MySQL is unreachable, preventing accidental volatile in-memory operation.
ALLOW_IN_MEMORY_FALLBACK=false
```

---

## 3. Safe Startup & Connection Status

On application boot (`src/server.js`), `initializeDatabase()` performs an active connectivity check (`SELECT 1 as is_alive`):

1. **Production Mode (`NODE_ENV=production`)**:
   - Requires a valid MySQL connection.
   - If MySQL is offline or misconfigured, the server logs a fatal diagnostic error (`🚨 [DB Adapter] FATAL: Failed to connect to production MySQL database...`) and safely halts execution (`process.exit(1)`).
   - This ensures container orchestrators (e.g. Kubernetes, Docker Compose, ECS) immediately detect the unhealthy state.

2. **Local Development Mode (`NODE_ENV=development`)**:
   - Attempts to connect to MySQL first.
   - If MySQL is unavailable, logs a clear warning:
     ```text
     ⚠️  [DB Adapter] Could not connect to MySQL at localhost:3306/playclean (Access denied / ECONNREFUSED). Local-development in-memory fallback is active.
     ```
   - Automatically initializes the demo in-memory dataset so developers can test UI and API routes immediately.

3. **Runtime Health API (`GET /api/health`)**:
   Returns the current database connection state:
   ```json
   {
     "status": "ONLINE",
     "service": "PlayClean Backend API",
     "database": {
       "connected": true,
       "driver": "mysql",
       "host": "localhost",
       "port": 3306,
       "database": "playclean",
       "error": null,
       "fallbackActive": false
     },
     "timestamp": "2026-09-08T14:45:00.000Z"
   }
   ```

---

## 4. Schema & Seed Lifecycle Workflow

All database DDL and DML scripts are located in `database/`:
- `database/schema.sql`: Pure MySQL 8.0+ schema using `ENGINE=InnoDB` and `utf8mb4_unicode_ci`.
- `database/seed.sql`: Complete baseline data including 10 sports, 5 academies, 10 prohibited substances, 6 medicine products, quiz questions, interactive dope-test scenarios, badges, and demo users.

### NPM Scripts (Run in `backend/`)

| Command | Description |
| :--- | :--- |
| `npm run db:init` | Connects to MySQL, auto-creates database `playclean` if not exists, and applies schema + seed data. |
| `npm run db:schema` | Applies only `database/schema.sql` (no seed records). |
| `npm run db:seed` | Applies only `database/seed.sql`. |
| `npm run db:reset` | Drops database `playclean` if existing, recreates it clean, and re-applies schema + seed data. |

---

## 5. Relational Schema Summary

| Table | Description | Primary Key | Key Foreign Keys & Indexes |
| :--- | :--- | :--- | :--- |
| `users` | Core accounts (athletes, coaches, admins) | `id` (UUID) | `email` (UNIQUE), `role` index |
| `sports` | Sports categories & high-risk substance mappings | `id` | `name` (UNIQUE) |
| `academies` | Regional academies & training hubs | `id` | `code` (UNIQUE) |
| `athlete_profiles` | XP, levels, streaks, anti-doping mastery scores | `user_id` | `FK users(id)`, `FK sports(id)`, `FK academies(id)` |
| `coach_profiles` | Academy coach designations | `user_id` | `FK users(id)`, `FK academies(id)` |
| `substances` | Prohibited list (WADA/NADA 2026) | `id` | `category` index, `name` index |
| `medicine_products` | OTC/prescription product verification data | `id` | `FK substances(id)`, `product_name` index |
| `quiz_questions` | Adaptive anti-doping curriculum items | `id` | `FK sports(id)`, `topic` index |
| `quiz_attempts` | Historical user responses, XP awarded | `id` | `FK users(id)`, `FK quiz_questions(id)` |
| `scenarios` | Realistic decision simulations (DCO testing, etc.) | `id` | `FK sports(id)` |
| `scenario_attempts` | Decision scores and outcomes | `id` | `FK users(id)`, `FK scenarios(id)` |
| `badges` | Unlockable achievements and milestones | `id` | `code` (UNIQUE) |
| `user_badges` | Athlete earned badges | `(user_id, badge_id)` | `FK users(id)`, `FK badges(id)` |
| `scan_results` | OCR medicine scan logs & compliance checks | `id` | `FK users(id)` |
| `audit_logs` | Security & compliance audit trail | `id` | `FK users(id)` |

---

## 6. Demo User Accounts in MySQL Seed

When `database/seed.sql` is applied, the following demo accounts are available:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Athlete** | `aarav@playclean.org` | `password123` | Track Sprinter (State Level, 2450 XP, Level 4) |
| **Athlete** | `priya@playclean.org` | `password123` | Weightlifting (National Level, 1850 XP) |
| **Coach** | `coach@nsa.org` | `password123` | Head Athletics Coach, National Sports Academy |
| **Coach** | `coach@oec.org` | `password123` | Senior Swimming Coach, Olympic Excellence Center |
| **Admin** | `admin@playclean.org` | `password123` | NADA Official / System Administrator |
