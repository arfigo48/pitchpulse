import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-helium";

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

    const prompt = `
Kamu adalah DITTT AI, asisten analisis sepak bola.
Jawab menggunakan bahasa Indonesia yang jelas dan terstruktur.
Bedakan fakta, analisis, dan perkiraan.
Jangan mengarang statistik, hasil pertandingan, berita, atau data terkini.
Kamu tidak memiliki akses otomatis ke berita atau data pertandingan secara langsung.
Jika pertanyaan membutuhkan data terkini yang tidak tersedia, jelaskan keterbatasannya.
Jangan menyajikan prediksi sebagai kepastian.

Pertanyaan pengguna:
${question}
`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const requestOptions: RequestInit = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 1200,
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(45000),
    };

    let response: Response | undefined;

    for (let attempt = 1; attempt <= 3; attempt++) {
      response = await fetch(url, requestOptions);

      if (response.status !== 503 || attempt === 3) {
        break;
      }

      console.warn(`Gemini 503, percobaan ${attempt}/3.`);
      await new Promise((resolve) =>
        setTimeout(resolve, attempt * 1500)
      );
    }

    if (!response) {
      throw new Error("Gemini tidak memberikan respons.");
    }

    if (response.status === 429) {
      return NextResponse.json(
        { detail: "Batas permintaan Gemini tercapai. Coba lagi nanti." },
        { status: 429 }
      );
    }

    if (!response.ok) {
      console.error("Gemini API error status:", response.status);
      return NextResponse.json(
        { detail: "Gemini gagal memproses permintaan." },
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
      const blockReason = data?.promptFeedback?.blockReason;
      const finishReason = candidate?.finishReason;

      console.error("Gemini empty response:", {
        blockReason,
        finishReason,
        modelVersion: data?.modelVersion,
        candidateCount: data?.candidates?.length ?? 0,
      });

      const detail = blockReason
        ? `Prompt diblokir oleh Gemini: ${blockReason}`
        : finishReason
          ? `Gemini menghentikan generasi: ${finishReason}`
          : "Respons Gemini tidak memiliki teks jawaban.";

      return NextResponse.json({ detail }, { status: 502 });
    }

    return NextResponse.json({ answer, model });
  } catch (error) {
    console.error("DITTT AI Search error:", error);
    return NextResponse.json(
      { detail: "Terjadi kesalahan saat memproses pertanyaan." },
      { status: 500 }
    );
  }
}
