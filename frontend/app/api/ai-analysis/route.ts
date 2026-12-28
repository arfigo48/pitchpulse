import { NextResponse } from "next/server";

const MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY belum terpasang di Environment Variables Vercel." },
      { status: 500 }
    );
  }

  let body: { home?: string; away?: string; league?: string; note?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format request tidak valid." }, { status: 400 });
  }

  const home = (body.home ?? "").trim();
  const away = (body.away ?? "").trim();
  const league = (body.league ?? "").trim() || "Sepak Bola";
  const note = (body.note ?? "").trim();

  if (!home || !away) {
    return NextResponse.json(
      { error: "Masukkan nama tim kandang dan tim tandang." },
      { status: 400 }
    );
  }

  const prompt = [
    `Kamu adalah analis taktik sepak bola untuk aplikasi DITTT VISION.`,
    `Buat analisis singkat dan realistis dalam bahasa Indonesia untuk pertandingan:`,
    `${home} (Kandang) vs ${away} (Tandang) — Liga: ${league}.`,
    note ? `Konteks tambahan: ${note}` : "",
    `Format ringkas (maksimal 5 poin pendek, tanpa basa-basi):`,
    `- Gambaran gaya main & keunggulan kandang`,
    `- Kunci kemenangan kedua tim`,
    `- Prediksi skor paling masuk akal`,
    `- Peluang gol (Over/Under 2.5 atau BTTS)`,
    `- Faktor risiko / variabel tak terduga`,
    `Jangan mengarang statistik spesifik atau cedera terbaru jika tidak yakin; sampaikan secara analitis.`,
  ]
    .filter(Boolean)
    .join("\n");

  let lastError = "Gagal menghubungi Gemini API.";

  for (const model of MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        lastError = `Model ${model} HTTP ${res.status}: ${errText.slice(0, 140)}`;
        continue;
      }

      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? "")
          .join("")
          .trim() ?? "";

      if (text) {
        return NextResponse.json({ model, analysis: text });
      }
      lastError = `Respons kosong dari ${model}.`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Koneksi gagal.";
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 });
}
