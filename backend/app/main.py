import os
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.ml.poisson import predict_poisson
from app.models import League, PredictionLog, Team
from app.services.api_sync import (
    API_FOOTBALL_LEAGUE_IDS,
    FOOTBALL_DATA_CODES,
    fetch_api_football_standings,
    fetch_football_data_standings,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="PitchPulse Football Predictor API", version="1.0.0")

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "pitchpulse-backend"}


@app.get("/api/leagues")
def list_leagues(db: Session = Depends(get_db)):
    leagues = db.query(League).all()
    return [
        {
            "slug": lg.slug,
            "name": lg.name,
            "country": lg.country,
            "provider": lg.provider,
            "avg_goals_per_team": lg.avg_goals_per_team,
            "default_home_adv": lg.default_home_adv,
        }
        for lg in leagues
    ]


@app.get("/api/leagues/{slug}/standings")
def get_standings(slug: str, db: Session = Depends(get_db)):
    lg = db.query(League).filter_by(slug=slug).first()
    if not lg:
        raise HTTPException(status_code=404, detail="Liga tidak ditemukan")
    teams = db.query(Team).filter_by(league_id=lg.id).order_by(Team.pos.asc()).all()
    return {
        "league": lg.slug,
        "name": lg.name,
        "standings": [
            {
                "pos": t.pos, "name": t.name, "mp": t.mp, "gd": t.gd, "pts": t.pts,
                "attack_idx": t.attack_idx, "defense_idx": t.defense_idx,
            }
            for t in teams
        ],
    }


@app.get("/api/predict")
def predict(
    league: str = Query(...),
    home: str = Query(...),
    away: str = Query(...),
    home_adv: float | None = Query(None, ge=1.0, le=1.5),
    home_form: float = Query(1.0, ge=0.7, le=1.3),
    away_form: float = Query(1.0, ge=0.7, le=1.3),
    db: Session = Depends(get_db),
):
    lg = db.query(League).filter_by(slug=league).first()
    if not lg:
        raise HTTPException(status_code=404, detail="Liga tidak ditemukan")
    t_home = db.query(Team).filter_by(league_id=lg.id, name=home).first()
    t_away = db.query(Team).filter_by(league_id=lg.id, name=away).first()
    if not t_home or not t_away:
        raise HTTPException(status_code=404, detail="Tim tidak ditemukan di liga tersebut")

    result = predict_poisson(
        home_att=t_home.attack_idx,
        home_def=t_home.defense_idx,
        away_att=t_away.attack_idx,
        away_def=t_away.defense_idx,
        avg_goals_per_team=lg.avg_goals_per_team,
        home_adv=home_adv if home_adv is not None else lg.default_home_adv,
        home_form=home_form,
        away_form=away_form,
    )

    log = PredictionLog(
        league_slug=lg.slug,
        home_team=t_home.name,
        away_team=t_away.name,
        lambda_home=result["expected_goals"]["home"],
        lambda_away=result["expected_goals"]["away"],
        prob_home=result["probabilities"]["home_win"],
        prob_draw=result["probabilities"]["draw"],
        prob_away=result["probabilities"]["away_win"],
        top_score=result["top_scores"][0]["score"],
    )
    db.add(log)
    db.commit()

    return {"league": lg.slug, "home_team": t_home.name, "away_team": t_away.name, **result}


@app.post("/api/sync")
async def sync_league(target: str = Query("liga1")):
    if target in API_FOOTBALL_LEAGUE_IDS:
        return await fetch_api_football_standings(API_FOOTBALL_LEAGUE_IDS[target])
    if target in FOOTBALL_DATA_CODES:
        return await fetch_football_data_standings(FOOTBALL_DATA_CODES[target])
    raise HTTPException(status_code=400, detail="Target liga tidak dikenali")


@app.get("/api/fixtures")
def list_fixtures(
    league: str | None = Query(None),
    tz: str = Query("Asia/Jakarta"),
    db: Session = Depends(get_db),
):
    from datetime import timezone
    from zoneinfo import ZoneInfo
    from app.models import Match

    try:
        user_tz = ZoneInfo(tz)
    except Exception:
        user_tz = ZoneInfo("Asia/Jakarta")

    q = db.query(Match).filter_by(status="SCHEDULED")
    if league:
        q = q.filter_by(league_slug=league)
    rows = q.order_by(Match.kickoff_at.asc()).all()

    results = []
    for m in rows:
        dt_local = m.kickoff_at.replace(tzinfo=timezone.utc).astimezone(user_tz)
        lg = db.query(League).filter_by(slug=m.league_slug).first()
        t_home = db.query(Team).filter_by(league_id=lg.id, name=m.home_team).first() if lg else None
        t_away = db.query(Team).filter_by(league_id=lg.id, name=m.away_team).first() if lg else None
        pred = None
        if lg and t_home and t_away:
            pred = predict_poisson(
                home_att=t_home.attack_idx,
                home_def=t_home.defense_idx,
                away_att=t_away.attack_idx,
                away_def=t_away.defense_idx,
                avg_goals_per_team=lg.avg_goals_per_team,
                home_adv=lg.default_home_adv,
            )
        results.append({
            "id": m.id,
            "league": m.league_slug,
            "kickoff_local": dt_local.isoformat(),
            "timezone": tz,
            "week": m.week,
            "venue": m.venue,
            "home_team": m.home_team,
            "away_team": m.away_team,
            "prediction": pred,
        })
    return {"timezone": tz, "count": len(results), "fixtures": results}
