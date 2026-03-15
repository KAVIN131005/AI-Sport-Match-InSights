import pandas as pd
import numpy as np
from pathlib import Path
from app.config import settings


def process_cricket_matches(raw_matches: list[dict]) -> pd.DataFrame:
    """
    Process raw cricket match data into DataFrame

    Expected input structure:
    {
        "match_id": "IPL2026-001",
        "date": "2026-04-15",
        "batting_first_team": "Mumbai Indians",
        "batting_first_runs": 165,
        "batting_first_wickets": 7,
        "batting_second_team": "Chennai Super Kings",
        "batting_second_runs": 158,
        "batting_second_wickets": 8,
        "overs": 20.0,
        "venue": "Wankhede Stadium",
        "toss_winner": "Chennai Super Kings",
        "winner": "Mumbai Indians"
    }
    """
    if not raw_matches:
        return pd.DataFrame()

    records = []
    for match in raw_matches:
        try:
            team1 = match.get("batting_first_team", "")
            team2 = match.get("batting_second_team", "")
            team1_runs = int(match.get("batting_first_runs", 0))
            team1_wickets = int(match.get("batting_first_wickets", 0))
            team2_runs = int(match.get("batting_second_runs", 0))
            team2_wickets = int(match.get("batting_second_wickets", 0))

            if not team1 or not team2 or team1_runs == 0 or team2_runs == 0:
                continue

            # Determine result
            if team1_runs > team2_runs:
                result = "team1_win"
                margin = team1_runs - team2_runs
                margin_type = "runs"
            else:
                result = "team2_win"
                margin = 10 - team2_wickets  # Wickets remaining
                margin_type = "wickets"

            records.append({
                "match_id": match.get("match_id", ""),
                "date": match.get("date", ""),
                "batting_first_team": team1,
                "batting_second_team": team2,
                "team1_runs": team1_runs,
                "team1_wickets": team1_wickets,
                "team2_runs": team2_runs,
                "team2_wickets": team2_wickets,
                "team1_overs": float(match.get("overs", 20.0)),
                "result": result,  # "team1_win" or "team2_win"
                "margin": margin,
                "margin_type": margin_type,
                "venue": match.get("venue", ""),
                "toss_winner": match.get("toss_winner", ""),
                "toss_result": match.get("toss_decision", ""),
                "season": match.get("season", "2026"),
            })
        except (ValueError, TypeError):
            continue

    df = pd.DataFrame(records)
    if not df.empty:
        df["date"] = pd.to_datetime(df["date"], errors="coerce")
        df = df.sort_values("date").reset_index(drop=True)

    return df


def compute_team_stats(df: pd.DataFrame, team_name: str) -> dict:
    """
    Compute cricket team statistics

    Calculates:
    - Matches played, wins, losses
    - Runs scored, wickets lost (batting)
    - Runs conceded, wickets taken (bowling)
    - Strike rate, economy rate
    """
    if df.empty:
        return _empty_team_stats(team_name)

    # Matches where team batted first
    batting_first = df[df["batting_first_team"] == team_name]
    # Matches where team batted second
    batting_second = df[df["batting_second_team"] == team_name]

    total_matches = len(batting_first) + len(batting_second)
    if total_matches == 0:
        return _empty_team_stats(team_name)

    # Wins
    wins = (
        len(batting_first[batting_first["result"] == "team1_win"]) +
        len(batting_second[batting_second["result"] == "team2_win"])
    )

    # Batting Stats
    runs_scored = (
        int(batting_first["team1_runs"].sum()) +
        int(batting_second["team2_runs"].sum())
    )
    wickets_lost = (
        int(batting_first["team1_wickets"].sum()) +
        int(batting_second["team2_wickets"].sum())
    )

    # Bowling Stats
    runs_conceded = (
        int(batting_first["team2_runs"].sum()) +
        int(batting_second["team1_runs"].sum())
    )
    wickets_taken = (
        int(batting_first["team2_wickets"].sum()) +
        int(batting_second["team1_wickets"].sum())
    )

    # Calculate rates
    strike_rate = (runs_scored / (total_matches * 120)) * 100 if total_matches > 0 else 0
    economy_rate = (runs_conceded / (total_matches * 20)) if total_matches > 0 else 0

    return {
        "team": team_name,
        "matches_played": total_matches,
        "wins": int(wins),
        "losses": total_matches - wins,
        "win_percentage": round((wins / total_matches) * 100, 1) if total_matches > 0 else 0,
        "runs_scored": runs_scored,
        "runs_conceded": runs_conceded,
        "runs_difference": runs_scored - runs_conceded,
        "avg_runs_scored": round(runs_scored / total_matches, 2) if total_matches > 0 else 0,
        "avg_runs_conceded": round(runs_conceded / total_matches, 2) if total_matches > 0 else 0,
        "wickets_lost": wickets_lost,
        "wickets_taken": wickets_taken,
        "avg_wickets_lost": round(wickets_lost / total_matches, 2) if total_matches > 0 else 0,
        "avg_wickets_taken": round(wickets_taken / total_matches, 2) if total_matches > 0 else 0,
        "strike_rate": round(strike_rate, 2),
        "economy_rate": round(economy_rate, 2),
        "points": int(wins * 2),  # 2 points per win in IPL
    }


