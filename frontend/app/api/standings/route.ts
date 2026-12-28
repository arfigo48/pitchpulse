import { NextResponse } from "next/server";

export const revalidate = 3600;

const CODES: Record<string, string> = {
  PL: "epl",
  PD: "laliga",
  SA: "seriea",
  BL1: "bundesliga",
  FL1: "ligue1",
};

export async function GET() {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) {
    return NextResponse.json({ ok: false, standings: {} }, { status: 200 });
  }

  const standings: Record<
    string,
    Array<{ name: string; pos: number; mp: number; gd: number; pts: number; gf: number; ga: number; xgf: number }>
  > = {};

  for (const [code, slug] of Object.entries(CODES)) {
    try {
      const res = await fetch(
        `https://api.football-data.org/v4/competitions/${code}/standings`,
        {
          headers: { "X-Auth-Token": key },
          next: { revalidate: 3600 },
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const total = (data.standings ?? []).find((x: { type: string }) => x.type === "TOTAL");
      const table = total?.table ?? [];
      if (table.length === 0) continue;

      standings[slug] = table.map(
        (r: {
          position: number;
          playedGames: number;
          goalDifference: number;
          points: number;
          goalsFor: number;
          goalsAgainst: number;
          team: { shortName?: string; name: string };
        }) => ({
          name: r.team.shortName || r.team.name,
          pos: r.position,
          mp: r.playedGames,
          gd: r.goalDifference,
          pts: r.points,
          gf: r.goalsFor,
          ga: r.goalsAgainst,
          xgf: Number(Math.max(0.4, r.goalsFor / Math.max(1, r.playedGames)).toFixed(2)),
        })
      );
    } catch {
      // Lanjut ke liga berikutnya jika gagal
    }
  }

  return NextResponse.json({
    ok: Object.keys(standings).length > 0,
    leagues: Object.keys(standings).length,
    updatedAt: new Date().toISOString(),
    standings,
  });
}
