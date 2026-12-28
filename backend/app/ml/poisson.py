import math
from typing import Any, Dict, List


def _poisson_pmf(k: int, lam: float) -> float:
    return (lam ** k) * math.exp(-lam) / math.factorial(k)


def _tau_dixon_coles(h: int, a: int, lh: float, la: float, rho: float = -0.06) -> float:
    if h == 0 and a == 0:
        return max(0.05, 1.0 - lh * la * rho)
    if h == 0 and a == 1:
        return max(0.05, 1.0 + lh * rho)
    if h == 1 and a == 0:
        return max(0.05, 1.0 + la * rho)
    if h == 1 and a == 1:
        return max(0.05, 1.0 - rho)
    return 1.0


def predict_poisson(
    home_att: float,
    home_def: float,
    away_att: float,
    away_def: float,
    avg_goals_per_team: float,
    home_adv: float = 1.18,
    home_form: float = 1.0,
    away_form: float = 1.0,
    max_goals: int = 7,
) -> Dict[str, Any]:
    lh = min(4.5, max(0.25, home_att * away_def * avg_goals_per_team * home_adv * home_form))
    la = min(4.5, max(0.25, away_att * home_def * avg_goals_per_team * away_form))

    matrix: List[List[float]] = []
    total = 0.0
    for h in range(max_goals + 1):
        row = []
        for a in range(max_goals + 1):
            p = _poisson_pmf(h, lh) * _poisson_pmf(a, la) * _tau_dixon_coles(h, a, lh, la)
            row.append(p)
            total += p
        matrix.append(row)

    p_home = p_draw = p_away = p_over25 = p_btts = 0.0
    scores = []
    for h in range(max_goals + 1):
        for a in range(max_goals + 1):
            p = matrix[h][a] / total
            if h > a:
                p_home += p
            elif h == a:
                p_draw += p
            else:
                p_away += p
            if h + a >= 3:
                p_over25 += p
            if h >= 1 and a >= 1:
                p_btts += p
            if h <= 5 and a <= 5:
                scores.append({"score": f"{h}-{a}", "probability": round(p, 4)})

    scores.sort(key=lambda x: x["probability"], reverse=True)

    return {
        "model": "poisson_dixon_coles_v1",
        "expected_goals": {"home": round(lh, 2), "away": round(la, 2)},
        "probabilities": {
            "home_win": round(p_home, 4),
            "draw": round(p_draw, 4),
            "away_win": round(p_away, 4),
            "over_2_5": round(p_over25, 4),
            "under_2_5": round(1.0 - p_over25, 4),
            "btts": round(p_btts, 4),
        },
        "top_scores": scores[:5],
    }
