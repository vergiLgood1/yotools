import type {
  AnalyticsGetResponse,
  AnalyticsPostResponse,
} from "@yotools/contracts";
import { TOOLS_CATALOG } from "@yotools/shared";
import {
  fetchGlobalUsageFromUpstash,
  isUpstashConfigured,
  recordGlobalUsageInUpstash,
  validateUsagePayload,
} from "../analytics/upstash";
import { jsonResponse } from "../http/json";

export async function handleAnalyticsGet(): Promise<Response> {
  if (!isUpstashConfigured()) {
    const body: AnalyticsGetResponse = {
      mode: "local",
      configured: false,
      snapshot: null,
    };
    return jsonResponse(body, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const snapshot = await fetchGlobalUsageFromUpstash();
    const body: AnalyticsGetResponse = {
      mode: "global",
      configured: true,
      snapshot,
    };
    return jsonResponse(body, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to fetch Upstash analytics:", error);
    const body: AnalyticsGetResponse = {
      mode: "local",
      configured: true,
      snapshot: null,
      error: "Gagal mengambil data analitik global sementara.",
    };
    return jsonResponse(body, {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

export async function handleAnalyticsPost(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const response: AnalyticsPostResponse = {
      ok: false,
      error: "Payload JSON tidak valid.",
    };
    return jsonResponse(response, { status: 400 });
  }

  const validated = validateUsagePayload(body, TOOLS_CATALOG);
  if (!validated.ok) {
    const response: AnalyticsPostResponse = {
      ok: false,
      error: validated.error,
    };
    return jsonResponse(response, { status: 400 });
  }

  if (!isUpstashConfigured()) {
    const response: AnalyticsPostResponse = {
      ok: true,
      mode: "local",
      configured: false,
    };
    return jsonResponse(response);
  }

  try {
    await recordGlobalUsageInUpstash(validated.data);
    const response: AnalyticsPostResponse = {
      ok: true,
      mode: "global",
      configured: true,
    };
    return jsonResponse(response);
  } catch (error) {
    console.error("Failed to record Upstash analytics:", error);
    const response: AnalyticsPostResponse = {
      ok: false,
      error: "Gagal menyimpan event analitik ke Upstash.",
    };
    return jsonResponse(response, { status: 502 });
  }
}
