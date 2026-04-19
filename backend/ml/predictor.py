"""
ml/predictor.py
────────────────
Core ML service: audio feature extraction (MFCC + chroma + spectral)
and bird species prediction via a trained scikit-learn pipeline.

The model is loaded once at startup and reused for all requests.
"""

import logging
import warnings
import numpy as np
from pathlib import Path
from typing import Optional

import librosa
import joblib

from core.config import get_settings

logger = logging.getLogger("birdsense.ml")
settings = get_settings()


# ── Feature extraction ───────────────────────────────────────────────────────

def extract_features(audio_path: str, sr: int = None) -> np.ndarray:
    """
    Extract a fixed-length feature vector from an audio file.

    Features extracted (all statistics: mean + std per band):
    - 40 MFCCs          → 80 values
    - 12 Chroma         → 24 values
    - 7 Spectral contrast → 14 values
    - 6 Tonnetz         → 12 values
    - Spectral centroid  → 2 values
    - Spectral rolloff   → 2 values
    - Zero-crossing rate → 2 values
    Total = 136-dimensional vector
    """
    sr = sr or settings.SAMPLE_RATE

    # Suppress librosa/audioread warnings for cleaner server logs
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        y, sr = librosa.load(audio_path, sr=sr, mono=True)

    # Trim silence
    y, _ = librosa.effects.trim(y, top_db=20)

    # SAFETY CHECK: If the audio was just pure silence, reject it safely
    if len(y) == 0:
        raise ValueError("Audio file contains only silence or is too quiet to analyze.")

    # Pad / truncate to 5 seconds
    target_len = sr * 5
    if len(y) < target_len:
        y = np.pad(y, (0, target_len - len(y)), mode="wrap")
    else:
        y = y[:target_len]

    features = []

    # MFCCs
    mfcc = librosa.feature.mfcc(
        y=y, sr=sr,
        n_mfcc=settings.N_MFCC,
        n_fft=settings.N_FFT,
        hop_length=settings.HOP_LENGTH,
    )
    features.extend(np.mean(mfcc, axis=1))
    features.extend(np.std(mfcc, axis=1))

    # Chroma
    chroma = librosa.feature.chroma_stft(y=y, sr=sr, hop_length=settings.HOP_LENGTH)
    features.extend(np.mean(chroma, axis=1))
    features.extend(np.std(chroma, axis=1))

    # Spectral contrast
    contrast = librosa.feature.spectral_contrast(y=y, sr=sr, hop_length=settings.HOP_LENGTH)
    features.extend(np.mean(contrast, axis=1))
    features.extend(np.std(contrast, axis=1))

    # Tonnetz
    tonnetz = librosa.feature.tonnetz(y=librosa.effects.harmonic(y), sr=sr)
    features.extend(np.mean(tonnetz, axis=1))
    features.extend(np.std(tonnetz, axis=1))

    # Spectral centroid
    centroid = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=settings.HOP_LENGTH)
    features.append(float(np.mean(centroid)))
    features.append(float(np.std(centroid)))

    # Spectral rolloff
    rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr, hop_length=settings.HOP_LENGTH)
    features.append(float(np.mean(rolloff)))
    features.append(float(np.std(rolloff)))

    # Zero-crossing rate
    zcr = librosa.feature.zero_crossing_rate(y=y, hop_length=settings.HOP_LENGTH)
    features.append(float(np.mean(zcr)))
    features.append(float(np.std(zcr)))

    return np.array(features, dtype=np.float32)


# ── Model loader (singleton) ─────────────────────────────────────────────────

class BirdPredictor:
    """Loads the trained pipeline once and exposes a predict() method."""

    def __init__(self):
        self._model        = None
        self._scaler       = None
        self._label_enc    = None
        self._loaded       = False

    def _load(self):
        mp = Path(settings.MODEL_PATH)
        sp = Path(settings.SCALER_PATH)
        lp = Path(settings.LABEL_ENCODER_PATH)

        if not mp.exists() or not sp.exists() or not lp.exists():
            logger.warning(
                "Trained model files not found at %s — "
                "run model/train.py to generate them. "
                "Predictions will return a demo response.",
                settings.MODEL_PATH,
            )
            self._loaded = False
            return

        self._model     = joblib.load(mp)
        self._scaler    = joblib.load(sp)
        self._label_enc = joblib.load(lp)
        self._loaded    = True
        logger.info("Bird classifier loaded from %s", mp)

    def load(self):
        if not self._loaded:
            self._load()

    def predict(self, audio_path: str) -> dict:
        """
        Returns:
        {
            "bird_name":       str,
            "confidence":      float (0-100),
            "recognized":      bool,
            "top_predictions": [ {"bird_name": str, "confidence": float}, ... ]
        }
        """
        try:
            features = extract_features(audio_path)
        except Exception as e:
            logger.error("Feature extraction failed: %s", e)
            raise ValueError(f"Could not process audio: {e}")

        if not self._loaded:
            return self._demo_response()

        # Scale
        X = self._scaler.transform(features.reshape(1, -1))

        # Predict
        proba = self._model.predict_proba(X)[0]
        top_idx = np.argsort(proba)[::-1][:5]

        top_preds = [
            {
                "bird_name":  self._label_enc.inverse_transform([i])[0],
                "confidence": round(float(proba[i]) * 100, 2),
            }
            for i in top_idx
        ]

        best = top_preds[0]
        recognized = best["confidence"] >= settings.CONFIDENCE_THRESHOLD * 100

        return {
            "bird_name":       best["bird_name"] if recognized else "Unrecognized Bird",
            "confidence":      best["confidence"],
            "recognized":      recognized,
            "top_predictions": top_preds,
        }

    @staticmethod
    def _demo_response() -> dict:
        """Returned when model files aren't found — useful during dev."""
        import random
        demo_birds = [
            "Indian Peafowl", "Common Kingfisher", "Red-vented Bulbul",
            "Indian Robin", "Rose-ringed Parakeet",
        ]
        conf = round(random.uniform(70, 97), 2)
        bird = random.choice(demo_birds)
        return {
            "bird_name":       bird,
            "confidence":      conf,
            "recognized":      True,
            "top_predictions": [
                {"bird_name": bird,              "confidence": conf},
                {"bird_name": "Indian Robin",    "confidence": round(conf * 0.6, 2)},
                {"bird_name": "Common Myna",     "confidence": round(conf * 0.3, 2)},
            ],
            "_demo": True,
        }


# Singleton instance used across the app
predictor = BirdPredictor()