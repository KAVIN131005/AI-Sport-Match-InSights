# TheSportsDB API - Step by Step

## ⚡ TL;DR - You're Already Set Up

Your project is **already configured** with a free public API key.

- **Key:** `3`
- **Location:** `backend/.env` → `SPORTSDB_API_KEY=3`
- **Cost:** FREE
- **Signup:** NOT REQUIRED
- **Status:** ✅ READY TO USE

**Just run the project. It works immediately.**

---

## 🌐 Official Website

**https://www.thesportsdb.com**

The project uses this free sports database that hosts:
- Match results
- Team information
- Player profiles
- League standings
- Stadium info

---

## How to Get Your Own API Key (Optional)

If you ever need a higher rate limit, you can get a free personal API key:

### Steps:

1. **Go to:** https://www.thesportsdb.com/api.php

2. **Click:** "Get a Free API Key" button

3. **Enter:** Your email address
   - No verification email needed
   - Instant key generation

4. **Copy:** Your API key (looks like: `1a2b3c4d...`)

5. **Update:** `backend/.env`
   ```
   SPORTSDB_API_KEY=your_new_key_here
   ```

6. **Restart:** Backend server

### Benefits of Personal Key:
- Higher rate limits (~1000+ requests/day vs 30/min)
- Still completely FREE
- Same data access
- More reliable for production

---

## Current Setup (What You Have)

### Free Public Key (`3`)

```
Endpoint: https://www.thesportsdb.com/api/v1/json/3/
Backend config file: backend/.env
Current status: ✅ READY
```

### What This Key Includes

| Data | Available |
|------|-----------|
| Past match results | ✅ YES |
| League standings | ✅ YES |
| Team information | ✅ YES |
| Team badges/logos | ✅ YES |
| Player information | ✅ YES |
| Player search | ✅ YES |
| **Event statistics** (detailed) | ❌ PAID ONLY |
| **Live scores** | ❌ PAID ONLY |

---

## Usage Examples

### Example 1: Fetch EPL 2024-2025 Season

```
URL: https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4328&s=2024-2025

Command:
curl "https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4328&s=2024-2025" | jq .
```

**Returns:** ~60-80 match results with scores, dates, teams, venues

### Example 2: Get League Standings

```
URL: https://www.thesportsdb.com/api/v1/json/3/lookuptable.php?l=4328&s=2024-2025

Returns: 20 teams with W/D/L records and points
```

### Example 3: Search for a Player

```
URL: https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=Marcus%20Rashford

Returns: Player info, photos, nationality, position, etc.
```

### Example 4: Get Team Roster

```
URL: https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?t=Manchester%20United

Returns: All players in team with positions and info
```

---

## Rate Limits

### Public Key (`3`)

- **Limit:** ~30 requests per minute
- **Reset:** Every 60 seconds
- **No signup needed**
- **No authentication required**

**Is 30 requests/minute enough for this project?**

✅ **YES** - Here's why:

| Operation | Requests |
|-----------|----------|
| Fetch 2 seasons of matches | 2 |
| Get league standings | 1 |
| Get recent matches | 1 |
| Get team stats | 1-5 |
| Single team prediction | 0 (uses model) |
| **Total per session** | ~10-20 |

We'll never hit the limit in normal use.

---

## Project Flow (How It Uses the API)

```
1. YOU: Click "Fetch Data" on Dashboard
                    ↓
2. BACKEND: Calls /eventsseason.php (requests 2 seasons)
            Data: 60-80 match results
                    ↓
3. BACKEND: Saves to backend/data/matches.csv
                    ↓
4. FRONTEND: Shows stats cards + matches table
            All subsequent operations use saved data
                    ↓
5. YOU: Click "Train Model"
            (No API calls - just uses CSV file)
                    ↓
6. YOU: Make predictions
         (No API calls - model uses trained data)
```

**Result:** API is only called during data fetch (~2 requests). Everything else is local processing.

---

## Supported Leagues

You can fetch data for any of these leagues:

```
ID      League                    Country
4328    English Premier League    England  ← DEFAULT
4335    La Liga                   Spain
4332    Serie A                   Italy
4331    Bundesliga                Germany
4334    Ligue 1                   France
4333    Eredivisie                Netherlands
4337    Scottish Premiership      Scotland
4479    UEFA Champions League     Europe
```

To switch leagues, update `backend/.env`:
```
DEFAULT_LEAGUE_ID=4335  # Change to La Liga
```

