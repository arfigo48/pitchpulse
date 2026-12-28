import { NextResponse } from "next/server";

export const revalidate = 60; // refresh tiap 60 detik (1 request saja)

function fmtDate(offsetDays: number): string {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

function fmtWIB(utcIso: string): string {
  const d = new Date(utcIso);
  return (
    new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    })
      .format(d)
      .replace(".", ":") + " WIB"
  );
}

export async function GET() {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) {
    return NextResponse.json({ ok: false, matches: [] }, { status: 200 });
  }

  try {
    const url = `https://api.football-data.org/v4/matches?dateFrom=${fmtDate(-1)}&dateTo=${fmtDate(1)}`;
    const res = await fetch(url, {
      headers: { "X-Auth-Token": key },
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, matches: [] }, { status: 200 });
    }
    const data = await res.json();
    const matches = (data.matches ?? []).map(
      (m: {
        id: number;
        status: string;
        utcDate: string;
        competition?: { name?: string };
        homeTeam?: { shortName?: string; name?: string; crest?: string };
        awayTeam?: { shortName?: string; name?: string; crest?: string };
        score?: { fullTime?: { home: number | null; away: number | null } };
      }) => ({
        id: m.id,
        league: m.competition?.name || "Eropa",
        status: m.status,
        waktu: fmtWIB(m.utcDate),
        home: m.homeTeam?.shortName || m.homeTeam?.name || "Home",
        away: m.awayTeam?.shortName || m.awayTeam?.name || "Away",
        homeLogo: m.homeTeam?.crest || undefined,
        awayLogo: m.awayTeam?.crest || undefined,
        homeScore: m.score?.fullTime?.home ?? null,
        awayScore: m.score?.fullTime?.away ?? null,
      })
    );

    return NextResponse.json({
      ok: true,
      count: matches.length,
      updatedAt: new Date().toISOString(),
      matches,
    });
  } catch {
    return NextResponse.json({ ok: false, matches: [] }, { status: 200 });
  }
}
