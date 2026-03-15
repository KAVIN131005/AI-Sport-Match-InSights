# START HERE - Complete Startup Guide

## ✅ Project Status: COMPLETE & READY TO RUN

All files created, tested, and verified:
- Backend: 15 API endpoints ✓
- Frontend: 4 pages, 13 components ✓
- Database: TheSportsDB API configured ✓
- ML Model: RandomForest pipeline ready ✓
- Configuration: .env files set up ✓

---

## 🚀 QUICK START (2 Minutes)

### Step 1: Open Terminal 1 (Backend)

```bash
cd backend
uvicorn app.main:app --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

### Step 2: Open Terminal 2 (Frontend)

```bash
cd frontend
npm run dev
```

**Expected output:**
```
VITE v6.4.1 ready in 234 ms
➜ Local: http://localhost:5173/
```

### Step 3: Open Browser

Visit: **http://localhost:5173**

---

## 📋 What You'll See

### Dashboard (First Page - Default)
```
┌─────────────────────────────────────────┐
│ Dashboard                               │
├─────────────────────────────────────────┤
│ [Fetch Data] [Train Model]              │
├─────────────────────────────────────────┤
│ │ Total Matches  │ Teams   │ Model │   │
│ │   (loading)    │ (none)  │ Not   │   │
│ │                │         │Trained│   │
├─────────────────────────────────────────┤
│ Recent Matches        │ Quick Stats     │
│ (empty - fetch data)  │ (empty)         │
└─────────────────────────────────────────┘
```

---

## 🎯 First-Time Usage Flow

### 1️⃣ Fetch Data (1-2 minutes)

**Click:** "Fetch Data" button on Dashboard

**What happens:**
- Connects to TheSportsDB API
- Downloads 2 seasons of EPL matches (~60-80 matches)
- Saves to `backend/data/matches.csv`
- Updates dashboard with stats

**Expected result:**
- Total Matches: 60-80
- Teams: 20
- Dashboard shows recent matches

### 2️⃣ Train Model (30 seconds)

**Click:** "Train Model" button on Dashboard

**What happens:**
- Reads CSV data
- Builds features from match statistics
- Trains RandomForestClassifier
- Saves model to `backend/trained_models/`
- Shows accuracy percentage

**Expected result:**
- Model Status: Ready
- Accuracy: 55-65%

### 3️⃣ Make Predictions

**Go to:** Predictions page (top navigation)

**Select:** Two teams from dropdowns

**Click:** "Predict Match"

**You'll see:**
- Win probability donut chart
- Expected goals bar chart
- Head-to-head comparison
- Radar chart comparing teams

### 4️⃣ Explore

**Teams Page:**
- View full league standings
- Select team for detailed analysis
- Compare two teams

**Players Page:**
- Select team to see player impact scores
- Search for any player

---

## 📊 Project File Locations

```
AI Sports Match Insight Engine/
│
├── backend/                          # Python FastAPI backend
│   ├── app/main.py                  # Run: uvicorn app.main:app --reload
│   ├── app/config.py                # Settings (API key, URLs)
│   ├── data/                        # CSV data (created on first fetch)
│   ├── trained_models/              # ML models (created on first train)
│   ├── .env                         # API key configured here
│   └── requirements.txt             # Python dependencies
│
├── frontend/                         # React + Vite frontend
│   ├── src/                         # Source code
│   ├── .env                         # Backend URL
│   ├── package.json                 # npm dependencies
│   └── npm run dev                  # Start here
│
├── README.md                        # Full documentation
├── QUICK_REFERENCE.md               # Quick command list
├── API_DOCUMENTATION.md             # API details
├── SPORTSDB_API_SETUP.md           # API setup guide
└── .env                            # Git ignored (safe)
```

---

## 🔧 Ports & URLs

| Service | URL | Command |
|---------|-----|---------|
| **Backend** | http://localhost:8000 | `uvicorn app.main:app --reload` |
| **API Docs** | http://localhost:8000/docs | Auto-generated |
| **Frontend** | http://localhost:5173 | `npm run dev` |
| **TheSportsDB** | https://www.thesportsdb.com | (external) |

---

## 🛠️ Prerequisites Check

Before starting, verify you have:

```bash
# Check Python 3.11+
python3 --version

