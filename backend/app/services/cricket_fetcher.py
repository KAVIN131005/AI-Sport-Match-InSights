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

    For 2026 predictions, fetches historical data from 2024, 2025, 2026
    Uses CricAPI: https://api.cricapi.com/v2/matches?leagues=ipl&year=YYYY
    Falls back to sample data if API returns nothing
    """
    if not settings.CRICKET_API_KEY:
        print("Warning: CRICKET_API_KEY not set, using sample data")
        return _get_sample_cricket_data()

    all_matches = []

    # For 2026 predictions, fetch data from multiple years
    if year == "2026":
        years_to_fetch = ["2024", "2025", "2026"]
        print(f"📊 Fetching historical data from {years_to_fetch} for training 2026 predictions...")
    else:
        years_to_fetch = [year]

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            url = "https://api.cricapi.com/v2/matches"

            for fetch_year in years_to_fetch:
                try:
                    resp = await client.get(url, params={
                        "apikey": settings.CRICKET_API_KEY,
                        "leagues": "ipl",
                        "year": fetch_year
                    })
                    data = resp.json()
                    matches = data.get("data", [])

                    if matches:
                        print(f"✅ Fetched {len(matches)} matches from IPL {fetch_year}")
                        all_matches.extend(matches)
                    else:
                        print(f"⚠️  No matches found for IPL {fetch_year}")
                except Exception as e:
                    print(f"Error fetching {fetch_year}: {e}")

            if all_matches:
                print(f"✅ Total: {len(all_matches)} matches from all years")
                return all_matches
            else:
                print("⚠️  No data from CricAPI, using sample data for testing")
                return _get_sample_cricket_data()

    except Exception as e:
        print(f"Error fetching from CricAPI: {e}")
        print("Using sample data for testing")
        return _get_sample_cricket_data()


def _get_sample_cricket_data() -> list[dict]:
    """Sample cricket data for testing (multiple years for training 2026 predictions)"""
    from datetime import datetime, timedelta

    teams = list(IPL_TEAMS.keys())
    venues = list(IPL_VENUES.keys())
    sample_matches = []

    # Generate matches for 2024, 2025, 2026
    # 2024: March-May
    # 2025: March-May
    # 2026: March-May

    base_dates = {
        "2024": datetime(2024, 3, 1),
        "2025": datetime(2025, 3, 1),
        "2026": datetime(2026, 3, 1),
    }

    for year, base_date in base_dates.items():
        # Generate 30 matches per year (realistic for IPL)
        for i in range(30):
            match_date = base_date + timedelta(days=int(i*1.5))
            team1_idx = i % len(teams)
            team2_idx = (i + 1) % len(teams)
            venue_idx = i % len(venues)

            # Realistic scores vary
            runs_team1 = 150 + (i % 40)  # Between 150-190
            runs_team2 = 145 + ((i + 5) % 40)  # Between 145-185
            wickets_team1 = 3 + (i % 6)  # Between 3-8
            wickets_team2 = 4 + (i % 6)  # Between 4-9

            # Determine result
            if runs_team1 > runs_team2:
                result = f"{teams[team1_idx]} won by {runs_team1 - runs_team2} runs"
            else:
                result = f"{teams[team2_idx]} won by {10 - wickets_team1} wickets"

            match = {
                "id": f"{year}_{i}",
                "date": match_date.isoformat(),
                "team1": teams[team1_idx],
                "team2": teams[team2_idx],
                "venue": venues[venue_idx],
                "result": result,
                "status": "completed",
                "score1": {"team": teams[team1_idx], "runs": runs_team1, "wickets": wickets_team1},
                "score2": {"team": teams[team2_idx], "runs": runs_team2, "wickets": wickets_team2},
                "year": int(year),
            }
            sample_matches.append(match)

    print(f"📊 Generated {len(sample_matches)} sample cricket matches for training (2024-2026)")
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
