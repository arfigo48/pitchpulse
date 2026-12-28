import { NextResponse } from "next/server";

export const revalidate = 3600;

const CODES: Record<string, string> = {
  PL: "epl",
  PD: "laliga",
  SA: "seriea",
  BL1: "bundesliga",
  FL1: "ligue1",
};

function fmtWIB(utcIso: string): string {
  const d = new Date(utcIso);
  const hari = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(d)
    .replace(".", ":");
  return `${hari} • ${jam} WIB`;
}

export async function GET() {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) {
    return NextResponse.json({ ok: false, fixtures: [] }, { status: 200 });
  }

  const fixtures: Array<{
    league: string;
    home: string;
    away: string;
    homeLogo?: string;
    awayLogo?: string;
    waktu: string;
    week: string;
    utcDate: string;
  }> = [];

  for (const [code, slug] of Object.entries(CODES)) {
    try {
      const res = await fetch(
        `https://api.football-data.org/v4/competitions/${code}/matches?status=SCHEDULED`,
        { headers: { "X-Auth-Token": key }, next: { revalidate: 3600 } }
      );
      if (!res.ok) continue;
      const data = await res.json();
      for (const m of (data.matches ?? []).slice(0, 20)) {
        if (!m?.homeTeam?.name || !m?.awayTeam?.name || !m?.utcDate) continue;
        fixtures.push({
          league: slug,
          home: m.homeTeam.shortName || m.homeTeam.name,
          away: m.awayTeam.shortName || m.awayTeam.name,
          homeLogo: m.homeTeam.crest || undefined,
          awayLogo: m.awayTeam.crest || undefined,
          waktu: fmtWIB(m.utcDate),
          week: m.matchday ? `Pekan ${m.matchday}` : "Jadwal Live",
          utcDate: m.utcDate,
        });
      }
    } catch {
      // skip jika 1 liga gagal
    }
  }

  fixtures.sort((a, b) => a.utcDate.localeCompare(b.utcDate));
  return NextResponse.json({
    ok: fixtures.length > 0,
    count: fixtures.length,
    updatedAt: new Date().toISOString(),
    fixtures,
  });
}
