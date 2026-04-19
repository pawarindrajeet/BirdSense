import uuid
from pathlib import Path

from fastapi import (
    APIRouter, Depends, HTTPException, UploadFile, File,
    Query, status
)
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import get_current_admin, get_optional_user
from core.config import get_settings
from models.bird import Bird
from schemas import BirdCreate, BirdUpdate, BirdOut, BirdListItem

settings = get_settings()
router = APIRouter(prefix="/birds", tags=["Birds"])


@router.get("", response_model=list[BirdListItem])
def list_birds(
    q:      str = Query(None, description="Search by name or scientific name"),
    region: str = Query(None),
    type:   str = Query(None),
    skip:   int = Query(0,   ge=0),
    limit:  int = Query(40,  le=200),
    db: Session = Depends(get_db),
):
    qs = db.query(Bird).filter(Bird.is_active == True)
    if q:
        like = f"%{q}%"
        qs = qs.filter(
            Bird.name.ilike(like) | Bird.scientific_name.ilike(like)
        )
    if region:
        qs = qs.filter(Bird.region.ilike(f"%{region}%"))
    if type:
        qs = qs.filter(Bird.type.ilike(f"%{type}%"))
    return qs.order_by(Bird.name).offset(skip).limit(limit).all()


@router.get("/search", response_model=list[BirdListItem])
def search_birds(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    like = f"%{q}%"
    return (
        db.query(Bird)
        .filter(
            Bird.is_active == True,
            Bird.name.ilike(like) | Bird.scientific_name.ilike(like)
        )
        .limit(20)
        .all()
    )


@router.get("/{bird_id}", response_model=BirdOut)
def get_bird(bird_id: int, db: Session = Depends(get_db)):
    bird = db.query(Bird).filter(Bird.id == bird_id, Bird.is_active == True).first()
    if not bird:
        raise HTTPException(status_code=404, detail="Bird not found")
    return bird


@router.post("", response_model=BirdOut, status_code=201)
def create_bird(
    body: BirdCreate,
    db:   Session = Depends(get_db),
    _:    None = Depends(get_current_admin),
):
    if db.query(Bird).filter(Bird.name.ilike(body.name)).first():
        raise HTTPException(status_code=409, detail="Bird with this name already exists")
    bird = Bird(**body.model_dump())
    db.add(bird)
    db.commit()
    db.refresh(bird)
    return bird


@router.put("/{bird_id}", response_model=BirdOut)
def update_bird(
    bird_id: int,
    body:    BirdUpdate,
    db:      Session = Depends(get_db),
    _:       None = Depends(get_current_admin),
):
    bird = db.query(Bird).filter(Bird.id == bird_id).first()
    if not bird:
        raise HTTPException(status_code=404, detail="Bird not found")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(bird, k, v)
    db.commit()
    db.refresh(bird)
    return bird


@router.delete("/{bird_id}", status_code=204)
def delete_bird(
    bird_id: int,
    db:      Session = Depends(get_db),
    _:       None = Depends(get_current_admin),
):
    bird = db.query(Bird).filter(Bird.id == bird_id).first()
    if not bird:
        raise HTTPException(status_code=404, detail="Bird not found")
    bird.is_active = False   # soft delete
    db.commit()


@router.post("/{bird_id}/image", response_model=BirdOut)
async def upload_bird_image(
    bird_id: int,
    image:   UploadFile = File(...),
    db:      Session = Depends(get_db),
    _:       None = Depends(get_current_admin),
):
    bird = db.query(Bird).filter(Bird.id == bird_id).first()
    if not bird:
        raise HTTPException(status_code=404, detail="Bird not found")

    allowed_types = {"image/jpeg", "image/png", "image/webp"}
    if image.content_type not in allowed_types:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG, WEBP images allowed")

    ext = Path(image.filename).suffix or ".jpg"
    filename = f"bird_{bird_id}_{uuid.uuid4().hex[:8]}{ext}"
    img_path = settings.upload_path / "images" / filename
    img_path.parent.mkdir(parents=True, exist_ok=True)

    contents = await image.read()
    with open(img_path, "wb") as f:
        f.write(contents)

    bird.image_url = f"/uploads/images/{filename}"
    db.commit()
    db.refresh(bird)
    return bird


@router.post("/{bird_id}/audio", response_model=BirdOut)
async def upload_bird_audio(
    bird_id: int,
    audio:   UploadFile = File(...),
    db:      Session = Depends(get_db),
    _:       None = Depends(get_current_admin),
):
    bird = db.query(Bird).filter(Bird.id == bird_id).first()
    if not bird:
        raise HTTPException(status_code=404, detail="Bird not found")

    ext = Path(audio.filename).suffix or ".wav"
    filename = f"bird_{bird_id}_{uuid.uuid4().hex[:8]}{ext}"
    audio_path = settings.upload_path / "audio" / filename
    audio_path.parent.mkdir(parents=True, exist_ok=True)

    contents = await audio.read()
    with open(audio_path, "wb") as f:
        f.write(contents)

    bird.audio_url = f"/uploads/audio/{filename}"
    db.commit()
    db.refresh(bird)
    return bird
