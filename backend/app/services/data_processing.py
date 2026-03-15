import pandas as pd
import numpy as np
from pathlib import Path
from app.config import settings


def process_matches(raw_events: list[dict]) -> pd.DataFrame:
    if not raw_events:
        return pd.DataFrame()

    records = []
    for event in raw_events:
        home_score = event.get("intHomeScore")
        away_score = event.get("intAwayScore")
        if home_score is None or away_score is None:
            continue
        try:
            h = int(home_score)
            a = int(away_score)
        except (ValueError, TypeError):
            continue

        if h > a:
            result = "H"
        elif a > h:
            result = "A"
        else:
            result = "D"

        records.append({
            "event_id": event.get("idEvent", ""),
            "date": event.get("dateEvent", ""),
            "home_team": event.get("strHomeTeam", ""),
            "away_team": event.get("strAwayTeam", ""),
            "home_score": h,
            "away_score": a,
            "result": result,
            "round": event.get("intRound", ""),
            "season": event.get("strSeason", ""),
            "league": event.get("strLeague", ""),
            "venue": event.get("strVenue", ""),
            "home_badge": event.get("strHomeTeamBadge", ""),
            "away_badge": event.get("strAwayTeamBadge", ""),
        })

    df = pd.DataFrame(records)
    if not df.empty:
        df["date"] = pd.to_datetime(df["date"], errors="coerce")
        df = df.sort_values("date").reset_index(drop=True)
    return df


def compute_team_stats(df: pd.DataFrame, team_name: str) -> dict:
    if df.empty:
        return _empty_team_stats(team_name)

    home = df[df["home_team"] == team_name]
    away = df[df["away_team"] == team_name]

    total = len(home) + len(away)
    if total == 0:
        return _empty_team_stats(team_name)

    wins = len(home[home["result"] == "H"]) + len(away[away["result"] == "A"])
    draws = len(home[home["result"] == "D"]) + len(away[away["result"] == "D"])
    losses = total - wins - draws

    goals_for = int(home["home_score"].sum() + away["away_score"].sum())
    goals_against = int(home["away_score"].sum() + away["home_score"].sum())

    return {
        "team": team_name,
        "matches_played": total,
        "wins": int(wins),
        "draws": int(draws),
        "losses": int(losses),
        "goals_for": goals_for,
        "goals_against": goals_against,
        "goal_difference": goals_for - goals_against,
        "win_rate": round(wins / total, 3) if total > 0 else 0,
        "avg_goals_scored": round(goals_for / total, 2) if total > 0 else 0,
        "avg_goals_conceded": round(goals_against / total, 2) if total > 0 else 0,
        "points": int(wins * 3 + draws),
    }


def _empty_team_stats(team_name: str) -> dict:
    return {
        "team": team_name,
        "matches_played": 0, "wins": 0, "draws": 0, "losses": 0,
        "goals_for": 0, "goals_against": 0, "goal_difference": 0,
        "win_rate": 0, "avg_goals_scored": 0, "avg_goals_conceded": 0, "points": 0,
    }


def compute_head_to_head(df: pd.DataFrame, team1: str, team2: str) -> dict:
    h2h = df[
        ((df["home_team"] == team1) & (df["away_team"] == team2)) |
        ((df["home_team"] == team2) & (df["away_team"] == team1))
    ].copy()

    total = len(h2h)
    if total == 0:
        return {
            "team1": team1, "team2": team2,
            "total_matches": 0, "team1_wins": 0, "team2_wins": 0, "draws": 0,
            "team1_goals": 0, "team2_goals": 0, "matches": [],
        }

    t1_wins = t2_wins = draws = t1_goals = t2_goals = 0

    for _, row in h2h.iterrows():
        if row["home_team"] == team1:
            t1_goals += row["home_score"]
            t2_goals += row["away_score"]
            if row["result"] == "H":
                t1_wins += 1
            elif row["result"] == "A":
                t2_wins += 1
            else:
                draws += 1
        else:
            t1_goals += row["away_score"]
            t2_goals += row["home_score"]
            if row["result"] == "H":
                t2_wins += 1
            elif row["result"] == "A":
                t1_wins += 1
            else:
                draws += 1

    matches = []
    for _, row in h2h.tail(10).iterrows():
        matches.append({
            "date": str(row["date"].date()) if pd.notna(row["date"]) else "",
            "home_team": row["home_team"],
            "away_team": row["away_team"],
            "home_score": int(row["home_score"]),
            "away_score": int(row["away_score"]),
        })

    return {
        "team1": team1, "team2": team2,
        "total_matches": total,
        "team1_wins": int(t1_wins), "team2_wins": int(t2_wins), "draws": int(draws),
        "team1_goals": int(t1_goals), "team2_goals": int(t2_goals),
        "matches": matches,
    }


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    if df.empty:
        return df

    teams = list(set(df["home_team"].tolist() + df["away_team"].tolist()))
    team_stats = {}
    for team in teams:
        team_stats[team] = compute_team_stats(df, team)

    features = []
    for _, row in df.iterrows():
        ht = row["home_team"]
        at = row["away_team"]
        hs = team_stats.get(ht, _empty_team_stats(ht))
        as_ = team_stats.get(at, _empty_team_stats(at))

        features.append({
            "home_win_rate": hs["win_rate"],
            "away_win_rate": as_["win_rate"],
            "home_avg_goals_scored": hs["avg_goals_scored"],
            "home_avg_goals_conceded": hs["avg_goals_conceded"],
            "away_avg_goals_scored": as_["avg_goals_scored"],
            "away_avg_goals_conceded": as_["avg_goals_conceded"],
            "home_goal_diff": hs["goal_difference"],
            "away_goal_diff": as_["goal_difference"],
            "home_points": hs["points"],
            "away_points": as_["points"],
            "result": row["result"],
        })

    return pd.DataFrame(features)


