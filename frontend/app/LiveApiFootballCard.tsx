"use client";

import { useCallback, useEffect, useState } from "react";

type LiveMatch = {
  id: number;
  league: string;
  country: string;
  leagueLogo: string;
  home: string;
  away: string;
  homeLogo: string;
  awayLogo: string;
  homeScore: number;
  awayScore: number;
  status: string;
  elapsed: number | null;
  wibTime: string;
  priority: boolean;
};

type LiveResponse = {
  configured: boolean;
  source: string;
  remaining: number | null;
  updatedAt: string;
  error?: string;
  matches: LiveMatch[];
};

export default function LiveApiFootballCard() {
  const [data, setData] = useState<LiveResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [onlyPriority, setOnlyPriority] = useState(false);
  const [query, setQuery] = useState("");

  const loadLive = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/live-apifootball");
      const json: LiveResponse = await res.json();
      setData(json);
    } catch {
      setData({
        configured: true,
        source: "api-football",
        remaining: null,
        updatedAt: new Date().toISOString(),
        error: "Koneksi gagal",
        matches: [],
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLive();
  }, [loadLive]);

  const filtered = (data?.matches ?? []).filter((m) => {
    if (onlyPriority && !m.priority) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      m.home.toLowerCase().includes(q) ||
      m.away.toLowerCase().includes(q) ||
      m.league.toLowerCase().includes(q) ||
      m.country.toLowerCase().includes(q)
    );
  });

  const shown = filtered.slice(0, 30);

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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
          marginBottom: 12,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#10b981",
                display: "inline-block",
              }}
            />
            <strong style={{ fontSize: 15 }}>Live Score Real-Time (Global)</strong>
          </div>
          <div style={{ fontSize: 11, color: "#a1a1aa", marginTop: 2 }}>
            API-Football • Cache 10 menit
            {data?.remaining !== null && data?.remaining !== undefined
              ? ` • Sisa kuota: ${data.remaining}/100`
              : ""}
          </div>
        </div>

        <button
          onClick={loadLive}
          disabled={loading}
          style={{
            background: "#18181b",
            color: "#10b981",
            border: "1px solid #27272a",
            borderRadius: 999,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {!data?.configured && data !== null && (
        <div
          style={{
            fontSize: 12,
            color: "#fbbf24",
            background: "#18181b",
            border: "1px solid #3f3f46",
            borderRadius: 10,
            padding: 10,
          }}
        >
          Tambahkan <b>API_FOOTBALL_KEY</b> di Vercel Settings → Environment
          Variables lalu Redeploy untuk mengaktifkan live score global.
        </div>
      )}

      {data?.error && (
        <div
          style={{
            fontSize: 12,
            color: "#f87171",
            background: "#18181b",
            border: "1px solid #3f3f46",
            borderRadius: 10,
            padding: 10,
            marginBottom: 10,
          }}
        >
          {data.error}
        </div>
      )}

      {data?.configured && (
        <>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 12,
            }}
          >
            <input
              type="text"
              placeholder="Cari tim / liga / negara..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                flex: 1,
                minWidth: 160,
                background: "#09090b",
                color: "#f4f4f5",
                border: "1px solid #27272a",
                borderRadius: 10,
                padding: "8px 10px",
                fontSize: 12,
                outline: "none",
              }}
            />
            <button
              onClick={() => setOnlyPriority(false)}
              style={{
                background: !onlyPriority ? "#10b981" : "#18181b",
                color: !onlyPriority ? "#052e16" : "#d4d4d8",
                border: "1px solid #27272a",
                borderRadius: 999,
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Semua ({data.matches.length})
            </button>
            <button
              onClick={() => setOnlyPriority(true)}
              style={{
                background: onlyPriority ? "#10b981" : "#18181b",
                color: onlyPriority ? "#052e16" : "#d4d4d8",
                border: "1px solid #27272a",
                borderRadius: 999,
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Liga Utama & Asia
            </button>
          </div>

          {shown.length === 0 ? (
            <div style={{ fontSize: 12, color: "#a1a1aa", padding: "8px 0" }}>
              {loading
                ? "Mengambil data pertandingan live..."
                : "Tidak ada pertandingan yang sedang berlangsung untuk filter ini."}
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {shown.map((m) => (
                <div
                  key={m.id}
                  style={{
                    background: "#09090b",
                    border: "1px solid #27272a",
                    borderRadius: 12,
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: 11,
                      color: "#a1a1aa",
                      marginBottom: 6,
                    }}
                  >
                    <span>
                      {m.country} • {m.league}
                    </span>
                    <span style={{ color: "#10b981", fontWeight: 700 }}>
                      {m.elapsed ? `${m.elapsed}'` : m.status}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto 1fr",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        minWidth: 0,
                      }}
                    >
                      {m.homeLogo ? (
                        <img
                          src={m.homeLogo}
                          alt=""
                          width={18}
                          height={18}
                          style={{ objectFit: "contain", flexShrink: 0 }}
                        />
                      ) : null}
                      <span
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {m.home}
                      </span>
                    </div>

                    <div
                      style={{
                        background: "#18181b",
                        border: "1px solid #27272a",
                        borderRadius: 8,
                        padding: "3px 10px",
                        fontWeight: 800,
                        fontSize: 13,
                        color: "#f4f4f5",
                      }}
                    >
                      {m.homeScore} - {m.awayScore}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 6,
                        minWidth: 0,
                      }}
                    >
                      <span
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          textAlign: "right",
                        }}
                      >
                        {m.away}
                      </span>
                      {m.awayLogo ? (
                        <img
                          src={m.awayLogo}
                          alt=""
                          width={18}
                          height={18}
                          style={{ objectFit: "contain", flexShrink: 0 }}
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filtered.length > 30 && (
            <div style={{ fontSize: 11, color: "#71717a", marginTop: 8 }}>
              Menampilkan 30 dari {filtered.length} laga live. Pakai kolom cari
              untuk filter spesifik.
            </div>
          )}
        </>
      )}
    </section>
  );
}
