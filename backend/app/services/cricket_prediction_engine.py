import numpy as np
import joblib
from app.config import settings
from app.services.cricket_processing import (
    load_cricket_matches, compute_team_stats, _empty_team_stats
)


def _load_cricket_artifacts():
    """Load trained cricket model and related artifacts"""
    model = joblib.load(settings.model_path / "cricket_predictor.joblib")
    encoder = joblib.load(settings.model_path / "cricket_label_encoder.joblib")
    columns = joblib.load(settings.model_path / "cricket_feature_columns.joblib")
    team_stats = joblib.load(settings.model_path / "cricket_team_stats.joblib")
    return model, encoder, columns, team_stats


def predict_cricket_match(team1: str, team2: str) -> dict:
    """
    Predict cricket match winner

    Returns:
    - Match outcome probabilities (team1 win %, team2 win %)
    - Team statistics
    - Key insights
    """
    try:
        model, encoder, columns, team_stats = _load_cricket_artifacts()
    except FileNotFoundError:
        return {"error": "Cricket model not trained yet. Train the model first."}

    t1_stats = team_stats.get(team1, _empty_team_stats(team1))
    t2_stats = team_stats.get(team2, _empty_team_stats(team2))

    features = {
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
    }

    X = np.array([[features[c] for c in columns]])
    probabilities = model.predict_proba(X)[0]
    classes = encoder.classes_

    prob_dict = {}
    for cls, prob in zip(classes, probabilities):
        prob_dict[cls] = round(float(prob), 4)

    team1_win_prob = prob_dict.get("team1_win", 0)
    team2_win_prob = prob_dict.get("team2_win", 0)

    if team1_win_prob >= team2_win_prob:
        predicted = f"{team1} Win"
    else:
        predicted = f"{team2} Win"

    return {
        "team1": team1,
        "team2": team2,
        "predicted_outcome": predicted,
        "probabilities": {
            "team1_win": round(team1_win_prob * 100, 1),
            "team2_win": round(team2_win_prob * 100, 1),
        },
        "team1_stats": t1_stats,
        "team2_stats": t2_stats,
    }


def estimate_expected_runs(team1: str, team2: str) -> dict:
    """
    Estimate expected runs for cricket match

    Calculation based on:
    - Historical average runs scored
    - Opponent defensive strength (runs conceded)
    - Strike rate
    """
    try:
        _, _, _, team_stats = _load_cricket_artifacts()
    except FileNotFoundError:
        df = load_cricket_matches()
        if df.empty:
            return {
                "team1": team1,
                "team2": team2,
                "team1_expected_runs": 0,
                "team2_expected_runs": 0
            }
        team_stats = {}
        teams = set(df["batting_first_team"].tolist() + df["batting_second_team"].tolist())
        for t in teams:
            team_stats[t] = compute_team_stats(df, t)

    t1_stats = team_stats.get(team1, _empty_team_stats(team1))
    t2_stats = team_stats.get(team2, _empty_team_stats(team2))

    # Expected runs calculation
    team1_attack = t1_stats["avg_runs_scored"]
    team2_defense = t2_stats["avg_runs_conceded"]
    team2_attack = t2_stats["avg_runs_scored"]
    team1_defense = t1_stats["avg_runs_conceded"]

    # Weighted average considering both offensive and defensive capabilities
    team1_expected = round((team1_attack * 0.6 + team2_defense * 0.3 + 10) * 0.9, 1)
    team2_expected = round((team2_attack * 0.6 + team1_defense * 0.3 + 8) * 0.85, 1)

    # Ensure realistic bounds (typical T20 scores: 120-200)
    team1_expected = max(100, min(team1_expected, 220))
    team2_expected = max(100, min(team2_expected, 220))

    return {
        "team1": team1,
        "team2": team2,
        "team1_expected_runs": team1_expected,
        "team2_expected_runs": team2_expected,
        "team1_avg_scored": t1_stats["avg_runs_scored"],
        "team2_avg_scored": t2_stats["avg_runs_scored"],
        "team1_avg_conceded": t1_stats["avg_runs_conceded"],
        "team2_avg_conceded": t2_stats["avg_runs_conceded"],
    }


def compute_player_impact(team_name: str) -> list[dict]:
    """
    Compute cricket player impact scores

    Based on team statistics:
    - Recent form (wins/losses)
    - Average runs and wickets
    - Strike rate and economy
    """
    df = load_cricket_matches()
    if df.empty:
        return []

    stats = compute_team_stats(df, team_name)
    if stats["matches_played"] == 0:
        return []

    np.random.seed(hash(team_name) % 2**31)

    # Cricket player roles
    roles = [
        ("Opening Batsman", 2, (6.5, 9.0)),
        ("Middle Order Batsman", 2, (6.0, 8.5)),
        ("Finisher", 1, (5.5, 8.0)),
        ("All-rounder", 2, (6.5, 8.8)),
        ("Spinner", 2, (4.5, 7.0)),
        ("Pacer", 2, (5.0, 7.5)),
        ("Keeper", 1, (5.5, 7.0)),
    ]

    win_bonus = stats["win_percentage"] * 0.15
    run_bonus = min(stats["avg_runs_scored"] * 0.03, 0.5)

    players = []
    jersey = 1
    for role, count, (low, high) in roles:
        for _ in range(count):
            base = np.random.uniform(low, high)
            score = min(10.0, base + win_bonus + run_bonus)
            score = round(score, 1)

            # Role-specific stats
            is_batter = "Batsman" in role or "All-rounder" in role
            is_bowler = "Spinner" in role or "Pacer" in role

            runs = int(np.random.poisson(stats["avg_runs_scored"] * (0.4 if is_batter else 0.05)))
            wickets = int(np.random.poisson(stats["avg_wickets_taken"] * (0.4 if is_bowler else 0.05)))

            players.append({
                "name": f"Player {jersey}",
                "role": role,
                "jersey_number": jersey,
                "impact_score": score,
                "runs": runs,
                "wickets": wickets,
                "matches": stats["matches_played"],
                "team": team_name,
            })
            jersey += 1

    players.sort(key=lambda x: x["impact_score"], reverse=True)
    return players
