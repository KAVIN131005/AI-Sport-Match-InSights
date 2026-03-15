import httpx
from app.config import settings

LEAGUE_IDS = {
    "English Premier League": 4328,
    "La Liga": 4335,
    "Serie A": 4332,
    "Bundesliga": 4331,
    "Ligue 1": 4334,
}

SEASONS = ["2023-2024", "2024-2025"]


async def fetch_past_events(league_id: int = None, season: str = None) -> list[dict]:
    league_id = league_id or settings.DEFAULT_LEAGUE_ID
    all_events = []
    seasons = [season] if season else SEASONS
    async with httpx.AsyncClient(timeout=30.0) as client:
        for s in seasons:
            url = f"{settings.api_base}/eventsseason.php"
            resp = await client.get(url, params={"id": league_id, "s": s})
            resp.raise_for_status()
            data = resp.json()
            events = data.get("events") or []
            all_events.extend(events)
    return all_events


async def fetch_team_details(team_name: str) -> dict | None:
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{settings.api_base}/searchteams.php"
        resp = await client.get(url, params={"t": team_name})
        resp.raise_for_status()
        data = resp.json()
        teams = data.get("teams")
        if teams and len(teams) > 0:
            return teams[0]
    return None


async def fetch_league_table(league_id: int = None, season: str = "2024-2025") -> list[dict]:
    league_id = league_id or settings.DEFAULT_LEAGUE_ID
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{settings.api_base}/lookuptable.php"
        resp = await client.get(url, params={"l": league_id, "s": season})
        resp.raise_for_status()
        data = resp.json()
        return data.get("table") or []


async def fetch_players_by_team(team_name: str) -> list[dict]:
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{settings.api_base}/searchplayers.php"
        resp = await client.get(url, params={"t": team_name})
        resp.raise_for_status()
        data = resp.json()
        return data.get("player") or []


async def search_players(player_name: str) -> list[dict]:
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{settings.api_base}/searchplayers.php"
        resp = await client.get(url, params={"p": player_name})
        resp.raise_for_status()
        data = resp.json()
        return data.get("player") or []


async def fetch_teams_in_league(league_id: int = None) -> list[dict]:
    league_id = league_id or settings.DEFAULT_LEAGUE_ID
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{settings.api_base}/lookup_all_teams.php"
        resp = await client.get(url, params={"id": league_id})
        resp.raise_for_status()
        data = resp.json()
        return data.get("teams") or []
