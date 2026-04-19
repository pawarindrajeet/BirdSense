from sqlalchemy import (
    Column, Integer, String, Text, Float, DateTime,
    ForeignKey, Boolean, JSON
)
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class Bird(Base):
    __tablename__ = "birds"

    id                  = Column(Integer, primary_key=True, index=True)
    name                = Column(String(120), unique=True, nullable=False, index=True)
    scientific_name     = Column(String(180), nullable=False)
    family              = Column(String(120))
    order_              = Column("order", String(120))
    type                = Column(String(80))          # Songbird, Raptor, etc.
    region              = Column(String(120))
    habitat             = Column(String(255))
    diet                = Column(String(255))
    description         = Column(Text)
    conservation_status = Column(String(80))
    iucn_status         = Column(String(10))
    avg_length_cm       = Column(Float)
    avg_weight_kg       = Column(Float)
    wingspan_cm         = Column(Float)
    lifespan_years      = Column(Integer)
    breeding_season     = Column(String(120))
    clutch_size         = Column(String(80))
    interesting_facts   = Column(JSON)               # list[str]
    tags                = Column(JSON)               # list[str]
    image_url           = Column(String(512))
    audio_url           = Column(String(512))
    is_active           = Column(Boolean, default=True)
    created_at          = Column(DateTime, default=datetime.utcnow)
    updated_at          = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    predictions = relationship("Prediction", back_populates="bird")
    audio_samples = relationship("AudioSample", back_populates="bird", cascade="all, delete-orphan")


class AudioSample(Base):
    __tablename__ = "audio_samples"

    id         = Column(Integer, primary_key=True, index=True)
    bird_id    = Column(Integer, ForeignKey("birds.id", ondelete="CASCADE"), nullable=False)
    file_path  = Column(String(512), nullable=False)
    duration_s = Column(Float)
    source     = Column(String(120))   # e.g., "xeno-canto", "recorded", "uploaded"
    created_at = Column(DateTime, default=datetime.utcnow)

    bird = relationship("Bird", back_populates="audio_samples")


class Prediction(Base):
    __tablename__ = "predictions"

    id             = Column(Integer, primary_key=True, index=True)
    user_id        = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    bird_id        = Column(Integer, ForeignKey("birds.id", ondelete="SET NULL"), nullable=True)
    bird_name      = Column(String(120))          # denormalized for quick display
    confidence     = Column(Float, nullable=False)
    recognized     = Column(Boolean, default=False)
    audio_file     = Column(String(512))
    top_predictions = Column(JSON)                # list of {name, confidence}
    features_used  = Column(JSON)                 # mfcc stats, etc.
    created_at     = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="predictions")
    bird = relationship("Bird", back_populates="predictions")
