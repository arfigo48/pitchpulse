import { NextResponse } from "next/server";

export const maxDuration = 30;
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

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
    `- Gaya main & keunggulan kandang`,
    `- Kunci kemenangan kedua tim`,
    `- Prediksi skor paling masuk akal`,
    `- Peluang gol (Over/Under 2.5 atau BTTS)`,
    `- Faktor risiko / variabel tak terduga`,
    `Jangan mengarang statistik atau cedera terbaru jika tidak yakin.`,
  ]
    .filter(Boolean)
    .join("\n");

  let lastError = "Gagal menghubungi Gemini API.";

  for (const model of MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 450,
              temperature: 0.6,
            },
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
      if (err instanceof Error && err.name === "AbortError") {
        lastError = `Timeout (>12 detik) pada model ${model}.`;
      } else {
        lastError = err instanceof Error ? err.message : "Koneksi gagal.";
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 });
}
