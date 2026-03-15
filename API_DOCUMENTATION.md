# TheSportsDB API - Complete Setup Guide

## Quick Answer: YOU DON'T NEED TO SIGN UP

The project **already includes** a free public API key. No registration required.

---

## What You Have Right Now

**API Key:** `3` (the official free public key)

**Location:** `backend/.env` - already configured:
```env
SPORTSDB_API_KEY=3
SPORTSDB_BASE_URL=https://www.thesportsdb.com/api/v1/json
```

**Base URL:** `https://www.thesportsdb.com/api/v1/json/3`

---

## Testing the API (No Setup Needed)

You can test it immediately in your browser or terminal:

### Test 1: Fetch English Premier League 2024-2025 Season
```bash
curl "https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4328&s=2024-2025"
```

### Test 2: Get League Standings
```bash
curl "https://www.thesportsdb.com/api/v1/json/3/lookuptable.php?l=4328&s=2024-2025"
```

### Test 3: Search a Team
```bash
curl "https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=Manchester%20United"
```

### Test 4: Search a Player
```bash
curl "https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=Marcus%20Rashford"
```

---

## What Data Is Available (FREE)

| Data Type | Endpoint | Public Key 3 | Notes |
|-----------|----------|--|---------|
| Match Events | `eventsseason.php` | ✅ YES | Past match results |
| League Table | `lookuptable.php` | ✅ YES | Current/past standings |
| Teams | `searchteams.php`, `lookup_all_teams.php` | ✅ YES | Team info + badges |
| Players | `searchplayers.php`, `searchplayers.php?t=` | ✅ YES | Player info |
| Team Roster | `searchplayers.php?t=` | ✅ YES | Players by team |
| **Event Stats** (xG, shots, etc) | `lookupeventstats.php` | ❌ NO | Patreon only |
| **Lineup Data** | `lookuplineup.php` | ✅ YES | Player positions per match |

**Our project estimates xG from scoring patterns** since detailed stats are paywalled.

---

## Supported Leagues (League IDs)

| League | ID | Region |
|--------|----|----|
| English Premier League | **4328** | England |
| La Liga | 4335 | Spain |
| Serie A | 4332 | Italy |
| Bundesliga | 4331 | Germany |
| Ligue 1 | 4334 | France |
| Eredivisie | 4333 | Netherlands |
| Scottish Premiership | 4337 | Scotland |
| UEFA Champions League | 4479 | Europe |

The project defaults to **EPL (4328)** but you can change it.

---

## Rate Limits

**Free Tier (Key 3):**
- ~30 requests per minute
- No authentication required
- No IP whitelisting

**Why we won't hit the limit:**
- Dashboard data fetch: ~6-8 requests
- Train model: no API calls (local)
- Prediction: 0 API calls (uses trained model)
- Total per session: ~15-20 requests

---

## Official Website

**https://www.thesportsdb.com**

### Register for a Personal Key (Optional - Higher Limits)

If you want higher rate limits for production:

1. Go to **https://www.thesportsdb.com/api.php**
2. Click **"Get a Free API Key"**
3. Enter your email
4. Get your key instantly (no verification needed)
5. Update `backend/.env`:
   ```env
   SPORTSDB_API_KEY=your_new_key_here
   ```

**Benefits of personal key:**
- Higher rate limits (~1000+ requests/day)
- Still completely free
- Same data access

---

## How the Project Uses It

### 1. **Fetch Data** (Dashboard → "Fetch Data" button)
```
GET /api/matches/fetch?league_id=4328&seasons=2023-2024,2024-2025
↓
Calls: eventsseason.php for each season
Returns: ~60-80 matches per season
```

### 2. **Get League Standings** (Teams page)
```
GET /api/matches/standings?league_id=4328&season=2024-2025
↓
Calls: lookuptable.php
Returns: 20 teams with W/D/L/Pts
```

### 3. **Search Players** (Players page)
```
GET /api/players/search?name=Marcus%20Rashford
↓
Calls: searchplayers.php?p=name
Returns: Player photos, nationality, position
```

### 4. **Get Team Roster**
```
GET /api/players/team-roster?team=Manchester%20United
↓
Calls: searchplayers.php?t=team_name
Returns: Full team squad with positions
```

---

## Troubleshooting

### Error: "No events found"

**Cause:** Season data not available or requires authentication

**Fix:**
- Use recent seasons: `2023-2024`, `2024-2025`
- The API has historical data going back years

### Error: "429 Too Many Requests"

**Cause:** Hit rate limit (30 requests/minute)

**Fix:**
- Wait a minute and try again
- Register for personal key (see above)
- Our project won't hit this in normal use

### Empty Team Results

**Cause:** Team name misspelled or exact match required

**Fix:**
- Check team names in the standings first
- Use exact names: "Manchester United" not "Man United"

---

## Advanced: Custom League

To change from EPL to another league, edit these files:

**1. Update backend default:**
```python
# backend/app/config.py
DEFAULT_LEAGUE_ID: int = 4335  # Change to La Liga
```

**2. (Optional) Update frontend default:**
```javascript
// frontend/src/services/api.js
export const getStandings = (leagueId = 4335, season = '2024-2025') =>
  api.get('/api/matches/standings', { params: { league_id: leagueId, season } })
```

**3. Restart backend and clear data:**
```bash
rm backend/data/matches.csv  # Clear old EPL data
rm backend/trained_models/*   # Clear old model
```

---

## API Response Examples

### Match Event
```json
{
  "idEvent": "1046352",
  "dateEvent": "2024-03-09",
  "strHomeTeam": "Manchester United",
  "strAwayTeam": "Liverpool",
  "intHomeScore": 2,
  "intAwayScore": 1,
  "strVenue": "Old Trafford",
  "strHomeTeamBadge": "https://...badge.png",
  "strAwayTeamBadge": "https://...badge.png"
}
```

### League Standing
```json
{
  "name": "Manchester City",
  "teamid": "133602",
  "played": 28,
  "win": 23,
  "draw": 3,
  "loss": 2,
  "goalsfor": 71,
  "goalsagainst": 20,
  "goalsdifference": 51,
  "total": 72,
  "strTeamBadge": "https://...badge.png"
}
```

### Player Search
```json
{
  "idPlayer": "34145937",
  "strPlayer": "Marcus Rashford",
  "strTeam": "Manchester United",
  "strPosition": "Striker",
  "strNationality": "English",
  "dateBorn": "1997-10-31",
  "strThumb": "https://...player.jpg",
  "strDescriptionEN": "English footballer..."
}
```

---

## Summary

| Aspect | Details |
|--------|---------|
| **Cost** | FREE - no payment ever |
| **Signup** | Optional (for higher limits) |
| **Default Key** | Already configured (`3`) |
| **Rate Limit** | 30 req/min (sufficient) |
| **Data** | Match results, standings, players, teams |
| **Accuracy** | Real data from official sports databases |
| **Website** | https://www.thesportsdb.com |

**Your project is ready to use immediately. Just run it and click "Fetch Data" to start pulling match data.**
