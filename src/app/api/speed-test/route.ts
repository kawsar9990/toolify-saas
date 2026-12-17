import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_BYTES = 2 * 1024 * 1024; 
const MAX_BYTES = 8 * 1024 * 1024; 

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawSize = Number(searchParams.get("size") || DEFAULT_BYTES);
  const size = Number.isFinite(rawSize)
    ? Math.max(64 * 1024, Math.min(MAX_BYTES, Math.floor(rawSize)))
    : DEFAULT_BYTES;

  const buffer = crypto.randomBytes(size);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.arrayBuffer();
    return NextResponse.json(
      { ok: true, receivedBytes: body.byteLength },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}