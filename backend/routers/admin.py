from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from core.database import get_db
from core.security import get_current_admin
from models.user import User
from models.bird import Bird, Prediction
from schemas import AdminStats, UserOut, UserUpdateAdmin, PredictionListItem

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=AdminStats)
def get_stats(
    db: Session = Depends(get_db),
    _:  None = Depends(get_current_admin),
):
    total_birds       = db.query(Bird).filter(Bird.is_active == True).count()
    total_users       = db.query(User).filter(User.role == "user").count()
    total_predictions = db.query(Prediction).count()
    recognized_count  = db.query(Prediction).filter(Prediction.recognized == True).count()
    accuracy          = round(recognized_count / max(total_predictions, 1) * 100, 2)

    return AdminStats(
        total_birds=total_birds,
        total_users=total_users,
        total_predictions=total_predictions,
        recognized_count=recognized_count,
        accuracy=accuracy,
    )


@router.get("/users", response_model=list[UserOut])
def list_users(
    skip:  int = Query(0, ge=0),
    limit: int = Query(50, le=200),
    db:    Session = Depends(get_db),
    _:     None = Depends(get_current_admin),
):
    return db.query(User).offset(skip).limit(limit).all()


@router.put("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    body: UserUpdateAdmin,
    db:   Session = Depends(get_db),
    _:    None = Depends(get_current_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if body.role is not None:
        user.role = body.role
    if body.is_active is not None:
        user.is_active = body.is_active
    db.commit()
    db.refresh(user)
    return user


@router.delete("/users/{user_id}", status_code=204)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()


@router.get("/predictions", response_model=list[PredictionListItem])
def list_all_predictions(
    skip:  int = Query(0, ge=0),
    limit: int = Query(50, le=200),
    db:    Session = Depends(get_db),
    _:     None = Depends(get_current_admin),
):
    return (
        db.query(Prediction)
        .order_by(Prediction.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
