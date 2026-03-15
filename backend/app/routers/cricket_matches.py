from fastapi import APIRouter, Query, HTTPException
from app.services import cricket_fetcher, cricket_processing

router = APIRouter(prefix="/api/cricket", tags=["cricket"])


@router.get("/matches/fetch")
async def fetch_ipl_matches(
    year: str = Query("2026", description="IPL year"),
):
    """Fetch IPL matches from cricket API and save to CSV for training 2026 predictions"""
    try:
        import pandas as pd
        matches = await cricket_fetcher.fetch_ipl_matches(year)

        if not matches:
            return {
                "success": False,
                "message": "No matches found. Make sure CRICKET_API_KEY is set in backend/.env",
                "total_matches": 0,
                "year": year,
                "instruction": "Get free key from https://cricapi.com and add to .env as CRICKET_API_KEY=your_key",
            }

        # Convert CricAPI response to expected format
        processed_matches = []
        for match in matches:
            try:
                team1 = match.get("team1") or match.get("teams", ["", ""])[0]
                team2 = match.get("team2") or match.get("teams", ["", ""])[1]
                runs_team1 = match.get("score1", {}).get("runs", 0) if isinstance(match.get("score1"), dict) else 0
                runs_team2 = match.get("score2", {}).get("runs", 0) if isinstance(match.get("score2"), dict) else 0
                result_text = match.get("result", "")

                # Determine winner: team1_win or team2_win
                if runs_team1 > runs_team2:
                    result = "team1_win"
                elif runs_team2 > runs_team1:
                    result = "team2_win"
                else:
                    result = "team2_win"  # Default to team2 if tied

                processed_matches.append({
                    "match_id": match.get("id"),
                    "date": match.get("date"),
                    "batting_first_team": team1,
                    "batting_second_team": team2,
                    "venue": match.get("venue", ""),
                    "result": result,
                    "team1_runs": runs_team1,
                    "team2_runs": runs_team2,
                    "team1_wickets": match.get("score1", {}).get("wickets", 0) if isinstance(match.get("score1"), dict) else 0,
                    "team2_wickets": match.get("score2", {}).get("wickets", 0) if isinstance(match.get("score2"), dict) else 0,
                    "margin": abs(runs_team1 - runs_team2),
                    "margin_type": "runs",
                })
            except Exception as e:
                continue

        if not processed_matches:
            return {
                "success": False,
                "message": "Could not process matches from API response",
                "total_matches": 0,
                "year": year,
            }

        # Save to CSV
        df = pd.DataFrame(processed_matches)
        count = cricket_processing.save_cricket_matches(df)

        # Determine message based on year
        if year == "2026":
            message = f"✅ Loaded {count} IPL matches from 2024-2025-2026 for training 2026 predictions"
        else:
            message = f"✅ Loaded {count} IPL {year} matches"

        return {
            "success": True,
            "message": message,
            "total_matches": count,
            "year": year,
            "next_step": "Click 'Train Model' to train predictions using historical data",
            "training_strategy": "Multi-year historical data (2024-2025) used to predict 2026",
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
