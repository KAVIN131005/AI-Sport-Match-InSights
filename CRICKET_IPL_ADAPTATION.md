# AI Cricket Match Insight Engine - IPL 2026

Transform the sports analytics platform from **Football/EPL to Cricket/IPL**

## 🏏 Project Overview

A sports analytics system for **Indian Premier League (IPL) 2026** that:
- Fetches live IPL match data
- Trains ML model to predict match winners
- Predicts runs scored, wickets lost, player performance
- Provides interactive cricket analytics dashboard

---

## 📊 What Will Change

### 1️⃣ **Data Source: Cricket API**

Instead of: TheSportsDB (Football)
Use: **Cricket-Data API** or **CricketAPI**

```
Sample Cricket Endpoints:
GET /matches?format=t20&year=2026&league=IPL
GET /match/{matchId}/scorecard
GET /team/{teamId}/players
GET /player/{playerId}/stats
```

### 2️⃣ **Teams: IPL Teams**

Instead of: 20 EPL teams
Use: **10 IPL Teams**

```
2026 IPL Teams:
├─ Mumbai Indians (MI)
├─ Chennai Super Kings (CSK)
├─ Royal Challengers Bangalore (RCB)
├─ Kolkata Knight Riders (KKR)
├─ Sunrisers Hyderabad (SRH)
├─ Delhi Capitals (DC)
├─ Rajasthan Royals (RR)
├─ Punjab Kings (PBKS)
├─ Lucknow Super Giants (LSG)
└─ Gujarat Titans (GT)
```

### 3️⃣ **Match Data: Cricket Stats**

Instead of: Scores (2-1), Results (H/D/A)
Use: **Cricket Metrics**

```json
{
  "match_id": "IPL2026-01",
  "date": "2026-04-15",
  "teams": {
    "batting_first": {
      "team": "Mumbai Indians",
      "runs": 165,
      "wickets": 7,
      "overs": 20.0,
      "strike_rate": 8.25
    },
    "batting_second": {
      "team": "Chennai Super Kings",
      "runs": 158,
      "wickets": 8,
      "overs": 19.5,
      "strike_rate": 7.92
    }
  },
  "result": "Mumbai Indians won by 7 runs",
  "venue": "Wankhede Stadium, Mumbai",
  "toss_winner": "Chennai Super Kings",
  "toss_decision": "Batting second"
}
```

### 4️⃣ **ML Model Features: Cricket Stats**

Instead of: Win rate, Goals scored/conceded, Goal difference
Use: **Cricket Metrics**

```python
Features for ML Model:
├─ Team Average Runs Scored
├─ Team Average Runs Conceded (bowling)
├─ Wickets Lost Average
├─ Wickets Taken Average
├─ Strike Rate (batting aggression)
├─ Economy Rate (bowling effectiveness)
├─ Recent Form (last 5 matches)
├─ Home Advantage (playing at home stadium)
├─ Head-to-Head Record (vs opponent)
├─ Player Strength Index (injured key players?)
└─ Toss Advantage (impact on winning)

Target: Match Winner (MI wins / CSK wins / Tie)
```

### 5️⃣ **Predictions: Cricket Analytics**

Instead of: Win probability, xG, Player impact
Use: **Cricket Predictions**

```
Prediction Outputs:
├─ Match Winner Probability
│  ├─ Mumbai Indians: 62%
│  ├─ Chennai Super Kings: 35%
│  └─ Tie/Tie Break: 3%
│
├─ Expected Runs (Both Teams)
│  ├─ Batting First Expected: 168 runs
│  └─ Batting Second Target: 167 runs
│
├─ Expected Wickets Lost
│  ├─ Team 1: 5.2 wickets average
│  └─ Team 2: 6.1 wickets average
│
├─ Key Player Impact Scores
│  ├─ Batsman A: 8.7/10 (likely to score big)
│  ├─ Bowler B: 7.3/10 (likely to take wickets)
│  └─ Captain C: 8.2/10 (influence on match)
│
└─ Venue Analysis
   ├─ Wankhede Avg Score: 168
   ├─ Pitch Behavior: Batting friendly
   └─ Historical Record: Mumbai wins 60%
```

