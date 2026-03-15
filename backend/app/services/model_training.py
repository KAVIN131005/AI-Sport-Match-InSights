import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from sklearn.preprocessing import LabelEncoder
import joblib
from app.config import settings
from app.services.data_processing import load_matches, build_features, compute_team_stats


def train_model() -> dict:
    df = load_matches()
    if df.empty or len(df) < 20:
        return {"success": False, "error": "Not enough match data. Fetch more matches first.", "total_matches": len(df)}

    feature_df = build_features(df)
    if feature_df.empty:
        return {"success": False, "error": "Could not build features from data."}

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

    joblib.dump(model, settings.model_path / "match_predictor.joblib")
    joblib.dump(label_encoder, settings.model_path / "label_encoder.joblib")
    joblib.dump(X.columns.tolist(), settings.model_path / "feature_columns.joblib")

    teams = list(set(df["home_team"].tolist() + df["away_team"].tolist()))
    team_stats = {}
    for team in teams:
        team_stats[team] = compute_team_stats(df, team)
    joblib.dump(team_stats, settings.model_path / "team_stats.joblib")

    return {
        "success": True,
        "accuracy": round(accuracy, 4),
        "total_matches": len(df),
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "classification_report": report,
        "feature_importance": feature_importance,
    }


def is_model_trained() -> bool:
    return (settings.model_path / "match_predictor.joblib").exists()


def get_model_info() -> dict:
    if not is_model_trained():
        return {"trained": False}
    import os
    model_file = settings.model_path / "match_predictor.joblib"
    stat = os.stat(model_file)
    return {
        "trained": True,
        "model_file": str(model_file),
        "model_size_kb": round(stat.st_size / 1024, 1),
    }