def _empty_team_stats(team_name: str) -> dict:
    """Return empty stats dictionary for team"""
    return {
        "team": team_name,
        "matches_played": 0,
        "wins": 0,
        "losses": 0,
        "win_percentage": 0,
        "runs_scored": 0,
        "runs_conceded": 0,
        "runs_difference": 0,
        "avg_runs_scored": 0,
        "avg_runs_conceded": 0,
        "wickets_lost": 0,
        "wickets_taken": 0,
        "avg_wickets_lost": 0,
        "avg_wickets_taken": 0,
        "strike_rate": 0,
        "economy_rate": 0,
        "points": 0,
    }


def compute_head_to_head(df: pd.DataFrame, team1: str, team2: str) -> dict:
    """Compute head-to-head statistics between two IPL teams"""
    h2h = df[
        ((df["batting_first_team"] == team1) & (df["batting_second_team"] == team2)) |
        ((df["batting_first_team"] == team2) & (df["batting_second_team"] == team1))
    ].copy()

    total = len(h2h)
    if total == 0:
        return {
            "team1": team1,
            "team2": team2,
            "total_matches": 0,
            "team1_wins": 0,
            "team2_wins": 0,
            "team1_runs": 0,
            "team2_runs": 0,
            "matches": [],
        }

    team1_wins = team2_wins = 0
    team1_runs = team2_runs = 0

    for _, row in h2h.iterrows():
        if row["batting_first_team"] == team1:
            team1_runs += row["team1_runs"]
            team2_runs += row["team2_runs"]
            if row["result"] == "team1_win":
                team1_wins += 1
            else:
                team2_wins += 1
        else:
            team1_runs += row["team2_runs"]
            team2_runs += row["team1_runs"]
            if row["result"] == "team1_win":
                team2_wins += 1
            else:
                team1_wins += 1

    matches = []
    for _, row in h2h.tail(10).iterrows():
        matches.append({
            "date": str(row["date"].date()) if pd.notna(row["date"]) else "",
            "team1": row["batting_first_team"],
            "team2": row["batting_second_team"],
            "team1_runs": int(row["team1_runs"]),
            "team2_runs": int(row["team2_runs"]),
            "winner": team1 if (row["batting_first_team"] == team1 and row["result"] == "team1_win") or (row["batting_second_team"] == team1 and row["result"] == "team2_win") else team2,
        })

    return {
        "team1": team1,
        "team2": team2,
        "total_matches": total,
        "team1_wins": int(team1_wins),
        "team2_wins": int(team2_wins),
        "team1_runs": int(team1_runs),
        "team2_runs": int(team2_runs),
        "matches": matches,
    }


def build_cricket_features(df: pd.DataFrame) -> pd.DataFrame:
    """Build features for ML model"""
    if df.empty:
        return df

    teams = list(set(df["batting_first_team"].tolist() + df["batting_second_team"].tolist()))
    team_stats = {}
    for team in teams:
        team_stats[team] = compute_team_stats(df, team)

    features = []
    for _, row in df.iterrows():
        team1 = row["batting_first_team"]
        team2 = row["batting_second_team"]
        t1_stats = team_stats.get(team1, _empty_team_stats(team1))
        t2_stats = team_stats.get(team2, _empty_team_stats(team2))

        features.append({
            "team1_avg_runs": t1_stats["avg_runs_scored"],
            "team1_avg_runs_conceded": t1_stats["avg_runs_conceded"],
            "team1_wickets_lost": t1_stats["avg_wickets_lost"],
            "team1_wickets_taken": t1_stats["avg_wickets_taken"],
            "team1_strike_rate": t1_stats["strike_rate"],
            "team1_economy_rate": t1_stats["economy_rate"],
            "team1_win_percentage": t1_stats["win_percentage"],
            "team2_avg_runs": t2_stats["avg_runs_scored"],
            "team2_avg_runs_conceded": t2_stats["avg_runs_conceded"],
            "team2_wickets_lost": t2_stats["avg_wickets_lost"],
            "team2_wickets_taken": t2_stats["avg_wickets_taken"],
            "team2_strike_rate": t2_stats["strike_rate"],
            "team2_economy_rate": t2_stats["economy_rate"],
            "team2_win_percentage": t2_stats["win_percentage"],
            "result": row["result"],
        })

    return pd.DataFrame(features)