def save_matches(df: pd.DataFrame, filename: str = "matches.csv") -> int:
    filepath = settings.data_path / filename
    if filepath.exists():
        existing = pd.read_csv(filepath)
        existing["date"] = pd.to_datetime(existing["date"], errors="coerce")
        combined = pd.concat([existing, df], ignore_index=True)
        combined = combined.drop_duplicates(subset=["event_id"], keep="last")
        combined = combined.sort_values("date").reset_index(drop=True)
        combined.to_csv(filepath, index=False)
        return len(combined)
    else:
        df.to_csv(filepath, index=False)
        return len(df)


def load_matches(filename: str = "matches.csv") -> pd.DataFrame:
    filepath = settings.data_path / filename
    if filepath.exists():
        df = pd.read_csv(filepath)
        df["date"] = pd.to_datetime(df["date"], errors="coerce")
        return df
    return pd.DataFrame()


def get_all_teams(df: pd.DataFrame) -> list[str]:
    if df.empty:
        return []
    teams = set(df["home_team"].tolist() + df["away_team"].tolist())
    return sorted(teams)


def get_recent_matches(df: pd.DataFrame, limit: int = 20) -> list[dict]:
    if df.empty:
        return []
    recent = df.sort_values("date", ascending=False).head(limit)
    records = []
    for _, row in recent.iterrows():
        records.append({
            "event_id": str(row.get("event_id", "")),
            "date": str(row["date"].date()) if pd.notna(row["date"]) else "",
            "home_team": row["home_team"],
            "away_team": row["away_team"],
            "home_score": int(row["home_score"]),
            "away_score": int(row["away_score"]),
            "result": row["result"],
            "round": str(row.get("round", "")),
            "season": str(row.get("season", "")),
            "league": str(row.get("league", "")),
            "venue": str(row.get("venue", "")),
            "home_badge": str(row.get("home_badge", "")),
            "away_badge": str(row.get("away_badge", "")),
        })
    return records


def get_team_performance_trend(df: pd.DataFrame, team_name: str) -> list[dict]:
    home = df[df["home_team"] == team_name][["date", "home_score", "away_score", "result"]].copy()
    home = home.rename(columns={"home_score": "goals_for", "away_score": "goals_against"})
    home["points"] = home["result"].map({"H": 3, "D": 1, "A": 0})

    away = df[df["away_team"] == team_name][["date", "home_score", "away_score", "result"]].copy()
    away = away.rename(columns={"away_score": "goals_for", "home_score": "goals_against"})
    away["points"] = away["result"].map({"A": 3, "D": 1, "H": 0})

    combined = pd.concat([home, away]).sort_values("date").reset_index(drop=True)
    if combined.empty:
        return []

    combined["cumulative_points"] = combined["points"].cumsum()
    combined["cumulative_goals"] = combined["goals_for"].cumsum()
    combined["match_number"] = range(1, len(combined) + 1)

    trend = []
    for _, row in combined.iterrows():
        trend.append({
            "date": str(row["date"].date()) if pd.notna(row["date"]) else "",
            "match_number": int(row["match_number"]),
            "goals_for": int(row["goals_for"]),
            "goals_against": int(row["goals_against"]),
            "points": int(row["points"]),
            "cumulative_points": int(row["cumulative_points"]),
            "cumulative_goals": int(row["cumulative_goals"]),
        })
    return trend
