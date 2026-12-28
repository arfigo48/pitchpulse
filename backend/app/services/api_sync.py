import os
import httpx
from typing import Dict, Any

API_FOOTBALL_KEY = os.getenv("API_FOOTBALL_KEY", "")
FOOTBALL_DATA_KEY = os.getenv("FOOTBALL_DATA_KEY", "")

# ID kompetisi resmi pada masing-masing provider
API_FOOTBALL_LEAGUE_IDS = {
    "liga1": 274,  # Indonesia Liga 1
}
FOOTBALL_DATA_CODES = {
    "epl": "PL",
    "laliga": "PD",
    "seriea": "SA",
    "bundesliga": "BL1",
    "ligue1": "FL1",
}


async def fetch_api_football_standings(league_id: int, season: int = 2026) -> Dict[str, Any]:
    if not API_FOOTBALL_KEY or API_FOOTBALL_KEY == "your_api_football_key_here":
        return {"status": "skipped", "reason": "API_FOOTBALL_KEY belum diset di .env"}
    url = f"https://v3.football.api-sports.io/standings?league={league_id}&season={season}"
    headers = {"x-apisports-key": API_FOOTBALL_KEY}
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(url, headers=headers)
        resp.raise_for_status()
        return {"status": "ok", "provider": "api-football", "payload": resp.json()}


async def fetch_football_data_standings(code: str) -> Dict[str, Any]:
    if not FOOTBALL_DATA_KEY or FOOTBALL_DATA_KEY == "your_football_data_org_key_here":
        return {"status": "skipped", "reason": "FOOTBALL_DATA_KEY belum diset di .env"}
    url = f"https://api.football-data.org/v4/competitions/{code}/standings"
    headers = {"X-Auth-Token": FOOTBALL_DATA_KEY}
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(url, headers=headers)
        resp.raise_for_status()
        return {"status": "ok", "provider": "football-data.org", "payload": resp.json()}


async def fetch_api_football_fixtures(league_id: int, season: int = 2026, next_count: int = 10) -> Dict[str, Any]:
    if not API_FOOTBALL_KEY or API_FOOTBALL_KEY == "your_api_football_key_here":
        return {"status": "skipped", "reason": "API_FOOTBALL_KEY belum diset di .env"}
    url = f"https://v3.football.api-sports.io/fixtures?league={league_id}&season={season}&next={next_count}"
    headers = {"x-apisports-key": API_FOOTBALL_KEY}
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(url, headers=headers)
        resp.raise_for_status()
        return {"status": "ok", "provider": "api-football", "payload": resp.json()}


async def fetch_football_data_fixtures(code: str) -> Dict[str, Any]:
    if not FOOTBALL_DATA_KEY or FOOTBALL_DATA_KEY == "your_football_data_org_key_here":
        return {"status": "skipped", "reason": "FOOTBALL_DATA_KEY belum diset di .env"}
    url = f"https://api.football-data.org/v4/competitions/{code}/matches?status=SCHEDULED"
    headers = {"X-Auth-Token": FOOTBALL_DATA_KEY}
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(url, headers=headers)
        resp.raise_for_status()
        return {"status": "ok", "provider": "football-data.org", "payload": resp.json()}
