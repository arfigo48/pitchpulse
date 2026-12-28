import { getLeagues, getPrediction } from "../lib/api";

export default async function HomePage() {
  const leagues = await getLeagues().catch(() => []);
  const sample = await getPrediction("liga1", "Dewa United", "Persija Jakarta").catch(() => null);

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#10b981" }}>PitchPulse Predictor</h1>
      <p style={{ color: "#94a3b8", marginBottom: 24 }}>
        Starter Next.js yang terhubung langsung ke backend FastAPI ({leagues.length} liga aktif).
      </p>
      {sample ? (
        <section style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 16, padding: 20 }}>
          <h2 style={{ margin: 0 }}>{sample.home_team} vs {sample.away_team}</h2>
          <p style={{ color: "#94a3b8" }}>
            xG: {sample.expected_goals.home} - {sample.expected_goals.away} • Top Skor: {sample.top_scores[0]?.score}
          </p>
          <p>
            1: {(sample.probabilities.home_win * 100).toFixed(1)}% | X: {(sample.probabilities.draw * 100).toFixed(1)}% | 2: {(sample.probabilities.away_win * 100).toFixed(1)}%
          </p>
        </section>
      ) : (
        <p style={{ color: "#f59e0b" }}>Jalankan backend FastAPI di port 8000 lalu muat ulang halaman ini.</p>
      )}
    </main>
  );
}
