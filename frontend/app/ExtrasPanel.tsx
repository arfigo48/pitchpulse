"use client";
import { useEffect, useState } from "react";
import TeamBadge from "./TeamBadge";

type ScoreItem = {
  id: number;
  league: string;
  status: string;
  waktu: string;
  home: string;
  away: string;
  homeLogo?: string;
  awayLogo?: string;
  homeScore: number | null;
  awayScore: number | null;
};

type PickLog = {
  id: string;
  match: string;
  pick: string;
  prob: number;
  result: "pending" | "win" | "loss";
};

export default function ExtrasPanel() {
  const [scores, setScores] = useState<ScoreItem[]>([]);
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState<string[]>([]);
  const [odds, setOdds] = useState("1.90");
  const [modelProb, setModelProb] = useState("58");
  const [picks, setPicks] = useState<PickLog[]>([]);
  const [newMatch, setNewMatch] = useState("");
  const [newPick, setNewPick] = useState("Menang Kandang");
  const [newProb, setNewProb] = useState("60");

  useEffect(() => {
    try {
      const f = localStorage.getItem("dv_favs");
      if (f) setFavs(JSON.parse(f));
      const p = localStorage.getItem("dv_picks");
      if (p) setPicks(JSON.parse(p));
    } catch {}
  }, []);

  useEffect(() => {
    const load = () => {
      fetch("/api/scores")
        .then((r) => r.json())
        .then((d) => {
          if (d?.ok && Array.isArray(d.matches)) setScores(d.matches);
        })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  const toggleFav = (team: string) => {
    const next = favs.includes(team) ? favs.filter((x) => x !== team) : [...favs, team];
    setFavs(next);
    try { localStorage.setItem("dv_favs", JSON.stringify(next)); } catch {}
  };

  const addPick = () => {
    if (!newMatch.trim()) return;
    const item: PickLog = {
      id: String(Date.now()),
      match: newMatch.trim(),
      pick: newPick,
      prob: Math.min(99, Math.max(1, Number(newProb) || 50)),
      result: "pending",
    };
    const next = [item, ...picks].slice(0, 30);
    setPicks(next);
    setNewMatch("");
    try { localStorage.setItem("dv_picks", JSON.stringify(next)); } catch {}
  };

  const markPick = (id: string, result: "win" | "loss") => {
    const next = picks.map((p) => (p.id === id ? { ...p, result } : p));
    setPicks(next);
    try { localStorage.setItem("dv_picks", JSON.stringify(next)); } catch {}
  };

  const delPick = (id: string) => {
    const next = picks.filter((p) => p.id !== id);
    setPicks(next);
    try { localStorage.setItem("dv_picks", JSON.stringify(next)); } catch {}
  };

  // Hitung Value (+EV)
  const o = Math.max(1.01, parseFloat(odds) || 1.01);
  const pr = Math.min(0.99, Math.max(0.01, (parseFloat(modelProb) || 50) / 100));
  const ev = (pr * o - 1) * 100;
  const implied = (1 / o) * 100;

  // Hitung akurasi riwayat
  const settled = picks.filter((p) => p.result !== "pending");
  const wins = settled.filter((p) => p.result === "win").length;
  const acc = settled.length > 0 ? Math.round((wins / settled.length) * 100) : 0;

  const filteredScores = scores
    .filter((m) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        m.home.toLowerCase().includes(q) ||
        m.away.toLowerCase().includes(q) ||
        m.league.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const aFav = favs.includes(a.home) || favs.includes(a.away) ? 1 : 0;
      const bFav = favs.includes(b.home) || favs.includes(b.away) ? 1 : 0;
      return bFav - aFav;
    });

  const badge = (st: string) => {
    if (st === "IN_PLAY" || st === "PAUSED") return { label: st === "PAUSED" ? "HT" : "LIVE", bg: "#22c55e22", color: "#4ade80" };
    if (st === "FINISHED") return { label: "FT", bg: "#27272a", color: "#a1a1aa" };
    return { label: "SOON", bg: "#18181b", color: "#71717a" };
  };

  const card: React.CSSProperties = {
    background: "#111114",
    border: "1px solid #27272a",
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
  };
  const input: React.CSSProperties = {
    width: "100%",
    background: "#18181b",
    color: "#f4f4f5",
    border: "1px solid #27272a",
    borderRadius: 10,
    padding: "9px 12px",
    fontSize: 13,
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{ marginTop: 16, paddingBottom: 32 }}>
      {/* Live Score + Cari + Favorit */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#f4f4f5" }}>Skor Live & Hari Ini</span>
          <span style={{ fontSize: 11, color: "#a1a1aa" }}>Auto-refresh 60d</span>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari tim atau liga (mis. Arsenal, Serie A)..."
          style={{ ...input, marginBottom: 10 }}
        />
        {filteredScores.length === 0 ? (
          <div style={{ fontSize: 12, color: "#71717a", padding: "8px 0" }}>
            Tidak ada skor live Eropa hari ini / menunggu jadwal berikutnya.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filteredScores.slice(0, 12).map((m) => {
              const b = badge(m.status);
              const isFav = favs.includes(m.home) || favs.includes(m.away);
              return (
                <div
                  key={m.id}
                  style={{
                    background: "#09090b",
                    border: isFav ? "1px solid #52525b" : "1px solid #27272a",
                    borderRadius: 10,
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#a1a1aa", marginBottom: 6 }}>
                    <span>{m.league} • {m.waktu}</span>
                    <span style={{ background: b.bg, color: b.color, padding: "1px 7px", borderRadius: 999, fontWeight: 600 }}>
                      {b.label}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 5, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <TeamBadge name={m.home} logo={m.homeLogo} size={16} />
                        <span style={{ color: "#f4f4f5" }}>{m.home}</span>
                        <button onClick={() => toggleFav(m.home)} style={{ background: "none", border: "none", color: favs.includes(m.home) ? "#facc15" : "#52525b", cursor: "pointer", padding: 0, fontSize: 13 }}>★</button>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <TeamBadge name={m.away} logo={m.awayLogo} size={16} />
                        <span style={{ color: "#f4f4f5" }}>{m.away}</span>
                        <button onClick={() => toggleFav(m.away)} style={{ background: "none", border: "none", color: favs.includes(m.away) ? "#facc15" : "#52525b", cursor: "pointer", padding: 0, fontSize: 13 }}>★</button>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", fontWeight: 700, fontSize: 14, color: "#f4f4f5", fontVariantNumeric: "tabular-nums", lineHeight: 1.7 }}>
                      <div>{m.homeScore ?? "-"}</div>
                      <div>{m.awayScore ?? "-"}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Kalkulator Value (+EV) + Bar Probabilitas Horizontal */}
      <div style={card}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#f4f4f5", marginBottom: 10 }}>Kalkulator Value (+EV)</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 11, color: "#a1a1aa", marginBottom: 4 }}>Odds Desimal</div>
            <input value={odds} onChange={(e) => setOdds(e.target.value)} type="number" step="0.05" style={input} />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#a1a1aa", marginBottom: 4 }}>Peluang Model (%)</div>
            <input value={modelProb} onChange={(e) => setModelProb(e.target.value)} type="number" step="1" style={input} />
          </div>
        </div>
        <div style={{ height: 8, borderRadius: 999, background: "#27272a", overflow: "hidden", display: "flex", marginBottom: 8 }}>
          <div style={{ width: `${Math.min(100, pr * 100)}%`, background: ev > 0 ? "#22c55e" : "#71717a" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#a1a1aa", fontVariantNumeric: "tabular-nums" }}>
          <span>Implied: {implied.toFixed(1)}%</span>
          <span style={{ color: ev > 0 ? "#4ade80" : "#f87171", fontWeight: 600 }}>
            EV: {ev > 0 ? "+" : ""}{ev.toFixed(1)}% ({ev > 0 ? "Value" : "No Value"})
          </span>
        </div>
      </div>

      {/* Riwayat & Akurasi Prediksi */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#f4f4f5" }}>Riwayat & Akurasi Prediksi</span>
          <span style={{ fontSize: 12, color: "#4ade80", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
            {settled.length > 0 ? `${wins}/${settled.length} (${acc}%)` : "Belum ada hasil"}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
          <input value={newMatch} onChange={(e) => setNewMatch(e.target.value)} placeholder="Laga (mis. Arsenal vs Chelsea)" style={input} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 78px auto", gap: 6 }}>
            <input value={newPick} onChange={(e) => setNewPick(e.target.value)} placeholder="Tebakan" style={input} />
            <input value={newProb} onChange={(e) => setNewProb(e.target.value)} type="number" placeholder="%" style={input} />
            <button
              onClick={addPick}
              style={{ background: "#f4f4f5", color: "#09090b", border: "none", borderRadius: 10, padding: "0 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              Simpan
            </button>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {picks.map((pk) => (
            <div key={pk.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#09090b", border: "1px solid #27272a", borderRadius: 10, padding: "8px 10px", fontSize: 12 }}>
              <div>
                <div style={{ color: "#f4f4f5", fontWeight: 600 }}>{pk.match}</div>
                <div style={{ color: "#a1a1aa" }}>{pk.pick} • {pk.prob}%</div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button onClick={() => markPick(pk.id, "win")} style={{ background: pk.result === "win" ? "#22c55e" : "#18181b", color: pk.result === "win" ? "#09090b" : "#a1a1aa", border: "1px solid #27272a", borderRadius: 6, padding: "4px 7px", fontSize: 11, cursor: "pointer" }}>✓</button>
                <button onClick={() => markPick(pk.id, "loss")} style={{ background: pk.result === "loss" ? "#ef4444" : "#18181b", color: pk.result === "loss" ? "#fff" : "#a1a1aa", border: "1px solid #27272a", borderRadius: 6, padding: "4px 7px", fontSize: 11, cursor: "pointer" }}>✕</button>
                <button onClick={() => delPick(pk.id)} style={{ background: "none", color: "#71717a", border: "none", padding: "4px 5px", fontSize: 11, cursor: "pointer" }}>Hapus</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
