from fastapi import APIRouter, Query, HTTPException
from app.services import data_fetcher, prediction_engine

router = APIRouter(prefix="/api/players", tags=["players"])


@router.get("/impact")
async def player_impact(team: str = Query(..., description="Team name")):
    try:
        players = prediction_engine.compute_player_impact(team)
        if not players:
            raise HTTPException(status_code=404, detail=f"No data to compute impact for team: {team}")
        return {"team": team, "players": players}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def search_players_endpoint(name: str = Query(..., description="Player name")):
    try:
        players_raw = await data_fetcher.search_players(name)

        players = []
        for p in players_raw[:20]:
            players.append({
                "id": p.get("idPlayer", ""),
                "name": p.get("strPlayer", ""),
                "team": p.get("strTeam", ""),
                "nationality": p.get("strNationality", ""),
                "position": p.get("strPosition", ""),
                "date_of_birth": p.get("dateBorn", ""),
                "thumbnail": p.get("strThumb", ""),
                "cutout": p.get("strCutout", ""),
                "description": (p.get("strDescriptionEN") or "")[:200],
            })

        return {"players": players, "query": name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/team-roster")
async def team_roster(team: str = Query(..., description="Team name")):
    try:
        players_raw = await data_fetcher.fetch_players_by_team(team)

        players = []
        for p in players_raw:
            players.append({
                "id": p.get("idPlayer", ""),
                "name": p.get("strPlayer", ""),
                "position": p.get("strPosition", ""),
                "nationality": p.get("strNationality", ""),
                "number": p.get("strNumber", ""),
                "date_of_birth": p.get("dateBorn", ""),
                "thumbnail": p.get("strThumb", ""),
                "cutout": p.get("strCutout", ""),
            })

        return {"players": players, "team": team}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