---

## 🔄 File Changes Required

### Backend Changes

#### 1. `backend/app/services/data_fetcher.py`

**Current (Football):**
```python
async def fetch_past_events(league_id: int, season: str):
    url = f"{settings.api_base}/eventsseason.php"
    resp = await client.get(url, params={"id": league_id, "s": season})
```

**New (Cricket):**
```python
async def fetch_cricket_matches(year: int = 2026, league: str = "IPL"):
    url = f"{settings.cricket_api_base}/matches"
    resp = await client.get(url, params={"year": year, "league": league, "format": "t20"})
    # Returns: match_id, date, teams, runs, wickets, venue, etc.
```

#### 2. `backend/app/services/data_processing.py`

**Current (Football):**
```python
def process_matches(raw_events: list[dict]):
    records.append({
        "home_team": event.get("strHomeTeam"),
        "away_team": event.get("strAwayTeam"),
        "home_score": int(home_score),
        "away_score": int(away_score),
        "result": result,  # "H", "D", "A"
    })
```

**New (Cricket):**
```python
def process_cricket_matches(raw_matches: list[dict]):
    records.append({
        "batting_first_team": match.get("team1"),
        "batting_second_team": match.get("team2"),
        "team1_runs": int(match.get("team1_runs")),
        "team1_wickets": int(match.get("team1_wickets")),
        "team2_runs": int(match.get("team2_runs")),
        "team2_wickets": int(match.get("team2_wickets")),
        "result": "team1_win" if team1_runs > team2_runs else "team2_win",
        "venue": match.get("venue"),
        "toss_winner": match.get("toss_winner"),
    })
```

#### 3. `backend/app/services/model_training.py`

**Current (Football):**
```python
Features = [
    "home_win_rate", "away_win_rate",
    "home_avg_goals_scored", "home_avg_goals_conceded",
    "away_avg_goals_scored", "away_avg_goals_conceded",
    "home_goal_diff", "away_goal_diff"
]
Target = "result"  # "H", "D", "A"
```

**New (Cricket):**
```python
Features = [
    "team1_avg_runs", "team1_avg_runs_conceded",  # Bowling
    "team1_wickets_lost", "team1_wickets_taken",
    "team1_strike_rate", "team1_economy_rate",
    "team1_recent_form", "team1_home_advantage",
    "team2_avg_runs", "team2_avg_runs_conceded",
    "team2_wickets_lost", "team2_wickets_taken",
    "team2_strike_rate", "team2_economy_rate",
    "team2_recent_form", "team2_home_advantage",
    "head_to_head_advantage"
]
Target = "result"  # "team1_win", "team2_win"
```

#### 4. `backend/app/services/prediction_engine.py`

**Current (Football):**
```python
def predict_match(home_team, away_team):
    # Returns: home_win_prob, draw_prob, away_win_prob
    # Returns: estimated xG for both teams
```

**New (Cricket):**
```python
def predict_cricket_match(batting_first_team, batting_second_team, venue):
    # Returns: team1_win_prob, team2_win_prob, tie_prob
    # Returns: expected_runs for each team
    # Returns: expected_wickets_lost for each team
    # Returns: key_player_impact_scores
    # Returns: venue_analysis (avg scores, pitch type)
```

---

## 📁 Backend File Structure (Modified)

