from datetime import datetime
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base


class League(Base):
    __tablename__ = "leagues"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    country = Column(String, nullable=False)
    provider = Column(String, nullable=False, default="football-data.org")
    avg_goals_per_team = Column(Float, default=1.45)
    default_home_adv = Column(Float, default=1.18)

    teams = relationship("Team", back_populates="league", cascade="all, delete-orphan")


class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    league_id = Column(Integer, ForeignKey("leagues.id"), nullable=False)
    name = Column(String, nullable=False)
    pos = Column(Integer, default=1)
    mp = Column(Integer, default=0)
    gf = Column(Integer, default=0)
    ga = Column(Integer, default=0)
    gd = Column(Integer, default=0)
    pts = Column(Integer, default=0)
    attack_idx = Column(Float, default=1.0)
    defense_idx = Column(Float, default=1.0)
    updated_at = Column(DateTime, default=datetime.utcnow)

    league = relationship("League", back_populates="teams")


class PredictionLog(Base):
    __tablename__ = "prediction_logs"

    id = Column(Integer, primary_key=True, index=True)
    league_slug = Column(String, index=True, nullable=False)
    home_team = Column(String, nullable=False)
    away_team = Column(String, nullable=False)
    lambda_home = Column(Float, nullable=False)
    lambda_away = Column(Float, nullable=False)
    prob_home = Column(Float, nullable=False)
    prob_draw = Column(Float, nullable=False)
    prob_away = Column(Float, nullable=False)
    top_score = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String, unique=True, index=True, nullable=True)
    league_slug = Column(String, index=True, nullable=False)
    home_team = Column(String, nullable=False)
    away_team = Column(String, nullable=False)
    kickoff_at = Column(DateTime, index=True, nullable=False)  # stored in UTC
    week = Column(String, default="")
    venue = Column(String, default="")
    status = Column(String, default="SCHEDULED")  # SCHEDULED | LIVE | FINISHED
    home_score = Column(Integer, nullable=True)
    away_score = Column(Integer, nullable=True)
