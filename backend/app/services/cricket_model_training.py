import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from sklearn.preprocessing import LabelEncoder
import joblib
from app.config import settings
from app.services.cricket_processing import load_cricket_matches, build_cricket_features, compute_team_stats


def train_cricket_model() -> dict:
    """
    Train cricket match prediction model

    Predicts: Which team will win (team1_win or team2_win)
    Based on: Cricket metrics (runs, wickets, strike rate, economy rate, etc.)
    """
    df = load_cricket_matches()
    if df.empty or len(df) < 10:
        return {
            "success": False,
            "error": "Not enough cricket match data. Fetch more matches first.",
            "total_matches": len(df)
        }

    feature_df = build_cricket_features(df)
    if feature_df.empty:
        return {"success": False, "error": "Could not build features from cricket data."}

    X = feature_df.drop(columns=["result"])
    y = feature_df["result"]

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    report = classification_report(
        y_test, y_pred,
        target_names=label_encoder.classes_,
        output_dict=True,
    )

    feature_importance = dict(zip(X.columns.tolist(), model.feature_importances_.tolist()))

    joblib.dump(model, settings.model_path / "cricket_predictor.joblib")
    joblib.dump(label_encoder, settings.model_path / "cricket_label_encoder.joblib")
    joblib.dump(X.columns.tolist(), settings.model_path / "cricket_feature_columns.joblib")

    teams = list(set(df["batting_first_team"].tolist() + df["batting_second_team"].tolist()))
    team_stats = {}
    for team in teams:
        team_stats[team] = compute_team_stats(df, team)
    joblib.dump(team_stats, settings.model_path / "cricket_team_stats.joblib")

    return {
        "success": True,
        "accuracy": round(accuracy, 4),
        "total_matches": len(df),
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "classification_report": report,
        "feature_importance": feature_importance,
    }


def is_cricket_model_trained() -> bool:
    """Check if cricket model is trained"""
    return (settings.model_path / "cricket_predictor.joblib").exists()


def get_cricket_model_info() -> dict:
    """Get cricket model info"""
    if not is_cricket_model_trained():
        return {"trained": False}

    import os
    model_file = settings.model_path / "cricket_predictor.joblib"
    stat = os.stat(model_file)
    return {
        "trained": True,
        "model_file": str(model_file),
        "model_size_kb": round(stat.st_size / 1024, 1),
    }
