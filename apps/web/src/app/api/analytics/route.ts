import { NextRequest, NextResponse } from "next/server";
import { TOOLS_CATALOG } from "@/shared/data/tools-catalog";
import {
  fetchGlobalUsageFromUpstash,
  isUpstashConfigured,
  recordGlobalUsageInUpstash,
  validateUsagePayload,
} from "@/lib/upstash-analytics";

export async function GET() {
  if (!isUpstashConfigured()) {
    return NextResponse.json(
      { mode: "local", configured: false, snapshot: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const snapshot = await fetchGlobalUsageFromUpstash();
    return NextResponse.json(
      { mode: "global", configured: true, snapshot },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Failed to fetch Upstash analytics:", error);
    return NextResponse.json(
      {
        mode: "local",
        configured: true,
        snapshot: null,
        error: "Gagal mengambil data analitik global sementara.",
      },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const validated = validateUsagePayload(body, TOOLS_CATALOG);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, error: validated.error },
      { status: 400 }
    );
  }

  if (!isUpstashConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "local",
      configured: false,
    });
  }

  try {
    await recordGlobalUsageInUpstash(validated.data);
    return NextResponse.json({
      ok: true,
      mode: "global",
      configured: true,
    });
  } catch (error) {
    console.error("Failed to record Upstash analytics:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan event analitik ke Upstash." },
      { status: 502 }
    );
  }
}
