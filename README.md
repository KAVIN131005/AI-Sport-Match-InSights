# AI Sports Match Insight Engine

A production-ready sports analytics platform that fetches live football match data, trains ML models for predictions, and displays insights through an interactive React dashboard.

## ✨ Features

- **📊 Live Data**: Fetch match data directly from TheSportsDB free API (no signup required)
- **🤖 ML Predictions**: Train RandomForest model to predict match outcomes
- **📈 Analytics**: Win probability, expected goals (xG), player impact scores
- **🎨 Interactive Dashboard**: React + Tailwind dark-themed UI
- **📱 Responsive**: Works on desktop, tablet, mobile
- **⚡ Real-time**: Live league standings, team comparisons, performance trends

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         React + Vite Dashboard          │
│    (http://localhost:5173)              │
└──────────────┬──────────────────────────┘
               │
        ┌──────▼────────┐
        │  Axios API    │
        │  (HTTP calls) │
        └──────┬────────┘
               │
┌──────────────▼──────────────────────────┐
│      FastAPI Backend                    │
│    (http://localhost:8000)              │
├─────────────────────────────────────────┤
│ Routes:                                 │
│  • /api/matches/* (fetch, recent, etc)  │
│  • /api/predict/* (train, predict)      │
│  • /api/players/* (impact, search)      │
└──────────────┬──────────────────────────┘
               │
        ┌──────▼──────────┐
        │ ML Pipeline     │
        ├─────────────────┤
        │ RandomForest    │
        │ Model           │
        │ (joblib)        │
        └─────────────────┘
               │
        ┌──────▼──────────┐
        │ TheSportsDB     │
        │ Free API        │
        │ (Key: 3)        │
        └─────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 16+ (for npm)
- ~500MB disk space

### 1. Install Dependencies

**Backend:**
```bash
cd backend
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Start Backend

```bash
cd backend
uvicorn app.main:app --reload
```

**Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

Server running at: **http://localhost:8000**
API documentation: **http://localhost:8000/docs**

### 3. Start Frontend

```bash
cd frontend
npm run dev
```

**Output:**
```
VITE v6.4.1 ready in 234 ms
➜ Local: http://localhost:5173/
```

Dashboard running at: **http://localhost:5173**

### 4. Open in Browser

Visit: **http://localhost:5173**

---

## 📖 Usage Guide

### Dashboard Page (Home)

1. **Click "Fetch Data"**
   - Downloads 2 seasons of EPL matches from TheSportsDB
   - Stores in `backend/data/matches.csv`
   - Shows count of fetched matches

2. **View Stats Cards**
   - Total Matches loaded
   - Teams available
   - Model Status (Ready/Not Trained)
   - Average Goals per Match

3. **Recent Matches Table**
   - Last 20 matches displayed
   - Date, teams, score, result badge

4. **Quick Stats**
   - Top team by win rate
   - Highest scoring team
   - Performance trend chart for top team

### Click "Train Model"

- Trains RandomForest classifier on match history
- Uses 80/20 train/test split
- Shows accuracy % and feature importance
- Saves model to `backend/trained_models/`

### Predictions Page

1. **Select Teams**
   - Home team dropdown
   - Away team dropdown

2. **Click "Predict Match"**

3. **View Results**
   - **Win Probability**: Donut chart showing % for each outcome
   - **Expected Goals**: Bar chart comparing xG
   - **Head-to-Head**: Historical comparison (if teams played before)
   - **Team Comparison**: Radar chart across key metrics

### Teams Page

1. **League Standings**
   - Full EPL table with rank, P/W/D/L, GF/GA, Pts
   - Top 4 highlighted in gold/indigo

2. **Team Analysis**
   - Select a team from dropdown
   - View detailed stats
   - Performance trend line chart

3. **Team Comparison**
   - Select second team
   - Radar chart overlay
   - Stat-by-stat comparison

### Players Page

1. **Team Roster**
   - Select a team
   - View player impact scores
   - Impact score: 0-10 scale (derived from team performance)

2. **Player Search**
   - Search by player name
   - See player info: photo, team, position, nationality
   - Results from TheSportsDB

---

## 🔧 Configuration

### Backend Configuration

**File:** `backend/.env`

```env
SPORTSDB_API_KEY=3                              # Free public key (no signup)
SPORTSDB_BASE_URL=https://www.thesportsdb.com/api/v1/json
FRONTEND_URL=http://localhost:5173             # CORS origin
DATA_DIR=data                                  # CSV storage
MODEL_DIR=trained_models                       # ML models storage
DEFAULT_LEAGUE_ID=4328                         # EPL (change for other leagues)
```

### Frontend Configuration

**File:** `frontend/.env`

```env
VITE_API_URL=http://localhost:8000             # Backend URL
```

### Change League

To use a different league:

1. Update `DEFAULT_LEAGUE_ID` in `backend/.env`

2. League IDs:
   - EPL: `4328` (default)
   - La Liga: `4335`
   - Serie A: `4332`
   - Bundesliga: `4331`
   - Ligue 1: `4334`

3. Restart backend

---

## 📂 Project Structure

```
AI Sports Match Insight Engine/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app entry
│   │   ├── config.py               # Settings from .env
│   │   ├── routers/
│   │   │   ├── matches.py          # Match endpoints
│   │   │   ├── predictions.py      # Prediction endpoints
│   │   │   └── players.py          # Player endpoints
│   │   ├── services/
│   │   │   ├── data_fetcher.py     # TheSportsDB API client
│   │   │   ├── data_processing.py  # Pandas feature engineering
│   │   │   ├── model_training.py   # RandomForest training
│   │   │   └── prediction_engine.py# xG, impact, predictions
│   │   └── models/
│   │       └── schemas.py          # Pydantic models
│   ├── data/
│   │   └── matches.csv             # Downloaded match data
│   ├── trained_models/
│   │   ├── match_predictor.joblib  # Trained model
│   │   ├── label_encoder.joblib
│   │   ├── feature_columns.joblib
│   │   └── team_stats.joblib
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx       # Overview page
│   │   │   ├── Predictions.jsx     # Prediction page
│   │   │   ├── Teams.jsx           # League & team analysis
│   │   │   └── Players.jsx         # Player search & impact
│   │   ├── components/             # 13 reusable components
│   │   ├── services/
│   │   │   └── api.js              # Axios API client
│   │   ├── hooks/
│   │   │   └── useApi.js           # Custom data fetch hook
│   │   ├── App.jsx                 # Router setup
│   │   └── index.css               # Tailwind + custom styles
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env
│
├── .gitignore
└── API_DOCUMENTATION.md
```

---

## 🔗 API Endpoints

### Matches
- `GET /api/matches/fetch` - Fetch from TheSportsDB
- `GET /api/matches/recent` - Recent matches
- `GET /api/matches/teams` - Team list
- `GET /api/matches/team-stats` - Team stats
- `GET /api/matches/head-to-head` - H2H comparison
- `GET /api/matches/standings` - League table
- `GET /api/matches/performance-trend` - Team trends

### Predictions
- `POST /api/predict/train` - Train ML model
- `POST /api/predict/match` - Predict outcome
- `POST /api/predict/expected-goals` - Estimate xG
- `GET /api/predict/model-status` - Check model status

### Players
- `GET /api/players/impact` - Player impact scores
- `GET /api/players/search` - Search players
- `GET /api/players/team-roster` - Team roster

### Health
- `GET /api/health` - Health check

---

## 🧠 How It Works

### 1. Data Fetching
- Connects to TheSportsDB free API (key `3`)
- Fetches 2 seasons of historical matches
- Extracts: teams, scores, dates, results, badges

### 2. Feature Engineering
- Computes per-team statistics:
  - Win rate, goal averages, goal difference
  - Recent form (rolling averages)
  - Home/away splits

### 3. Model Training
- RandomForestClassifier (200 trees)
- Input: 10 features (team strength metrics)
- Output: 3 classes (Home Win, Draw, Away Win)
- Accuracy: typically 55-65%

### 4. Predictions
- Uses trained model to predict match outcomes
- Provides probability for each result
- Estimates xG from historical scoring patterns

### 5. Player Impact
- Synthetic but realistic player scores
- Based on team performance metrics
- Positions: Forward, Midfielder, Defender, Goalkeeper

---

## 🎨 Tech Stack

### Backend
- **FastAPI** - Modern async web framework
- **Pandas** - Data processing
- **scikit-learn** - Machine learning
- **httpx** - Async HTTP client
- **Pydantic** - Data validation

### Frontend
- **React 18** - Component library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Recharts** - Charts & visualizations
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Icons** - Icon library

### Data Source
- **TheSportsDB** - Free sports API (key: 3)
- Rate limit: 30 req/min (sufficient)
- No signup required

---

## 🐛 Troubleshooting

### "Backend not connected" on Dashboard

1. **Check backend is running:**
   ```bash
   curl http://localhost:8000/api/health
   ```

2. **Verify CORS:**
   - Backend should log CORS access
   - Check `frontend/.env` has correct `VITE_API_URL`

3. **Restart both servers**

### "No events found" when fetching data

1. **API might be down** - Try direct curl:
   ```bash
   curl "https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4328&s=2024-2025"
   ```

2. **Season has no data** - Try `2023-2024` instead

3. **Rate limited** - Wait a minute and try again

### Model not training

1. **Need data first:**
   ```bash
   # On Dashboard, click "Fetch Data" first
   # Check if backend/data/matches.csv exists
   ls backend/data/
   ```

2. **Not enough data:**
   - Need at least 20 matches to train
   - Fetch more seasons if available

3. **Check logs:**
   ```bash
   # Look for errors in backend terminal
   ```

### Frontend pages show no data

1. **Check API responses:**
   - Open browser DevTools (F12)
   - Check Network tab for failed requests
   - Look for 404 or 500 errors

2. **Clear cache:**
   ```bash
   cd frontend
   rm -rf node_modules dist
   npm install
   npm run dev
   ```

---

## 📊 Example Workflow

1. **First Time Setup**
   - Start backend: `uvicorn app.main:app --reload`
   - Start frontend: `npm run dev`
   - Open http://localhost:5173

2. **Fetch Data (1-2 minutes)**
   - Dashboard → Click "Fetch Data"
   - Wait for completion
   - See stats populate

3. **Train Model (30 seconds)**
   - Dashboard → Click "Train Model"
   - See accuracy percentage
   - Model saved to disk

4. **Make Predictions**
   - Go to Predictions page
   - Select 2 teams
   - Click "Predict Match"
   - See probabilities, xG, comparisons

5. **Explore Teams**
   - Go to Teams page
   - View league standings
   - Select team for detailed analysis

6. **Player Search**
   - Go to Players page
   - Select team to see impact scores
   - Search for specific players

---

## 🔐 Security Notes

- API key (`3`) is public and rate-limited
- No sensitive data stored locally
- Models stored in `.gitignore` (not committed)
- `.env` files excluded from git
- All external API calls use HTTPS

---

## 📝 API Documentation

For detailed API information, see: **`API_DOCUMENTATION.md`**

Includes:
- TheSportsDB endpoint reference
- Rate limits
- Response examples
- League IDs
- How to get personal API key

---

## 🎯 Next Steps

1. **Get More Data**
   - Fetch more seasons
   - Add more leagues
   - Combine multiple years

2. **Improve Model**
   - Add more features (player injuries, transfers)
   - Use ensemble methods
   - Implement hyperparameter tuning

3. **Enhance Dashboard**
   - Add bet odds comparison
   - Live score updates
   - Player statistics
   - Injury reports

4. **Go Live**
   - Deploy backend to: Heroku, Railway, Render, AWS
   - Deploy frontend to: Vercel, Netlify
   - Add authentication
   - Implement caching

---

## 📄 License

This project is open source and free to use.

---

## ❓ FAQ

**Q: Do I need an API key?**
A: No. The project uses the free public key `3`. Optional personal key available at thesportsdb.com for higher limits.

**Q: Why are predictions only 55-65% accurate?**
A: The model uses basic aggregate stats. Real sports depend on many unmeasured factors (injuries, lineup, weather, etc). This is realistic for free available data.

**Q: Can I use other leagues?**
A: Yes. Change `DEFAULT_LEAGUE_ID` in `backend/.env`. See `API_DOCUMENTATION.md` for league IDs.

**Q: How often should I retrain the model?**
A: Weekly or when you fetch new data. Model improves with more matches.

**Q: Can I deploy this?**
A: Yes. Backend to Heroku/Railway/AWS, Frontend to Vercel/Netlify. See deployment docs for each platform.

---

## 💬 Support

For issues:
1. Check `API_DOCUMENTATION.md`
2. Review logs in terminal
3. Check browser DevTools (F12)
4. Verify backend is running on port 8000

---

**Built with ❤️ | Ready to use | No setup required**