def save_cricket_matches(df: pd.DataFrame, filename: str = "ipl_matches.csv") -> int:
    """Save cricket matches to CSV"""
    filepath = settings.data_path / filename
    if filepath.exists():
        existing = pd.read_csv(filepath)
        existing["date"] = pd.to_datetime(existing["date"], errors="coerce")
        combined = pd.concat([existing, df], ignore_index=True)
        combined = combined.drop_duplicates(subset=["match_id"], keep="last")
        combined = combined.sort_values("date").reset_index(drop=True)
        combined.to_csv(filepath, index=False)
        return len(combined)
    else:
        df.to_csv(filepath, index=False)
        return len(df)


def load_cricket_matches(filename: str = "ipl_matches.csv") -> pd.DataFrame:
    """Load cricket matches from CSV"""
    filepath = settings.data_path / filename
    if filepath.exists():
        df = pd.read_csv(filepath)
        df["date"] = pd.to_datetime(df["date"], errors="coerce")
        return df
    return pd.DataFrame()


def get_all_ipl_teams(df: pd.DataFrame) -> list[str]:
    """Get all IPL teams from data"""
    if df.empty:
        return []
    teams = set(df["batting_first_team"].tolist() + df["batting_second_team"].tolist())
    return sorted(list(teams))


def get_recent_cricket_matches(df: pd.DataFrame, limit: int = 20) -> list[dict]:
    """Get recent cricket matches"""
    if df.empty:
        return []

    recent = df.sort_values("date", ascending=False).head(limit)
    records = []
    for _, row in recent.iterrows():
        records.append({
            "match_id": str(row.get("match_id", "")),
            "date": str(row["date"].date()) if pd.notna(row["date"]) else "",
            "batting_first_team": row["batting_first_team"],
            "batting_second_team": row["batting_second_team"],
            "team1_runs": int(row["team1_runs"]),
            "team1_wickets": int(row["team1_wickets"]),
            "team2_runs": int(row["team2_runs"]),
            "team2_wickets": int(row["team2_wickets"]),
            "result": row["result"],
            "margin": int(row.get("margin", 0)),
            "margin_type": str(row.get("margin_type", "")),
            "venue": str(row.get("venue", "")),
        })
    return records


def get_team_performance_trend(df: pd.DataFrame, team_name: str) -> list[dict]:
    """Get cricket team performance trend"""
    batting_first = df[df["batting_first_team"] == team_name][["date", "team1_runs", "team1_wickets", "result"]].copy()
    batting_first = batting_first.rename(columns={"team1_runs": "runs_scored", "team1_wickets": "wickets_lost"})
    batting_first["points"] = batting_first["result"].map({"team1_win": 2, "team2_win": 0})

    batting_second = df[df["batting_second_team"] == team_name][["date", "team2_runs", "team2_wickets", "result"]].copy()
    batting_second = batting_second.rename(columns={"team2_runs": "runs_scored", "team2_wickets": "wickets_lost"})
    batting_second["points"] = batting_second["result"].map({"team1_win": 0, "team2_win": 2})

    combined = pd.concat([batting_first, batting_second]).sort_values("date").reset_index(drop=True)
    if combined.empty:
        return []

    combined["cumulative_points"] = combined["points"].cumsum()
    combined["cumulative_runs"] = combined["runs_scored"].cumsum()
    combined["match_number"] = range(1, len(combined) + 1)

    trend = []
    for _, row in combined.iterrows():
        trend.append({
            "date": str(row["date"].date()) if pd.notna(row["date"]) else "",
            "match_number": int(row["match_number"]),
            "runs_scored": int(row["runs_scored"]),
            "wickets_lost": int(row["wickets_lost"]),
            "points": int(row["points"]),
            "cumulative_points": int(row["cumulative_points"]),
            "cumulative_runs": int(row["cumulative_runs"]),
        })
    return trend
