# PitchPulse — Starter Kit Full-Stack Prediksi Sepakbola (Eropa & Liga 1)

Starter project full-stack yang siap dikembangkan untuk memprediksi hasil pertandingan **5 Liga Top Eropa** (Premier League, La Liga, Serie A, Bundesliga, Ligue 1) dan **Liga 1 Indonesia**.

## Arsitektur
- **Backend (`backend/`)**: FastAPI (Python) + SQLAlchemy (SQLite lokal / PostgreSQL di produksi) + Mesin Prediksi **Poisson & Dixon-Coles** (`app/ml/poisson.py`).
- **Dual-API Sync (`app/services/api_sync.py`)**:
  - `football-data.org` (gratis) untuk liga top Eropa.
  - `API-Football` (gratis 100 req/hari) untuk Liga 1 Indonesia, dilengkapi caching database agar kuota hemat.
- **Frontend (`frontend/`)**: Next.js (App Router) + TypeScript + Tailwind CSS yang mengonsumsi endpoint `/api/*`.

## Cara Menjalankan Lokal

### 1. Backend FastAPI
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python -m app.seed_data    # Isi data awal Desember 2026
uvicorn app.main:app --reload --port 8000
```
Dokumentasi Swagger otomatis tersedia di `http://localhost:8000/docs`.

### 2. Frontend Next.js
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:3000`.

### 3. Docker Compose (Backend + PostgreSQL)
```bash
docker compose up --build
```
