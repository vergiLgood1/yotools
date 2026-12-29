import { jsonResponse } from "@/server/api/http/json";

export function GET(): Response {
  return jsonResponse({ ok: true });
}
