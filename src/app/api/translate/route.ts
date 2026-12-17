import { NextRequest, NextResponse } from "next/server";

const SUPPORTED_LANGS = new Set(["en", "bn", "ar", "hi", "ta"]);

interface TranslateRequestBody {
  text?: string;
  sourceLang?: string;
  targetLang?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TranslateRequestBody;
    const text = (body.text ?? "").trim();
    const targetLang = (body.targetLang ?? "").trim().toLowerCase();
    const rawSource = (body.sourceLang ?? "auto").trim().toLowerCase();

    if (!text) {
      return NextResponse.json(
        { error: "Please enter text to translate." },
        { status: 400 }
      );
    }

    if (!SUPPORTED_LANGS.has(targetLang)) {
      return NextResponse.json(
        { error: "Unsupported target language." },
        { status: 400 }
      );
    }

    const sourceLang =
      rawSource === "auto" || !SUPPORTED_LANGS.has(rawSource)
        ? "autodetect"
        : rawSource;

    if (sourceLang === targetLang) {
      return NextResponse.json({
        translatedText: text,
        sourceLang,
        targetLang,
      });
    }

    const langPair = `${sourceLang}|${targetLang}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=${encodeURIComponent(langPair)}`;

    const upstream = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Translation service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = (await upstream.json()) as {
      responseData?: { translatedText?: string };
      responseStatus?: number | string;
      responseDetails?: string;
    };

    const translatedText = data?.responseData?.translatedText?.trim();
    if (!translatedText) {
      return NextResponse.json(
        {
          error:
            data?.responseDetails ||
            "Could not translate this text right now. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      translatedText,
      sourceLang,
      targetLang,
    });
  } catch {
    return NextResponse.json(
      { error: "Network error while translating text." },
      { status: 500 }
    );
  }
}