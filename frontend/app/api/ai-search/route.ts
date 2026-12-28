import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getFootballData(path: string, requestUrl: string) {
  try {
    const response = await fetch(new URL(path, requestUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return { error: `HTTP ${response.status}` };
    }

    return await response.json();
  } catch {
    return { error: "Data tidak tersedia saat ini." };
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

    if (!apiKey) {
      return NextResponse.json(
        { detail: "Gemini API belum dikonfigurasi di server." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const question =
      typeof body.question === "string" ? body.question.trim() : "";

    if (question.length < 3 || question.length > 1000) {
      return NextResponse.json(
        { detail: "Pertanyaan harus berisi 3–1000 karakter." },
        { status: 400 }
      );
    }

    const endpoints = [
      ["/api/live", "LIVE MATCHES"],
      ["/api/live-apifootball", "LIVE API-FOOTBALL"],
      ["/api/scores", "MATCH SCORES"],
      ["/api/standings", "LEAGUE STANDINGS"],
    ] as const;

    const results = await Promise.all(
      endpoints.map(async ([path, label]) => ({
        label,
        data: await getFootballData(path, request.url),
      }))
    );

    const footballContext = results
      .map(({ label, data }) =>
        `${label}:\n${JSON.stringify(data).slice(0, 12000)}`
      )
      .join("\n\n");

    const prompt = `
Kamu adalah DITTT AI, asisten analisis sepak bola.

Gunakan data aktual dari sistem DITTT VISION di bawah ini sebagai sumber utama.
Jawab dalam bahasa Indonesia yang jelas, terstruktur, dan informatif.

ATURAN:
- Gunakan data yang tersedia untuk menjawab pertanyaan.
- Jangan mengarang skor, statistik, klasemen, jadwal, atau nama pemain.
- Jika data tidak tersedia, katakan secara terbuka.
- Bedakan fakta dari analisis dan prediksi.
- Jangan menyajikan prediksi sebagai kepastian.
- Jika dua sumber memberikan informasi berbeda, jelaskan perbedaannya.
- Jangan menganggap data kosong sebagai bukti tidak ada pertandingan.

Waktu pengambilan data: ${new Date().toISOString()}

DATA SEPAK BOLA DITTT VISION:
${footballContext}

PERTANYAAN PENGGUNA:
${question}
`;

    let response: Response | undefined;
    let modelUsed = "";

    for (const model of models) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);

      try {
        const attempt = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { maxOutputTokens: 1600 },
            }),
            signal: controller.signal,
          }
        );

        if (attempt.ok) {
          response = attempt;
          modelUsed = model;
          break;
        }

        const errorText = await attempt.text();
        console.error(
          `Gemini ${model} HTTP ${attempt.status}:`,
          errorText.slice(0, 300)
        );

        if (attempt.status === 429) {
          return NextResponse.json(
            { detail: "Batas permintaan Gemini tercapai." },
            { status: 429 }
          );
        }
      } catch (error) {
        console.error(`Gemini ${model} gagal:`, error);
      } finally {
        clearTimeout(timer);
      }
    }

    if (!response) {
      return NextResponse.json(
        { detail: "Semua model Gemini gagal. Periksa Runtime Logs Vercel." },
        { status: 502 }
      );
    }

        const data = await response.json();
    const candidate = data?.candidates?.[0];
    const answer = candidate?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      console.error("Gemini empty response:", {
        blockReason: data?.promptFeedback?.blockReason,
        finishReason: candidate?.finishReason,
      });

      return NextResponse.json(
        { detail: "Gemini tidak menghasilkan jawaban." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      answer,
      model: modelUsed,
      dataSources: results.map((item) => item.label),
    });
  } catch (error) {
    console.error("DITTT AI Search error:", error);
    return NextResponse.json(
      { detail: "Terjadi kesalahan saat memproses pertanyaan." },
      { status: 500 }
    );
  }
}
