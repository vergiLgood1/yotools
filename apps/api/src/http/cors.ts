export function applyCors(
  response: Response,
  request: Request,
  webOrigin: string
): Response {
  const headers = new Headers(response.headers);
  headers.set("Vary", "Origin");

  if (request.headers.get("origin") === webOrigin) {
    headers.set("Access-Control-Allow-Origin", webOrigin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