```
backend/
├── app/
│   ├── config.py
│   │   CRICKET_API_KEY=your_key
│   │   CRICKET_API_BASE=https://api.cricketapi.com
│   │   DEFAULT_LEAGUE=IPL
│   │   DEFAULT_YEAR=2026
│   │
│   ├── routers/
│   │   ├── matches.py (modified for cricket)
│   │   │   GET /api/cricket/matches/fetch         ← Fetch IPL matches
│   │   │   GET /api/cricket/matches/recent        ← Recent IPL matches
│   │   │   GET /api/cricket/teams                 ← 10 IPL teams
│   │   │   GET /api/cricket/standings             ← IPL points table
│   │   │   GET /api/cricket/venues                ← IPL venues
│   │   │
│   │   ├── predictions.py (cricket predictions)
│   │   │   POST /api/cricket/predict/match        ← Predict winner
│   │   │   GET /api/cricket/predict/runs          ← Expected runs
│   │   │   GET /api/cricket/predict/model-status  ← Model status
│   │   │
│   │   └── players.py (cricket players)
│   │       GET /api/cricket/players/impact        ← Player impact
│   │       GET /api/cricket/players/stats         ← Player stats
│   │       GET /api/cricket/teams/squad           ← Team squad
│   │
│   ├── services/
│   │   ├── data_fetcher.py         (Cricket API calls)
│   │   ├── data_processing.py      (Cricket data parsing)
│   │   ├── model_training.py       (Cricket ML model)
│   │   └── prediction_engine.py    (Cricket predictions)
│   │
│   └── models/
│       └── schemas.py             (Cricket response models)
│
├── data/
│   └── ipl_matches_2026.csv       (IPL match data)
│
├── trained_models/
│   ├── cricket_predictor.joblib   (IPL winning model)
│   ├── runs_predictor.joblib      (Expected runs model)
│   └── team_stats.joblib          (IPL team statistics)
│
└── .env
    CRICKET_API_KEY=your_api_key
    CRICKET_API_BASE=https://...
    DEFAULT_LEAGUE=IPL
    DEFAULT_YEAR=2026
```

---

## 🎨 Frontend Changes

### Dashboard Page (Modified for Cricket)

**Instead of:**
```
[Fetch Data] [Train Model]
│ Total Matches │ Teams │ Model Status │ Avg Goals/Match │
│ Recent Matches Table │ Quick Stats │
│ Performance Trends │
```

**New Cricket Dashboard:**
```
[Fetch IPL Data] [Train Model]
│ Total Matches │ Teams │ Model Status │ Avg Runs/Match │
│ Recent Matches Table (Runs, Wickets, Venue) │
│ League Table (Points, NRR) │
│ Top Scorers │ Top Bowlers │
│ Performance Trends (Runs Over Time) │
```

### Components (Modified)

```jsx
// Instead of: StatsCard for Goals
<StatsCard label="Avg Goals/Match" value="2.8" />

// New: Cricket Stats Cards
<StatsCard label="Avg Runs/Match" value="168" />
<StatsCard label="Avg Wickets Lost" value="6.2" />
<StatsCard label="Strike Rate" value="8.1" />
```

```jsx
// Instead of: MatchesTable with scores
| Date | Home Team | Score | Away Team | Result |
| 2024-03-09 | Man United | 2-1 | Liverpool | WIN |

// New: Cricket Matches Table
| Date | Team 1 | Runs | Wkts | Team 2 | Runs | Wkts | Result | Venue |
| 2026-04-15 | MI | 165 | 7 | CSK | 158 | 8 | MI Won by 7 | Wankhede |
```

```jsx
// Instead of: WinProbability Donut
// Manchester United: 62%, Draw: 18%, Liverpool: 20%

// New: Cricket Predictions
// Mumbai Indians: 62%, Chennai Super Kings: 38%
// (No draw/tie in T20 group stage)
```

```jsx
// Instead of: Expected Goals Bar Chart
// Man United xG: 1.8, Liverpool xG: 1.3

// New: Expected Runs Bar Chart
// Mumbai Indians Expected: 168 runs, CSK Expected: 155 runs
```

---

## 🏆 Cricket-Specific Pages

