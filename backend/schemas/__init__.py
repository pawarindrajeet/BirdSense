from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List, Any
from datetime import datetime


# ── Auth ─────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def pw_min_length(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Bird ─────────────────────────────────────────────────────────────────────

class BirdCreate(BaseModel):
    name: str
    scientific_name: str
    family: Optional[str] = None
    type: Optional[str] = None
    region: Optional[str] = None
    habitat: Optional[str] = None
    diet: Optional[str] = None
    description: Optional[str] = None
    conservation_status: Optional[str] = None
    iucn_status: Optional[str] = None
    avg_length_cm: Optional[float] = None
    avg_weight_kg: Optional[float] = None
    wingspan_cm: Optional[float] = None
    lifespan_years: Optional[int] = None
    breeding_season: Optional[str] = None
    clutch_size: Optional[str] = None
    interesting_facts: Optional[List[str]] = None
    tags: Optional[List[str]] = None


class BirdUpdate(BirdCreate):
    name: Optional[str] = None
    scientific_name: Optional[str] = None


class BirdOut(BaseModel):
    id: int
    name: str
    scientific_name: str
    family: Optional[str]
    type: Optional[str]
    region: Optional[str]
    habitat: Optional[str]
    diet: Optional[str]
    description: Optional[str]
    conservation_status: Optional[str]
    iucn_status: Optional[str]
    avg_length_cm: Optional[float]
    avg_weight_kg: Optional[float]
    wingspan_cm: Optional[float]
    lifespan_years: Optional[int]
    breeding_season: Optional[str]
    clutch_size: Optional[str]
    interesting_facts: Optional[List[str]]
    tags: Optional[List[str]]
    image_url: Optional[str]
    audio_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class BirdListItem(BaseModel):
    id: int
    name: str
    scientific_name: str
    type: Optional[str]
    region: Optional[str]
    tags: Optional[List[str]]
    image_url: Optional[str]

    class Config:
        from_attributes = True


# ── Prediction ───────────────────────────────────────────────────────────────

class TopPrediction(BaseModel):
    bird_name: str
    confidence: float


class PredictionOut(BaseModel):
    id: int
    bird_id: Optional[int]
    bird_name: str
    confidence: float
    recognized: bool
    top_predictions: Optional[List[TopPrediction]]
    bird: Optional[BirdOut]
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionListItem(BaseModel):
    id: int
    bird_name: str
    confidence: float
    recognized: bool
    audio_file: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Admin ────────────────────────────────────────────────────────────────────

class AdminStats(BaseModel):
    total_birds: int
    total_users: int
    total_predictions: int
    recognized_count: int
    accuracy: float


class UserUpdateAdmin(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None
