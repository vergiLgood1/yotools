export function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  const response = new Response(JSON.stringify(body), init);
  response.headers.set("Content-Type", "application/json");
  return response;
}