### Dashboard
```
┌──────────────────────────────────────────┐
│ IPL 2026 Analytics Dashboard             │
├──────────────────────────────────────────┤
│ Total Matches: 60 (Group Stage)          │
│ Teams: 10 (IPL 2026)                     │
│ Model Status: Ready                      │
│ Avg Runs/Match: 168.5                    │
├──────────────────────────────────────────┤
│ League Table (Points, NRR, Wins)         │
│ Recent Matches (Runs, Wickets, Venue)    │
│ Top Scorers (Runs, Avg, SR)              │
│ Top Bowlers (Wickets, Economy, Ave)      │
└──────────────────────────────────────────┘
```

### Predictions
```
┌──────────────────────────────────────────┐
│ Match Predictions                        │
├──────────────────────────────────────────┤
│ Select Team 1: [Mumbai Indians ▼]        │
│ Select Team 2: [Chennai Super Kings ▼]   │
│ Venue: [Wankhede Stadium ▼]              │
│                                          │
│ [Predict Match]                          │
├──────────────────────────────────────────┤
│ Winner Prediction                        │
│ Mumbai Indians: 62%                      │
│ CSK: 38%                                 │
│                                          │
│ Expected Runs                            │
│ MI Expected: 168 runs                    │
│ CSK Target: 167 runs                     │
│                                          │
│ Key Players                              │
│ MI Batsman: 8.7/10 (likely big score)   │
│ CSK Bowler: 7.3/10 (likely wickets)    │
└──────────────────────────────────────────┘
```

### Teams
```
League Table with:
├─ Team Name
├─ Matches Played
├─ Wins | Losses | No Result
├─ Points
├─ Net Run Rate
└─ Recent Form

Click team for:
├─ Squad details
├─ Batting averages
├─ Bowling stats
├─ Home/Away records
└─ Head-to-head vs opponent
```

### Players
```
Player Search/Stats:
├─ Select Team → See Squad
├─ Search Player → See Stats
│  ├─ Matches played
│  ├─ Runs scored
│  ├─ Strike rate
│  ├─ Wickets taken
│  ├─ Economy rate
│  └─ Recent performances
└─ Impact Score (1-10)
```

---

## 🔄 Step-by-Step Adaptation Guide

### Step 1: Change API Source

```python
# backend/.env
# OLD:
SPORTSDB_API_KEY=3

# NEW:
CRICKET_API_KEY=your_cricket_api_key_here
CRICKET_API_BASE=https://api.cricketapi.com/v1
# Or use: https://api.cricapi.com/v2 (CricAPI)
```

### Step 2: Update Data Fetcher

Replace football match fetching with cricket match fetching:

```python
# OLD: fetch EPL matches
async def fetch_past_events(league_id=4328, season="2024-2025")

# NEW: fetch IPL matches
async def fetch_ipl_matches(year=2026, league="IPL")
```

### Step 3: Update Data Processing

Change statistics calculation from goals to runs/wickets:

```python
# OLD: goals_for, goals_against
# NEW: runs_scored, runs_conceded, wickets_lost, wickets_taken
# NEW: strike_rate, economy_rate, home_advantage
```

### Step 4: Update ML Model

Change features and training:

```python
# OLD: Goal-based features
# NEW: Runs, Wickets, Strike Rate, Economy, Recent Form
# OLD: 3 classes (H/D/A)
# NEW: 2 classes (Team1 Win, Team2 Win)
```

### Step 5: Update Frontend Components

```jsx
// Create new cricket-specific components:
├─ LeagueTable (Points, NRR instead of Goals)
├─ PlayerImpact (Runs and Wickets instead of Goals/Assists)
├─ WinProbability (2 teams instead of 3 with Draw)
├─ ExpectedRuns (Instead of xG)
├─ VenueAnalysis (New - venue-specific stats)
└─ TopScorersList (New - cricket specific)
```

---

## 📅 IPL 2026 Timeline

```
IPL 2026 Schedule (Expected):
├─ April 15-May 15: Group Stage (60 matches)
│  └─ 10 teams, 9 matches each, Double Round Robin
├─ May 20-21: Qualifiers
├─ May 23: Eliminator
├─ May 26: Final
└─ Total Matches for Training: 60 (group) + 5 (playoffs) = 65 matches
```

