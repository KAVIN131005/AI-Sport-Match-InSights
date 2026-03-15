from fastapi import APIRouter, Query, HTTPException
from app.services import cricket_fetcher, cricket_processing

router = APIRouter(prefix="/api/cricket", tags=["cricket"])


@router.get("/matches/fetch")
async def fetch_ipl_matches(
    year: str = Query("2026", description="IPL year"),
):
    """Fetch IPL m matches from cricket API"""
    try:
        # In production, implement actual API call via cricket_fetcher.fetch_ipl_matches(year)
        # For now, return sample message
        return {
            "success": True,
            "message": f"To fetch IPL {year} matches, configure CricAPI key in .env",
            "total_matches": 0,
            "year": year,
            "instruction": "Set CRICKET_API_KEY in backend/.env and call this endpoint",
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/matches/recent")
async def get_recent_ipl_matches(limit: int = Query(20, ge=1, le=100)):
    """Get recent IPL matches"""
    df = cricket_processing.load_cricket_matches()
    if df.empty:
        return {"matches": [], "total": 0}
    matches = cricket_processing.get_recent_cricket_matches(df, limit)
    return {"matches": matches, "total": len(df)}


@router.get("/teams")
async def get_ipl_teams():
    """Get all IPL teams"""
    df = cricket_processing.load_cricket_matches()
    teams = cricket_processing.get_all_ipl_teams(df)
    if not teams:
        # Return default IPL teams if no data loaded
        teams = list(cricket_fetcher.IPL_TEAMS.keys())
    return {"teams": teams, "count": len(teams)}


@router.get("/team-stats")
async def get_ipl_team_stats(team: str = Query(..., description="Team name")):
    """Get cricket team statistics"""
    df = cricket_processing.load_cricket_matches()
    if df.empty:
        raise HTTPException(status_code=404, detail="No match data available")
    stats = cricket_processing.compute_team_stats(df, team)
    if stats.get("matches_played", 0) == 0:
        raise HTTPException(status_code=404, detail=f"No data found for team: {team}")
    return stats


@router.get("/head-to-head")
async def get_head_to_head(
    team1: str = Query(..., description="First team"),
    team2: str = Query(..., description="Second team"),
):
    """Get head-to-head statistics between two IPL teams"""
    df = cricket_processing.load_cricket_matches()
    if df.empty:
        raise HTTPException(status_code=404, detail="No match data available")
    h2h = cricket_processing.compute_head_to_head(df, team1, team2)
    return h2h


@router.get("/standings")
async def get_ipl_standings(
    year: str = Query("2026", description="IPL year"),
):
    """Get IPL points table"""
    try:
        df = cricket_processing.load_cricket_matches()
        if not df.empty:
            teams = cricket_processing.get_all_ipl_teams(df)
            standings = []
            for idx, team in enumerate(sorted(teams, key=lambda t: cricket_processing.compute_team_stats(df, t)["points"], reverse=True)):
                stats = cricket_processing.compute_team_stats(df, team)
                standings.append({
                    "rank": idx + 1,
                    "team": team,
                    "matches_played": stats["matches_played"],
                    "wins": stats["wins"],
                    "losses": stats["losses"],
                    "points": stats["points"],
                    "net_run_rate": round((stats["runs_difference"] / (stats["matches_played"] * 20)), 2) if stats["matches_played"] > 0 else 0,
                })
            return {"standings": standings, "year": year}
        return {"standings": [], "year": year}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/performance-trend")
async def get_performance_trend(team: str = Query(..., description="Team name")):
    """Get cricket team performance trend over matches"""
    df = cricket_processing.load_cricket_matches()
    if df.empty:
        return {"team": team, "trend": []}
    trend = cricket_processing.get_team_performance_trend(df, team)
    return {"team": team, "trend": trend}


@router.get("/venues")
async def get_ipl_venues():
    """Get all IPL venues"""
    return {
        "venues": list(cricket_fetcher.IPL_VENUES.keys()),
        "count": len(cricket_fetcher.IPL_VENUES),
    }
