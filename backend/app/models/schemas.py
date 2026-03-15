from pydantic import BaseModel
from typing import Optional


class PredictRequest(BaseModel):
    home_team: str
    away_team: str


class PredictionResult(BaseModel):
    home_team: str
    away_team: str
    predicted_outcome: str
    probabilities: dict
    home_stats: dict
    away_stats: dict


class XGResult(BaseModel):
    home_team: str
    away_team: str
    home_xg: float
    away_xg: float
    home_avg_scored: float = 0
    away_avg_scored: float = 0


class TeamStats(BaseModel):
    team: str
    matches_played: int
    wins: int = 0
    draws: int = 0
    losses: int = 0
    goals_for: int = 0
    goals_against: int = 0
    goal_difference: int = 0
    win_rate: float = 0.0
    avg_goals_scored: float = 0.0
    avg_goals_conceded: float = 0.0
    points: int = 0


class HeadToHead(BaseModel):
    team1: str
    team2: str
    total_matches: int
    team1_wins: int = 0
    team2_wins: int = 0
    draws: int = 0
    team1_goals: int = 0
    team2_goals: int = 0
    matches: list[dict] = []


class PlayerImpact(BaseModel):
    name: str
    position: str
    impact_score: float
    team: str
    jersey_number: int = 0
    goals: int = 0
    assists: int = 0
    matches: int = 0


class TrainingResult(BaseModel):
    success: bool
    accuracy: Optional[float] = None
    total_matches: Optional[int] = None
    training_samples: Optional[int] = None
    test_samples: Optional[int] = None
    classification_report: Optional[dict] = None
    feature_importance: Optional[dict] = None
    error: Optional[str] = None


class ModelStatus(BaseModel):
    trained: bool
    model_file: Optional[str] = None
    model_size_kb: Optional[float] = None


class MatchItem(BaseModel):
    event_id: str = ""
    date: str = ""
    home_team: str
    away_team: str
    home_score: int
    away_score: int
    result: str
    round: str = ""
    season: str = ""
    league: str = ""
    venue: str = ""
    home_badge: str = ""
    away_badge: str = ""


class StandingsEntry(BaseModel):
    name: str
    teamid: str = ""
    played: int
    win: int
    draw: int
    loss: int
    goalsfor: int
    goalsagainst: int
    goalsdifference: int
    total: int
    badge: str = ""


class FetchRequest(BaseModel):
    league_id: int = 4328
    seasons: list[str] = ["2023-2024", "2024-2025"]