# Check Node 16+
node --version

# Check npm
npm --version

# Verify pip
pip --version
```

If any are missing, install them:
- Python: https://www.python.org/downloads/
- Node: https://nodejs.org/

---

## ⚡ Common Issues & Fixes

### Backend won't start

**Error:** `ModuleNotFoundError: No module named 'fastapi'`

**Fix:**
```bash
cd backend
pip install -r requirements.txt
```

### Frontend won't start

**Error:** `command not found: npm`

**Fix:**
- Install Node.js from https://nodejs.org/
- Then run: `npm install` in frontend/

### Port already in use

**Error:** `Address already in use: ('127.0.0.1', 8000)`

**Fix (Windows):**
```bash
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Fix (Mac/Linux):**
```bash
lsof -i :8000
kill -9 <PID>
```

### "Backend not connected" on Dashboard

**Fix:**
1. Check backend is running on terminal 1
2. Verify http://localhost:8000/api/health returns OK
3. Check `frontend/.env` has `VITE_API_URL=http://localhost:8000`

### "No events found" when fetching data

**Fix:**
- API might be temporarily down
- Try again in 1 minute
- Check network connection

---

## 📚 Files to Read (In Order)

1. **README.md** - Full project overview
2. **QUICK_REFERENCE.md** - Commands and API endpoints
3. **API_DOCUMENTATION.md** - Detailed API setup
4. **SPORTSDB_API_SETUP.md** - TheSportsDB API info
5. **This file** - Startup instructions

---

## 🎓 Project Structure Explained

### Backend (Python + FastAPI)

```
/data/
  └─ matches.csv          ← Downloaded match data (created on fetch)

/trained_models/
  ├─ match_predictor.joblib     ← ML model (created on train)
  ├─ label_encoder.joblib       ← Class labels
  ├─ feature_columns.joblib     ← Feature names
  └─ team_stats.joblib          ← Cached team statistics

/app/
  ├─ main.py              ← FastAPI app setup, CORS, routes
  ├─ config.py            ← Settings from .env
  │
  ├─ routers/
  │   ├─ matches.py       ← GET /api/matches/* endpoints
  │   ├─ predictions.py   ← POST/GET /api/predict/* endpoints
  │   └─ players.py       ← GET /api/players/* endpoints
  │
  ├─ services/
  │   ├─ data_fetcher.py  ← Async TheSportsDB API client
  │   ├─ data_processing.py ← Pandas DataFrame processing
  │   ├─ model_training.py  ← RandomForest training pipeline
  │   └─ prediction_engine.py ← Predictions, xG, player impact
  │
  └─ models/
      └─ schemas.py       ← Pydantic validation models
```

### Frontend (React + Vite)

```
/src/
  ├─ App.jsx              ← Main router
  │
  ├─ pages/               ← Full page components
  │   ├─ Dashboard.jsx    ← Home page (stats, matches, trends)
  │   ├─ Predictions.jsx  ← Prediction page (pick teams, predict)
  │   ├─ Teams.jsx        ← Teams page (standings, analysis)
  │   └─ Players.jsx      ← Players page (search, impact)
  │
  ├─ components/          ← Reusable UI components (13 total)
  │   ├─ Layout.jsx, Navbar.jsx, Sidebar.jsx ← App shell
  │   ├─ StatsCard.jsx, LoadingSpinner.jsx    ← Utils
  │   ├─ MatchesTable.jsx ← Matches list
  │   ├─ WinProbability.jsx, ExpectedGoals.jsx ← Charts
  │   ├─ PlayerImpact.jsx ← Player scores
  │   ├─ PerformanceTrends.jsx ← Team trends
  │   ├─ TeamComparison.jsx, HeadToHead.jsx ← Comparisons
  │   └─ LeagueTable.jsx  ← Standings
  │
  ├─ services/
  │   └─ api.js           ← Axios API calls
  │
  ├─ hooks/
  │   └─ useApi.js        ← Custom fetch hook
  │
  └─ index.css            ← Tailwind CSS styles
```

