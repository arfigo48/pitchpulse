from app.database import Base, SessionLocal, engine
from datetime import datetime, timezone
from app.models import League, Match, Team

SEED = [
    {
        "slug": "liga1", "name": "Liga 1 Indonesia", "country": "Indonesia",
        "provider": "api-football", "avg_goals_per_team": 1.47, "default_home_adv": 1.24,
        "teams": [
            ("Dewa United", 1, 17, 21, 37, 1.27, 0.45),
            ("Persija Jakarta", 2, 17, 21, 36, 1.07, 0.45),
            ("Persita Tangerang", 3, 16, 12, 32, 0.88, 0.45),
            ("Bali United", 4, 17, 20, 30, 1.06, 0.45),
            ("Persib Bandung", 5, 16, 13, 30, 1.15, 0.60),
            ("Persebaya Surabaya", 16, 17, -12, 14, 1.03, 1.51),
        ],
    },
    {
        "slug": "epl", "name": "Premier League", "country": "Inggris",
        "provider": "football-data.org", "avg_goals_per_team": 1.39, "default_home_adv": 1.18,
        "teams": [
            ("Arsenal", 1, 17, 14, 38, 1.23, 0.63),
            ("Manchester City", 2, 17, 12, 34, 1.44, 0.93),
            ("Brighton", 3, 17, 25, 33, 1.52, 0.47),
            ("Liverpool", 4, 17, 7, 30, 1.02, 0.72),
        ],
    },
    {
        "slug": "laliga", "name": "La Liga", "country": "Spanyol",
        "provider": "football-data.org", "avg_goals_per_team": 1.52, "default_home_adv": 1.19,
        "teams": [
            ("FC Barcelona", 1, 18, 53, 51, 2.59, 0.66),
            ("Real Madrid", 2, 18, 33, 43, 1.72, 0.51),
            ("Atlético Madrid", 3, 18, 17, 38, 1.43, 0.80),
        ],
    },
    {
        "slug": "seriea", "name": "Serie A", "country": "Italia",
        "provider": "football-data.org", "avg_goals_per_team": 1.56, "default_home_adv": 1.16,
        "teams": [
            ("S.S. Lazio", 1, 16, 25, 42, 1.60, 0.60),
            ("Inter Milan", 2, 16, 23, 37, 1.92, 1.00),
            ("AC Milan", 3, 16, 16, 35, 1.28, 0.64),
        ],
    },
    {
        "slug": "bundesliga", "name": "Bundesliga", "country": "Jerman",
        "provider": "football-data.org", "avg_goals_per_team": 1.72, "default_home_adv": 1.18,
        "teams": [
            ("Bayer Leverkusen", 1, 14, 16, 31, 1.49, 0.83),
            ("Borussia Dortmund", 3, 14, 10, 30, 0.96, 0.54),
            ("Bayern München", 4, 14, 21, 29, 1.41, 0.54),
        ],
    },
    {
        "slug": "ligue1", "name": "Ligue 1", "country": "Prancis",
        "provider": "football-data.org", "avg_goals_per_team": 1.48, "default_home_adv": 1.17,
        "teams": [
            ("PSG", 1, 14, 19, 35, 1.50, 0.58),
            ("Marseille", 2, 14, 11, 26, 1.40, 0.87),
            ("Lyon", 4, 14, 5, 23, 0.97, 0.72),
        ],
    },
]


def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        for item in SEED:
            existing = db.query(League).filter_by(slug=item["slug"]).first()
            if existing:
                continue
            lg = League(
                slug=item["slug"],
                name=item["name"],
                country=item["country"],
                provider=item["provider"],
                avg_goals_per_team=item["avg_goals_per_team"],
                default_home_adv=item["default_home_adv"],
            )
            db.add(lg)
            db.flush()
            for name, pos, mp, gd, pts, att, df in item["teams"]:
                db.add(Team(
                    league_id=lg.id, name=name, pos=pos, mp=mp,
                    gd=gd, pts=pts, attack_idx=att, defense_idx=df
                ))
        upcoming = [
            ("liga1-2026-17-bor-mad", "liga1", "Borneo FC", "Madura United", "2026-12-28T12:00:00+00:00", "Pekan 17", "Liga Super / Liga 1"),
            ("epl-2026-18-eve-mci", "epl", "Everton", "Manchester City", "2026-12-29T20:15:00+00:00", "Pekan 18", "Hill Dickinson Stadium"),
            ("epl-2026-18-avl-liv", "epl", "Aston Villa", "Liverpool", "2026-12-30T20:15:00+00:00", "Pekan 18", "Villa Park"),
            ("epl-2026-19-mci-tot", "epl", "Manchester City", "Tottenham Hotspur", "2027-01-03T16:30:00+00:00", "Pekan 19", "Stadion Etihad"),
            ("bun-2026-16-fcb-b04", "bundesliga", "Bayern München", "Bayer Leverkusen", "2027-01-13T19:30:00+00:00", "Pekan 16", "Allianz Arena"),
            ("liga1-2026-18-per-bor", "liga1", "Persib Bandung", "Borneo FC", "2027-01-14T08:30:00+00:00", "Pekan 18", "Liga Super / Liga 1"),
        ]
        for ext_id, lg_slug, h, a, iso_utc, wk, venue in upcoming:
            if not db.query(Match).filter_by(external_id=ext_id).first():
                db.add(Match(
                    external_id=ext_id,
                    league_slug=lg_slug,
                    home_team=h,
                    away_team=a,
                    kickoff_at=datetime.fromisoformat(iso_utc).astimezone(timezone.utc).replace(tzinfo=None),
                    week=wk,
                    venue=venue,
                    status="SCHEDULED",
                ))
        db.commit()
        print("Seed selesai.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
