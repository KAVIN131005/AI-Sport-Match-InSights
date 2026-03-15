from fastapi import APIRouter, Query, HTTPException
from app.services import cricket_fetcher, cricket_prediction_engine

router = APIRouter(prefix="/api/cricket/players", tags=["cricket-players"])


@router.get("/impact")
async def player_impact(team: str = Query(..., description="Team name")):
    """Get cricket player impact scores for team"""
    try:
        players = cricket_prediction_engine.compute_player_impact(team)
        if not players:
            raise HTTPException(status_code=404, detail=f"No data to compute impact for team: {team}")
        return {"team": team, "players": players}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def search_cricket_players(name: str = Query(..., description="Player name")):
    """Search for cricket players"""
    try:
        # In production, call cricket API to search players
        # players_raw = await cricket_fetcher.fetch_player_stats(name)

        # For now, return placeholder
        return {
            "players": [],
            "query": name,
            "message": "To enable player search, configure CricAPI in .env",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/squad")
async def get_team_squad(team: str = Query(..., description="Team name")):
    """Get cricket team squad"""
    try:
        # In production, call cricket API for team squad
        # squad_raw = await cricket_fetcher.fetch_players_by_team(team)

        # For now, return placeholder
        return {
            "team": team,
            "squad": [],
            "message": "To enable squad lookup, configure CricAPI in .env",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