---

## 🔑 API Key Info

**Already Configured:**
- Key: `3` (free public key)
- No signup needed
- No cost
- Rate limit: 30 req/min (sufficient)
- Location: `backend/.env`

**Status:** ✅ READY TO USE

See `SPORTSDB_API_SETUP.md` for details.

---

## 📈 Data Flow

```
1. USER: Click "Fetch Data"
         ↓
2. BACKEND: Calls TheSportsDB API
           Returns: 60-80 match results
         ↓
3. SAVED: backend/data/matches.csv
         ↓
4. USER: Click "Train Model"
         ↓
5. BACKEND: Reads CSV
            Builds features
            Trains RandomForest
         ↓
6. SAVED: backend/trained_models/match_predictor.joblib
         ↓
7. USER: Select teams & predict
         ↓
8. BACKEND: Loads model
            Predicts probabilities
            Returns: win%, xG, H2H
         ↓
9. FRONTEND: Shows charts & results
```

---

## 💡 Tips for First Run

1. **Fetch data first** - Nothing shows without it
2. **Wait for fetch to complete** - Takes 1-2 minutes
3. **Train model before predicting** - Model needs training data
4. **Check browser console** - F12 → Console for errors
5. **Keep both terminals open** - Don't close either during use

---

## 📱 Responsive Design

Project is fully responsive:
- **Desktop:** Full layouts, all charts
- **Tablet:** Adjusted grids, smaller charts
- **Mobile:** Vertical layout, scrollable tables

Works great on all screen sizes!

---

## 🎨 Dark Theme Colors

- **Dark backgrounds:** #0f172a, #111827, #1f2937
- **Primary accent:** #6366f1 (indigo)
- **Success:** #10b981 (emerald)
- **Warning:** #f59e0b (amber)
- **Danger:** #ef4444 (red)

All charts and components use professional dark theme.

---

## 📞 Getting Help

1. **Check files:**
   - README.md - Full overview
   - API_DOCUMENTATION.md - API details
   - QUICK_REFERENCE.md - Commands

2. **Check backend terminal:**
   - Error messages help debug issues

3. **Check browser console:**
   - F12 → Console → Look for red errors

4. **Verify configuration:**
   - backend/.env should have SPORTSDB_API_KEY=3
   - frontend/.env should have VITE_API_URL=http://localhost:8000

---

## ✅ Success Checklist

- [ ] Both backends and frontend running
- [ ] Can access http://localhost:5173
- [ ] Dashboard loads without errors
- [ ] Click "Fetch Data" successfully completes
- [ ] Click "Train Model" shows accuracy
- [ ] Can select teams and predict
- [ ] Graphs display correctly
- [ ] No errors in browser console

---

## 🚀 Next Steps After Running

1. **Predict some matches** - Try different team combinations
2. **Explore all pages** - Dashboard, Predictions, Teams, Players
3. **Check the data** - View backend/data/matches.csv
4. **Review model** - Check trained_models directory
5. **Read documentation** - Understand the architecture

---

## 🎉 You're All Set!

Everything is configured and ready.

**Just run these two commands in separate terminals:**

```bash
# Terminal 1 - Backend
cd backend && uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend && npm run dev
```

**Then open: http://localhost:5173**

---

## 📊 Project Summary

| Aspect | Details |
|--------|---------|
| **Total Files** | 47 source files |
| **Backend Endpoints** | 15 API routes |
| **Frontend Pages** | 4 full pages |
| **Components** | 13 reusable |
| **Tech Stack** | Python+React+Tailwind |
| **Data Source** | TheSportsDB (free) |
| **ML Model** | RandomForest |
| **Status** | ✅ PRODUCTION READY |

---

**Happy analyzing! 🎯**