---

## 🔑 Cricket API Options

### Option 1: CricAPI (Recommended)

```
https://api.cricapi.com/v2
Endpoints:
  GET /matches?leagues=ipl&year=2026
  GET /match_info?id={matchId}
  GET /players_info?ids={playerId}

Free Tier: Limited (100 requests/day)
Paid: Cheap ($10-50/month)
```

### Option 2: Cricket-Data API

```
https://api.cricket-data.com
Endpoints: Similar structure
Free Tier: Limited
Paid: Moderate pricing
```

---

## 🎯 Modified Config File

```python
# backend/app/config.py

class Settings(BaseSettings):
    # Cricket API
    CRICKET_API_KEY: str = "your_api_key"
    CRICKET_API_BASE: str = "https://api.cricapi.com/v2"

    # IPL 2026 Specific
    DEFAULT_LEAGUE: str = "IPL"
    DEFAULT_YEAR: int = 2026
    DEFAULT_FORMAT: str = "T20"

    # Teams (All 10 IPL teams)
    IPL_TEAMS: list = [
        "Mumbai Indians",
        "Chennai Super Kings",
        "Royal Challengers Bangalore",
        "Kolkata Knight Riders",
        "Sunrisers Hyderabad",
        "Delhi Capitals",
        "Rajasthan Royals",
        "Punjab Kings",
        "Lucknow Super Giants",
        "Gujarat Titans"
    ]

    # Venues
    IPL_VENUES: list = [
        "Wankhede Stadium",
        "MA Chidambaram Stadium",
        "M Chinnaswamy Stadium",
        "Eden Gardens",
        "Arun Jaitley Stadium",
        "Narendra Modi Stadium",
        "Rajiv Gandhi International..."
    ]
```

---

## 📊 Sample IPL 2026 Data Structure

```csv
match_id,date,team1,team2,venue,toss_winner,toss_decision,team1_runs,team1_wickets,team2_runs,team2_wickets,overs_played,result,winner,result_margin
IPL2026-001,2026-04-15,Mumbai Indians,Chennai Super Kings,Wankhede Stadium,Chennai Super Kings,Bowling,165,7,158,8,19.5,Mumbai Indians Won,Mumbai Indians,7 runs
IPL2026-002,2026-04-15,Kolkata Knight Riders,Royal Challengers,Eden Gardens,KKR,Boring,172,5,165,9,20.0,KKR Won,KKR,7 wickets
...
```

---

## ✅ Implementation Checklist for Cricket Version

- [ ] Create `CRICKET_ADAPTATION.md` in project
- [ ] Register for Cricket API account (CricAPI or Cricket-Data)
- [ ] Update `backend/.env` with Cricket API key
- [ ] Modify `data_fetcher.py` for cricket endpoints
- [ ] Modify `data_processing.py` for cricket metrics
- [ ] Modify `model_training.py` for cricket features
- [ ] Update `prediction_engine.py` for cricket predictions
- [ ] Update all Pydantic schemas in `schemas.py`
- [ ] Modify router endpoints (/api/cricket/... instead of /api/matches/...)
- [ ] Update frontend components for cricket
- [ ] Create cricket-specific pages (League Table, Top Scorers, etc.)
- [ ] Test data fetch with IPL matches
- [ ] Test model training with cricket stats
- [ ] Test predictions on sample IPL teams
- [ ] Update all documentation

---

## 🚀 Ready to Implement?

Would you like me to:

1. **Create the full Cricket/IPL version** of all backend files?
2. **Create cricket-specific frontend components**?
3. **Set up sample data** for IPL 2026 (synthetic cricket matches)?
4. **Create migration guide** from Football to Cricket?
5. **All of the above**?

Let me know which Cricket API you prefer, and I'll adapt the entire project!
