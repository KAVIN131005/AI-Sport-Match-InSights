# 🚀 Quick Start Reference Card

## One-Time Setup

```bash
# 1. Install backend dependencies
cd backend
pip install -r requirements.txt

# 2. Install frontend dependencies
cd frontend
npm install
```

## Running the Project

**Terminal 1 (Backend):**
```bash
cd backend
uvicorn app.main:app --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

**Browser:** http://localhost:5173

---

## API KEY - What You Need to Know

| Aspect | Answer |
|--------|--------|
| **Do I need to signup?** | ❌ NO |
| **Is there a cost?** | ❌ NO |
| **API Key** | `3` (already configured) |
| **Website** | https://www.thesportsdb.com |
| **Rate Limit** | 30 requests/minute (enough) |
| **Where configured** | `backend/.env` |

---

## Usage Flow (Step-by-Step)

### Step 1: Fetch Data (Dashboard)
```
Click "Fetch Data" button
→ Connects to TheSportsDB free API
→ Downloads 2 seasons of EPL matches (~60-80 matches)
→ Stores in backend/data/matches.csv
→ Takes 10-20 seconds
```

### Step 2: Train Model (Dashboard)
```
Click "Train Model" button
→ Reads CSV data
→ Builds features from match statistics
→ Trains RandomForestClassifier
→ Shows accuracy %
→ Saves model to backend/trained_models/
→ Takes 30 seconds
```

### Step 3: Make Predictions (Predictions Page)
```
Select home team and away team
→ Click "Predict Match"
→ Shows 3 charts:
   1. Win probability (donut)
   2. Expected Goals (bar)
   3. Head-to-head (panels)
   4. Team comparison (radar)
```

### Step 4: Explore (Teams & Players Pages)
```
Teams page:
  - View full league standings
  - Select team for detailed analysis
  - Compare two teams

Players page:
  - Select team to see player impact scores
  - Search for any player
```

---

## Key Files

| File | Purpose |
|------|---------|
| `backend/.env` | API key & settings |
| `backend/data/matches.csv` | Downloaded match data |
| `backend/trained_models/` | Saved ML models |
| `frontend/.env` | Backend URL |
| `README.md` | Full documentation |
| `API_DOCUMENTATION.md` | API reference |

---

## API Endpoints Summary

```
FETCHING DATA
  GET /api/matches/fetch            → Download from TheSportsDB
  GET /api/matches/recent           → Recent matches

LEAGUE & TEAMS
  GET /api/matches/teams            → All teams
  GET /api/matches/standings        → League table
  GET /api/matches/team-stats       → Single team stats
  GET /api/matches/head-to-head     → Team comparison
  GET /api/matches/performance-trend → Team over time

PREDICTIONS
  POST /api/predict/train           → Train model
  POST /api/predict/match           → Predict match
  POST /api/predict/expected-goals  → xG estimate
  GET /api/predict/model-status     → Check if ready

PLAYERS
  GET /api/players/impact           → Player scores
  GET /api/players/search           → Search players
  GET /api/players/team-roster      → Team players

MONITORING
  GET /api/health                   → Check status
```

---

## Troubleshooting Quick Fixes

| Problem | Fix |
|---------|-----|
| "Backend not connected" | Run: `uvicorn app.main:app --reload` in backend/ |
| "No events found" | Click Dashboard → "Fetch Data" first |
| "Model not trained" | Click Dashboard → "Train Model" |
| Port 8000 already in use | `lsof -i :8000` then `kill -9 <PID>` |
| Port 5173 already in use | `lsof -i :5173` then `kill -9 <PID>` |
| Frontend blank | Press F12 → Console → Check errors |
| Data fetching slow | API might be rate-limited, wait a minute |

---

## Tech Stack Versions

| Technology | Version |
|------------|---------|
| Python | 3.11+ |
| FastAPI | 0.115.6 |
| React | 18+ |
| Node | 16+ |
| Vite | 6.4.1 |
| Tailwind | 3.x |

---

## File Structure (Important Paths)

```
AI Sports Match Insight Engine/
├── backend/
│   ├── app/main.py              ← FastAPI app
│   ├── app/config.py            ← Settings
│   ├── app/routers/             ← API endpoints
│   ├── app/services/            ← Business logic
│   ├── data/                    ← CSV storage (created when fetching)
│   ├── trained_models/          ← Models (created when training)
│   ├── requirements.txt
│   └── .env                     ← API key here
│
├── frontend/
│   ├── src/pages/               ← Dashboard, Predictions, Teams, Players
│   ├── src/components/          ← Charts and UI components
│   ├── src/services/api.js      ← API calls
│   ├── package.json
│   └── .env                     ← Backend URL
│
├── README.md                    ← Full documentation
└── API_DOCUMENTATION.md         ← API reference
```

---

## Common Commands

```bash
# Start backend
cd backend && uvicorn app.main:app --reload

# Start frontend
cd frontend && npm run dev

# Install backend deps
pip install -r requirements.txt

# Install frontend deps
npm install

# Build frontend for production
npm run build

# Run tests (if any)
npm run test

# Format code
npm run lint

# Clear data (re-fetch needed after)
rm backend/data/matches.csv
rm -rf backend/trained_models/*
```

---

## Testing API Directly (No UI)

```bash
# Test if backend is running
curl http://localhost:8000/api/health

# Fetch from TheSportsDB (directly)
curl "https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4328&s=2024-2025"

# Get league standings
curl "http://localhost:8000/api/matches/standings?league_id=4328&season=2024-2025"

# Get teams list
curl "http://localhost:8000/api/matches/teams"

# Predict a match
curl -X POST http://localhost:8000/api/predict/match \
  -H "Content-Type: application/json" \
  -d '{"home_team": "Manchester United", "away_team": "Liverpool"}'
```

---

## League IDs Reference

| League | ID |
|--------|-----|
| English Premier League | 4328 |
| La Liga (Spain) | 4335 |
| Serie A (Italy) | 4332 |
| Bundesliga (Germany) | 4331 |
| Ligue 1 (France) | 4334 |

---

## Environment Variables

### backend/.env
```
SPORTSDB_API_KEY=3                                    # Free public key
SPORTSDB_BASE_URL=https://www.thesportsdb.com/api/v1/json
FRONTEND_URL=http://localhost:5173
DATA_DIR=data
MODEL_DIR=trained_models
DEFAULT_LEAGUE_ID=4328
```

### frontend/.env
```
VITE_API_URL=http://localhost:8000
```

---

## Production Deployment Checklist

- [ ] Test backend with `uvicorn app.main:app`
- [ ] Test frontend with `npm run build && npm run preview`
- [ ] Set FRONTEND_URL to production domain
- [ ] Set VITE_API_URL to production backend URL
- [ ] Consider getting personal TheSportsDB API key for higher limits
- [ ] Deploy backend (Heroku, Railway, Render, AWS)
- [ ] Deploy frontend (Vercel, Netlify, Cloudflare)
- [ ] Set up monitoring/logging
- [ ] Configure CORS for production domain

---

**Last Updated:** March 2026 | **Status:** Production Ready ✅
