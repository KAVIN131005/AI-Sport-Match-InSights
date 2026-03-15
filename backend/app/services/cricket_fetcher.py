import httpx
from app.config import settings

# IPL Teams
IPL_TEAMS = {
    "Mumbai Indians": "MI",
    "Chennai Super Kings": "CSK",
    "Royal Challengers Bangalore": "RCB",
    "Kolkata Knight Riders": "KKR",
    "Sunrisers Hyderabad": "SRH",
    "Delhi Capitals": "DC",
    "Rajasthan Royals": "RR",
    "Punjab Kings": "PBKS",
    "Lucknow Super Giants": "LSG",
    "Gujarat Titans": "GT",
}

# IPL Venues
IPL_VENUES = {
    "Wankhede Stadium": "Mumbai",
    "MA Chidambaram Stadium": "Chennai",
    "M. A. Chidambaram Stadium": "Chennai",
    "M Chinnaswamy Stadium": "Bangalore",
    "Eden Gardens": "Kolkata",
    "Arun Jaitley Stadium": "Delhi",
    "Narendra Modi Stadium": "Ahmedabad",
    "Bharat Ratna Sardar Vallabhbhai Patel Cricket Stadium": "Ahmedabad",
}

SEASONS = ["2025", "2026"]


async def fetch_ipl_matches(year: str = "2026") -> list[dict]:
    """
    Fetch cricket IPL matches from CricAPI

    Uses CricAPI: https://api.cricapi.com/v2/matches?leagues=ipl&year=2026
    Falls back to sample data if API returns nothing
    """
    if not settings.CRICKET_API_KEY:
        print("Warning: CRICKET_API_KEY not set, using sample data")
        return _get_sample_cricket_data()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            url = "https://api.cricapi.com/v2/matches"
            resp = await client.get(url, params={
                "apikey": settings.CRICKET_API_KEY,
                "leagues": "ipl",
                "year": year
            })
            data = resp.json()
            matches = data.get("data", [])

            if matches:
                print(f"✅ Fetched {len(matches)} matches from CricAPI")
                return matches
            else:
                print("⚠️  CricAPI returned empty, using sample data for testing")
                return _get_sample_cricket_data()
    except Exception as e:
        print(f"Error fetching from CricAPI: {e}")
        print("Using sample data for testing")
        return _get_sample_cricket_data()


def _get_sample_cricket_data() -> list[dict]:
    """Sample cricket data for testing (when API returns nothing)"""
    from datetime import datetime, timedelta

    teams = list(IPL_TEAMS.keys())
    venues = list(IPL_VENUES.keys())
    sample_matches = []

    base_date = datetime(2026, 3, 15)

    # Generate 20 sample matches
    for i in range(20):
        match_date = base_date + timedelta(days=i*2)
        team1_idx = i % len(teams)
        team2_idx = (i + 1) % len(teams)
        venue_idx = i % len(venues)

        match = {
            "id": f"sample_{i}",
            "date": match_date.isoformat(),
            "team1": teams[team1_idx],
            "team2": teams[team2_idx],
            "venue": venues[venue_idx],
            "result": "Team 1 won by 5 runs" if i % 2 == 0 else "Team 2 won by 3 wickets",
            "status": "completed",
            "score1": {"team": teams[team1_idx], "runs": 160 + i*2, "wickets": 5},
            "score2": {"team": teams[team2_idx], "runs": 155 + i*2, "wickets": 7},
        }
        sample_matches.append(match)

    return sample_matches


async def fetch_team_details(team_name: str) -> dict:
    """Fetch IPL team details"""
    # In production, call cricket API for team details
    if team_name in IPL_TEAMS:
        return {
            "name": team_name,
            "short_name": IPL_TEAMS[team_name],
            "founded": 2008,
        }
    return None


async def fetch_player_stats(player_name: str) -> list[dict]:
    """Fetch cricket player statistics"""
    # In production, call cricket API for player stats
    return []


async def fetch_venue_info(venue_name: str) -> dict:
    """Fetch cricket venue information"""
    if venue_name in IPL_VENUES:
        return {
            "name": venue_name,
            "city": IPL_VENUES[venue_name],
            "capacity": 50000,  # Average IPL stadium
            "pitch_type": "Batting Friendly",
        }
    return None


async def get_all_ipl_teams() -> list[str]:
    """Get all 10 IPL teams"""
    return list(IPL_TEAMS.keys())
