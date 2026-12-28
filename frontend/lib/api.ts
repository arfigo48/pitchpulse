const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function getLeagues() {
  const res = await fetch(`${API_BASE}/api/leagues`, { cache: "no-store" });
  if (!res.ok) throw new Error("Gagal mengambil daftar liga");
  return res.json();
}

export async function getPrediction(league: string, home: string, away: string) {
  const params = new URLSearchParams({ league, home, away });
  const res = await fetch(`${API_BASE}/api/predict?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Gagal menghitung prediksi");
  return res.json();
}

export async function searchWithAI(question: string) {
  const res = await fetch("/api/ai-search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question }),
    cache: "no-store",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.detail || "DITTT AI gagal memproses pertanyaan");
  }

  return data;
}
