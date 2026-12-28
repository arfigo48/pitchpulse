"use client";

import { useState } from "react";

export default function AiAnalysisCard() {
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [league, setLeague] = useState("Premier League");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (!home.trim() || !away.trim()) {
      setError("Isi nama tim kandang dan tim tandang dulu.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch("/api/ai-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ home, away, league }),
      });
      const raw = await res.text();
      let json: { error?: string; analysis?: string; model?: string } = {};
      try {
        json = JSON.parse(raw);
      } catch {
        setError(`Server mengembalikan respons tak terduga (HTTP ${res.status}).`);
        return;
      }
      if (!res.ok || json.error) {
        setError(json.error ?? `Gagal membuat analisis (HTTP ${res.status}).`);
      } else {
        setResult(json.analysis ?? "");
        setModelUsed(json.model ?? null);
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError("Waktu habis (>20 detik). Server Gemini sedang lambat atau belum selesai redeploy.");
      } else {
        setError("Koneksi gagal. Coba lagi.");
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  const inputStyle = {
    flex: 1,
    minWidth: 130,
    background: "#09090b",
    color: "#f4f4f5",
    border: "1px solid #27272a",
    borderRadius: 10,
    padding: "9px 11px",
    fontSize: 13,
    outline: "none",
  } as const;

  return (
    <section
      style={{
        background: "#111114",
        border: "1px solid #27272a",
        borderRadius: 16,
        padding: 16,
        margin: "16px 0",
        color: "#f4f4f5",
      }}
    >
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <strong style={{ fontSize: 15 }}>Analisis Taktik AI</strong>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "#10b981",
              background: "#052e16",
              border: "1px solid #065f46",
              borderRadius: 999,
              padding: "2px 8px",
            }}
          >
            GEMINI
          </span>
        </div>
        <div style={{ fontSize: 11, color: "#a1a1aa", marginTop: 2 }}>
          Masukkan dua tim untuk analisis gaya main, kunci kemenangan, dan prediksi skor.
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input
          type="text"
          placeholder="Tim Kandang (mis. Arsenal)"
          value={home}
          onChange={(e) => setHome(e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="Tim Tandang (mis. Chelsea)"
          value={away}
          onChange={(e) => setAway(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <select
          value={league}
          onChange={(e) => setLeague(e.target.value)}
          style={{ ...inputStyle, cursor: "pointer" }}
        >
          <option value="Premier League">Premier League</option>
          <option value="La Liga">La Liga</option>
          <option value="Serie A">Serie A</option>
          <option value="Bundesliga">Bundesliga</option>
          <option value="Ligue 1">Ligue 1</option>
          <option value="Liga 1 Indonesia">Liga 1 Indonesia</option>
          <option value="Liga 2 Indonesia">Liga 2 Indonesia</option>
          <option value="J1 League Jepang">J1 League Jepang</option>
          <option value="Lainnya">Liga Lainnya</option>
        </select>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            background: "#10b981",
            color: "#052e16",
            border: "none",
            borderRadius: 10,
            padding: "9px 16px",
            fontSize: 13,
            fontWeight: 700,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Menganalisis..." : "Analisis AI"}
        </button>
      </div>

      {error && (
        <div
          style={{
            fontSize: 12,
            color: "#f87171",
            background: "#18181b",
            border: "1px solid #3f3f46",
            borderRadius: 10,
            padding: 10,
          }}
        >
          {error}
        </div>
      )}

      {result && (
        <div
          style={{
            background: "#09090b",
            border: "1px solid #27272a",
            borderRadius: 12,
            padding: 12,
            fontSize: 13,
            lineHeight: 1.6,
            whiteSpace: "pre-wrap",
            color: "#e4e4e7",
          }}
        >
          {result}
          {modelUsed && (
            <div style={{ fontSize: 10, color: "#71717a", marginTop: 8 }}>
              Dihasilkan dengan {modelUsed}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
