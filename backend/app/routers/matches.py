from fastapi import APIRouter, Query, HTTPException
from app.services import data_fetcher, data_processing

router = APIRouter(prefix="/api/matches", tags=["matches"])


@router.get("/fetch")
async def fetch_matches(
    league_id: int = Query(4328, description="League ID"),
    seasons: str = Query("2023-2024,2024-2025", description="Comma-separated seasons"),
):
    season_list = [s.strip() for s in seasons.split(",")]
    try:
        all_events = []
        for season in season_list:
            events = await data_fetcher.fetch_past_events(league_id, season)
            all_events.extend(events)

        if not all_events:
            raise HTTPException(status_code=404, detail="No events found")

        df = data_processing.process_matches(all_events)
        if df.empty:
            raise HTTPException(status_code=404, detail="No valid match data parsed")

        count = data_processing.save_matches(df)
        return {
            "success": True,
            "message": f"Fetched and saved {count} matches",
            "total_matches": count,
            "seasons": season_list,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/recent")
async def get_recent_matches(limit: int = Query(20, ge=1, le=100)):
    df = data_processing.load_matches()
    if df.empty:
        return {"matches": [], "total": 0}
    matches = data_processing.get_recent_matches(df, limit)
    return {"matches": matches, "total": len(df)}


@router.get("/teams")
async def get_teams():
    df = data_processing.load_matches()
    teams = data_processing.get_all_teams(df)
    return {"teams": teams, "count": len(teams)}


@router.get("/team-stats")
async def get_team_stats(team: str = Query(..., description="Team name")):
    df = data_processing.load_matches()
    if df.empty:
        raise HTTPException(status_code=404, detail="No match data available")
    stats = data_processing.compute_team_stats(df, team)
    if stats.get("matches_played", 0) == 0:
        raise HTTPException(status_code=404, detail=f"No data found for team: {team}")
    return stats


@router.get("/head-to-head")
async def get_head_to_head(
    team1: str = Query(..., description="First team"),
    team2: str = Query(..., description="Second team"),
):
    df = data_processing.load_matches()
    if df.empty:
        raise HTTPException(status_code=404, detail="No match data available")
    h2h = data_processing.compute_head_to_head(df, team1, team2)
    return h2h


@router.get("/standings")
async def get_standings(
    league_id: int = Query(4328),
    season: str = Query("2024-2025"),
):
    try:
        table = await data_fetcher.fetch_league_table(league_id, season)
        if not table:
            return {"standings": [], "season": season}

        standings = []
        for entry in table:
            standings.append({
                "rank": int(entry.get("intRank", 0)),
                "name": entry.get("strTeam", ""),
                "team_id": entry.get("idTeam", ""),
                "played": int(entry.get("intPlayed", 0)),
                "win": int(entry.get("intWin", 0)),
                "draw": int(entry.get("intDraw", 0)),
                "loss": int(entry.get("intLoss", 0)),
                "goals_for": int(entry.get("intGoalsFor", 0)),
                "goals_against": int(entry.get("intGoalsAgainst", 0)),
                "goal_difference": int(entry.get("intGoalDifference", 0)),
                "points": int(entry.get("intPoints", 0)),
                "badge": entry.get("strTeamBadge", ""),
            })
        return {"standings": standings, "season": season}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/performance-trend")
async def get_performance_trend(team: str = Query(..., description="Team name")):
    df = data_processing.load_matches()
    if df.empty:
        return {"team": team, "trend": []}
    trend = data_processing.get_team_performance_trend(df, team)
    return {"team": team, "trend": trend}
