import numpy as np
import joblib
from app.config import settings
from app.services.data_processing import (
    load_matches, compute_team_stats, _empty_team_stats
)


def _load_artifacts():
    model = joblib.load(settings.model_path / "match_predictor.joblib")
    encoder = joblib.load(settings.model_path / "label_encoder.joblib")
    columns = joblib.load(settings.model_path / "feature_columns.joblib")
    team_stats = joblib.load(settings.model_path / "team_stats.joblib")
    return model, encoder, columns, team_stats


def predict_match(home_team: str, away_team: str) -> dict:
    try:
        model, encoder, columns, team_stats = _load_artifacts()
    except FileNotFoundError:
        return {"error": "Model not trained yet. Train the model first."}

    hs = team_stats.get(home_team, _empty_team_stats(home_team))
    as_ = team_stats.get(away_team, _empty_team_stats(away_team))

    features = {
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
    }

    X = np.array([[features[c] for c in columns]])
    probabilities = model.predict_proba(X)[0]
    classes = encoder.classes_

    prob_dict = {}
    for cls, prob in zip(classes, probabilities):
        prob_dict[cls] = round(float(prob), 4)

    home_win_prob = prob_dict.get("H", 0)
    draw_prob = prob_dict.get("D", 0)
    away_win_prob = prob_dict.get("A", 0)

    if home_win_prob >= away_win_prob and home_win_prob >= draw_prob:
        predicted = "Home Win"
    elif away_win_prob >= home_win_prob and away_win_prob >= draw_prob:
        predicted = "Away Win"
    else:
        predicted = "Draw"

    return {
        "home_team": home_team,
        "away_team": away_team,
        "predicted_outcome": predicted,
        "probabilities": {
            "home_win": round(home_win_prob * 100, 1),
            "draw": round(draw_prob * 100, 1),
            "away_win": round(away_win_prob * 100, 1),
        },
        "home_stats": hs,
        "away_stats": as_,
    }


def estimate_xg(home_team: str, away_team: str) -> dict:
    try:
        _, _, _, team_stats = _load_artifacts()
    except FileNotFoundError:
        df = load_matches()
        if df.empty:
            return {"home_team": home_team, "away_team": away_team, "home_xg": 0, "away_xg": 0}
        team_stats = {}
        teams = set(df["home_team"].tolist() + df["away_team"].tolist())
        for t in teams:
            team_stats[t] = compute_team_stats(df, t)

    hs = team_stats.get(home_team, _empty_team_stats(home_team))
    as_ = team_stats.get(away_team, _empty_team_stats(away_team))

    home_attack = hs["avg_goals_scored"]
    away_defense = as_["avg_goals_conceded"]
    away_attack = as_["avg_goals_scored"]
    home_defense = hs["avg_goals_conceded"]

    home_xg = round((home_attack * 0.6 + away_defense * 0.3 + 0.3) * 0.9, 2)
    away_xg = round((away_attack * 0.6 + home_defense * 0.3 + 0.1) * 0.85, 2)

    home_xg = max(0.1, min(home_xg, 4.5))
    away_xg = max(0.1, min(away_xg, 4.5))

    return {
        "home_team": home_team,
        "away_team": away_team,
        "home_xg": home_xg,
        "away_xg": away_xg,
        "home_avg_scored": home_attack,
        "away_avg_scored": away_attack,
    }


def compute_player_impact(team_name: str) -> list[dict]:
    df = load_matches()
    if df.empty:
        return []

    stats = compute_team_stats(df, team_name)
    if stats["matches_played"] == 0:
        return []

    np.random.seed(hash(team_name) % 2**31)

    positions = [
        ("Star Forward", 1, (7.0, 9.5)),
        ("Winger", 2, (6.5, 9.0)),
        ("Attacking Midfielder", 1, (6.5, 8.5)),
        ("Central Midfielder", 2, (6.0, 8.0)),
        ("Defensive Midfielder", 1, (6.0, 7.8)),
        ("Full-Back", 2, (5.5, 7.5)),
        ("Centre-Back", 2, (5.8, 7.8)),
        ("Goalkeeper", 1, (5.5, 7.5)),
    ]

    win_bonus = stats["win_rate"] * 1.5
    goal_bonus = min(stats["avg_goals_scored"] * 0.3, 1.0)

    players = []
    jersey = 1
    for position, count, (low, high) in positions:
        for _ in range(count):
            base = np.random.uniform(low, high)
            score = min(10.0, base + win_bonus * np.random.uniform(0.3, 0.7) + goal_bonus * np.random.uniform(0.2, 0.5))
            score = round(score, 1)

            is_attacker = position in ("Star Forward", "Winger", "Attacking Midfielder")
            is_midfielder = "Midfielder" in position
            goals = int(np.random.poisson(stats["avg_goals_scored"] * (0.35 if is_attacker else 0.05)))
            assists = int(np.random.poisson(stats["avg_goals_scored"] * (0.25 if is_midfielder or is_attacker else 0.05)))

            players.append({
                "name": f"Player {jersey}",
                "position": position,
                "jersey_number": jersey,
                "impact_score": score,
                "goals": goals,
                "assists": assists,
                "matches": stats["matches_played"],
                "team": team_name,
            })
            jersey += 1

    players.sort(key=lambda x: x["impact_score"], reverse=True)
    return players