---

## Response Examples

### Match Response
```json
{
  "idEvent": "1046352",
  "dateEvent": "2024-03-09",
  "strHomeTeam": "Manchester United",
  "strAwayTeam": "Liverpool",
  "intHomeScore": 2,
  "intAwayScore": 1,
  "strVenue": "Old Trafford",
  "strHomeTeamBadge": "https://www.thesportsdb.com/images/media/team/badge/u1.png",
  "strAwayTeamBadge": "https://www.thesportsdb.com/images/media/team/badge/u15.png"
}
```

### Team Response
```json
{
  "idTeam": "133602",
  "strTeam": "Manchester City",
  "strDescriptionEN": "Manchester City Football Club...",
  "strTeamBadge": "https://www.thesportsdb.com/images/media/team/badge/u15.png",
  "strCountry": "England",
  "intFormedYear": 1880
}
```

### Player Response
```json
{
  "idPlayer": "34145937",
  "strPlayer": "Marcus Rashford",
  "strTeam": "Manchester United",
  "strPosition": "Striker",
  "strNationality": "English",
  "dateBorn": "1997-10-31",
  "strThumb": "https://www.thesportsdb.com/images/media/player/thumb/u154.jpg"
}
```

---

## Troubleshooting API Issues

### "Error: No events found"

**Cause:** Season not available or no matches played

**Fix:**
- Use recent seasons: `2023-2024`, `2024-2025`
- Check league ID is correct
- Try a different season

### "Error: 429 Too Many Requests"

**Cause:** Hit rate limit (30 req/min)

**Fix:**
- Wait 60 seconds
- Get personal API key for higher limit
- Our project rarely hits this

### "Empty response"

**Cause:** API temporarily down or endpoint changed

**Fix:**
- Check official website status: thesportsdb.com
- Try in 5 minutes
- Contact TheSportsDB support

### "Team not found for stats"

**Cause:** Exact team name required

**Fix:**
- Check spelling carefully
- Use name from league standings
- Copy-paste from dropdown list

---

## Comparison: Public Key vs Personal Key

| Feature | Public Key (`3`) | Personal Key |
|---------|---|---|
| **Cost** | FREE | FREE |
| **Rate Limit** | 30 req/min | 1000+ req/day |
| **Signup** | NOT required | Email only |
| **Data Access** | Full (except premium) | Full (except premium) |
| **Use in Production** | ⚠️ Risky | ✅ Recommended |
| **Support** | Basic | Community |

---

## When to Get Personal Key

You should get a personal key if:

- ✅ Going to production
- ✅ Running multiple instances
- ✅ Making API calls frequently
- ✅ Building a public service

You DON'T need one if:

- Personal projects
- Learning/testing
- Low API usage
- Development only

---

## Getting Help

### TheSportsDB Support
- Website: https://www.thesportsdb.com
- Forum: https://www.thesportsdb.com/forum
- Email: Contact form on website

### Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Key doesn't work | Use key `3` (public) or register for personal key |
| Can't find team | Check exact spelling, look at standings first |
| Rate limited | Wait 1 minute or get personal key |
| Missing data | Check if league ID is correct |
| API down | Check https://www.thesportsdb.com status |

---

## API Documentation (Official)

Full API reference: **https://www.thesportsdb.com/api.php**

Includes all endpoints, parameters, and response formats.

---

## Quick Test

Want to test the API right now without running the project?

```bash
# Fetch EPL 2024-2025 matches
curl "https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4328&s=2024-2025" | head -50

# Get league standings
curl "https://www.thesportsdb.com/api/v1/json/3/lookuptable.php?l=4328&s=2024-2025" | head -50

# Search player
curl "https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=Erling%20Haaland" | head -50
```

Each returns JSON data you can inspect.

---

## Final Status

| Item | Status |
|------|--------|
| API Key | ✅ Configured (`3`) |
| Authentication | ✅ Not needed (public) |
| Rate Limit | ✅ Sufficient (30/min) |
| Cost | ✅ FREE |
| Ready to use | ✅ YES, immediately |
| Signup required | ❌ NO |

**Your project is production-ready and can run immediately.**

---

## Summary

- **API:** TheSportsDB (https://www.thesportsdb.com)
- **Key:** `3` (free public, no signup)
- **Status:** Configured and ready
- **Limit:** 30 req/min (enough)
- **Cost:** FREE
- **Data:** All leagues, teams, players, historical matches
- **Action:** None needed — just run the project!

