"""
model/train.py
────────────────
Train the bird sound classifier.

Usage:
    python model/train.py --data_dir data/audio --output_dir backend/model/

Expected data directory structure:
    data/audio/
        Indian Peafowl/
            sample1.wav
            sample2.wav
            ...
        Common Kingfisher/
            ...

The script:
1. Walks the data directory
2. Extracts features from every audio file
3. Trains an SVM (RBF kernel) with StandardScaler
4. Saves: bird_classifier.joblib, scaler.joblib, label_encoder.joblib
5. Prints a classification report
"""

import sys
import argparse
import logging
from pathlib import Path

import numpy as np
import joblib
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, accuracy_score

# Allow running from project root
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from ml.predictor import extract_features  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger("train")

SUPPORTED_EXTS = {".wav", ".mp3", ".ogg", ".flac"}


def load_dataset(data_dir: str):
    data_path = Path(data_dir)
    if not data_path.exists():
        raise FileNotFoundError(f"Data directory not found: {data_dir}")

    X, y = [], []
    species = sorted([d.name for d in data_path.iterdir() if d.is_dir()])
    logger.info("Found %d species: %s", len(species), species)

    for sp in species:
        sp_dir = data_path / sp
        files = [f for f in sp_dir.iterdir() if f.suffix.lower() in SUPPORTED_EXTS]
        logger.info("  %-30s — %d samples", sp, len(files))

        for fp in files:
            try:
                feats = extract_features(str(fp))
                X.append(feats)
                y.append(sp)
            except Exception as e:
                logger.warning("  Skipping %s: %s", fp.name, e)

    return np.array(X), np.array(y)


def train(data_dir: str, output_dir: str):
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    logger.info("Loading dataset from %s ...", data_dir)
    X, y = load_dataset(data_dir)
    logger.info("Total samples: %d  |  Features: %d", len(X), X.shape[1] if len(X) > 0 else 0)

    if len(X) == 0:
        raise ValueError("No valid audio samples found. Check data directory structure.")

    # Encode labels
    le = LabelEncoder()
    y_enc = le.fit_transform(y)

    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # ── Safe Splitting Logic ──────────────────────────────────────────────
    # Prevent crashes if a user provides very few audio samples per class
    _, class_counts = np.unique(y_enc, return_counts=True)
    min_samples = np.min(class_counts)

    stratify_param = y_enc if min_samples >= 2 else None
    if stratify_param is None:
        logger.warning("Some classes have fewer than 2 samples. Disabling stratified split to prevent crash.")

    # Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_enc, test_size=0.2, stratify=stratify_param, random_state=42
    )

    # Train SVM
    logger.info("Training SVM classifier ...")
    model = SVC(
        kernel="rbf",
        C=10.0,
        gamma="scale",
        probability=True,
        class_weight="balanced",
        random_state=42,
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    logger.info("\nTest accuracy: %.2f%%", acc * 100)
    
    # Only print classification report if we have enough test data
    if len(y_test) > 0:
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred, target_names=le.classes_, labels=np.unique(y_pred)))

    # Cross-validation (Adjust folds based on dataset size)
    cv_folds = min(5, min_samples)
    if cv_folds >= 2:
        cv_scores = cross_val_score(model, X_scaled, y_enc, cv=cv_folds)
        logger.info("%d-fold CV accuracy: %.2f%% ± %.2f%%", cv_folds, cv_scores.mean() * 100, cv_scores.std() * 100)
    else:
        logger.warning("Skipping Cross-Validation: Not enough samples per class.")

    # Save artifacts
    model_path = output_path / "bird_classifier.joblib"
    scaler_path = output_path / "scaler.joblib"
    le_path     = output_path / "label_encoder.joblib"

    joblib.dump(model,  model_path)
    joblib.dump(scaler, scaler_path)
    joblib.dump(le,     le_path)

    logger.info("\n✅ Model saved to:  %s", model_path)
    logger.info("✅ Scaler saved to: %s", scaler_path)
    logger.info("✅ Labels saved to: %s", le_path)
    logger.info("Classes: %s", list(le.classes_))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train BirdSense classifier")
    parser.add_argument("--data_dir",   default="data/audio",   help="Path to labeled audio dataset")
    parser.add_argument("--output_dir", default="backend/model/", help="Where to save model files")
    args = parser.parse_args()
    train(args.data_dir, args.output_dir)