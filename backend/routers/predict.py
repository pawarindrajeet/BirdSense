import uuid
import shutil
import logging
from pathlib import Path

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Query
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import get_current_user, get_optional_user
from core.config import get_settings
from models.bird import Bird, Prediction
from models.user import User
from schemas import PredictionOut, PredictionListItem
from ml.predictor import predictor

settings = get_settings()
router = APIRouter(prefix="/predict", tags=["Predictions"])
logger = logging.getLogger(__name__)

@router.post("", response_model=PredictionOut, status_code=201)
async def predict_bird(
    audio: UploadFile = File(..., description="Audio file (MP3/WAV/OGG/FLAC)"),
    db:    Session     = Depends(get_db),
    current_user: User = Depends(get_optional_user),
):
    """Upload an audio file and get a bird species prediction."""

    # ── Validate file type ────────────────────────────────────────────────
    allowed = settings.ALLOWED_AUDIO_TYPES.split(",")
    if audio.content_type not in allowed:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type: {audio.content_type}. Allowed: MP3, WAV, OGG, FLAC",
        )

    # ── Validate size ─────────────────────────────────────────────────────
    contents = await audio.read()
    size_mb = len(contents) / (1024 * 1024)
    if size_mb > settings.MAX_AUDIO_SIZE_MB:
        raise HTTPException(
            status_code=413,
            detail=f"File too large: {size_mb:.1f} MB. Maximum is {settings.MAX_AUDIO_SIZE_MB} MB",
        )

    # ── Save file ─────────────────────────────────────────────────────────
    ext = Path(audio.filename).suffix or ".wav"
    filename = f"{uuid.uuid4().hex}{ext}"
    
    # Ensure the upload directory exists before saving
    settings.upload_path.mkdir(parents=True, exist_ok=True)
    save_path = settings.upload_path / filename

    with open(save_path, "wb") as f:
        f.write(contents)

    # ── Run ML prediction ─────────────────────────────────────────────────
    try:
        result = predictor.predict(str(save_path))
        
        # ── SMART CONFIDENCE THRESHOLD ────────────────────────────────────
        # If the AI is less than 75% confident, it's likely a human whistle, 
        # background noise, or an out-of-distribution sound.
        if result.get("confidence", 0) < 75.0:
            result["recognized"] = False
            result["bird_name"] = "Unrecognized"
            
    except ValueError as e:
        save_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        # Catch module errors (like pkg_resources) and clean up the file
        logger.error(f"Prediction error: {e}")
        save_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Could not process audio: {str(e)}")

    # ── Look up bird in DB ────────────────────────────────────────────────
    bird_obj = None
    if result.get("recognized"):
        bird_obj = (
            db.query(Bird)
            .filter(Bird.name.ilike(result["bird_name"]))
            .first()
        )

    # ── Persist prediction log ────────────────────────────────────────────
    pred = Prediction(
        user_id=current_user.id if current_user else None,
        bird_id=bird_obj.id if bird_obj else None,
        bird_name=result["bird_name"],
        confidence=result["confidence"],
        recognized=result.get("recognized", False),
        audio_file=filename,
        top_predictions=result.get("top_predictions"),
    )
    db.add(pred)
    db.commit()
    db.refresh(pred)

    # Attach full bird object for response
    pred.bird = bird_obj
    return pred


@router.get("/history", response_model=list[PredictionListItem])
def get_history(
    skip:  int = Query(0, ge=0),
    limit: int = Query(20, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns the logged-in user's prediction history."""
    return (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{prediction_id}", response_model=PredictionOut)
def get_prediction(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pred = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
    if pred.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return pred