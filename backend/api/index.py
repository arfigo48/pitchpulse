import os
import sys

# Vercel hanya mengizinkan tulis file di /tmp
os.environ.setdefault("DATABASE_URL", "sqlite:////tmp/pitchpulse.db")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from app.main import app  # noqa: E402
from app.seed_data import run_seed  # noqa: E402

try:
    run_seed()
except Exception:
    pass
