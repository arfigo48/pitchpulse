import { NextResponse } from "next/server";

export const revalidate = 600;

type ApiFixture = {
  fixture?: {
    id?: number;
    date?: string;
    status?: {
      short?: string;
      elapsed?: number | null;
    };
  };
  league?: {
    name?: string;
    country?: string;
    logo?: string;
  };
  teams?: {
    home?: { name?: string; logo?: string };
    away?: { name?: string; logo?: string };
  };
  goals?: {
    home?: number | null;
    away?: number | null;
  };
};

const PRIORITY_COUNTRIES = new Set([
  "Indonesia",
  "Japan",
  "England",
  "Spain",
  "Italy",
  "Germany",
  "France",
]);

function formatWib(iso?: string): string {
  if (!iso) return "";
  try {
    return (
      new Date(iso).toLocaleTimeString("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }) + " WIB"
    );
  } catch {
    return "";
  }
}

export async function GET() {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      source: "api-football",
      remaining: null,
      updatedAt: new Date().toISOString(),
      matches: [],
    });
  }

  try {
    const res = await fetch(
      "https://v3.football.api-sports.io/fixtures?live=all",
      {
        headers: { "x-apisports-key": apiKey },
        next: { revalidate: 600 },
      }
    );

    const remainingHeader = res.headers.get("x-ratelimit-requests-remaining");
    const remaining = remainingHeader !== null ? Number(remainingHeader) : null;

    if (!res.ok) {
      return NextResponse.json(
        {
          configured: true,
          source: "api-football",
          error: `API-Football HTTP ${res.status}`,
          remaining,
          updatedAt: new Date().toISOString(),
          matches: [],
        },
        { status: 200 }
      );
    }

    const data = await res.json();
    const raw: ApiFixture[] = Array.isArray(data?.response) ? data.response : [];

    const matches = raw
      .map((item) => {
        const country = item.league?.country ?? "Other";
        return {
          id: item.fixture?.id ?? Math.random(),
          league: item.league?.name ?? "Unknown League",
          country,
          leagueLogo: item.league?.logo ?? "",
          home: item.teams?.home?.name ?? "Home",
          away: item.teams?.away?.name ?? "Away",
          homeLogo: item.teams?.home?.logo ?? "",
          awayLogo: item.teams?.away?.logo ?? "",
          homeScore: item.goals?.home ?? 0,
          awayScore: item.goals?.away ?? 0,
          status: item.fixture?.status?.short ?? "LIVE",
          elapsed: item.fixture?.status?.elapsed ?? null,
          wibTime: formatWib(item.fixture?.date),
          priority: PRIORITY_COUNTRIES.has(country),
        };
      })
      .sort((a, b) => Number(b.priority) - Number(a.priority));

    return NextResponse.json({
      configured: true,
      source: "api-football",
      remaining,
      updatedAt: new Date().toISOString(),
      matches,
    });
  } catch (err) {
    return NextResponse.json({
      configured: true,
      source: "api-football",
      error: err instanceof Error ? err.message : "Gagal memuat live score",
      remaining: null,
      updatedAt: new Date().toISOString(),
      matches: [],
    });
  }
}
