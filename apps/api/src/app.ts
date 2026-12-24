import { getWebOrigin } from "./env";
import { applyCors } from "./http/cors";
import { jsonResponse } from "./http/json";
import { handleAnalyticsGet, handleAnalyticsPost } from "./routes/analytics";
import { handleDownload } from "./routes/download";
import { handleExtract } from "./routes/extract";
import { handleThumbnail } from "./routes/thumbnail";

type RouteHandler = (request: Request) => Promise<Response> | Response;

interface RouteEntry {
  methods: Record<string, RouteHandler>;
  allow: string;
}

const ROUTES: Record<string, RouteEntry> = {
  "/health": {
    methods: { GET: () => jsonResponse({ ok: true }) },
    allow: "GET",
  },
  "/api/analytics": {
    methods: {
      GET: handleAnalyticsGet,
      POST: handleAnalyticsPost,
    },
    allow: "GET, POST",
  },
  "/api/extract": {
    methods: { POST: handleExtract },
    allow: "POST",
  },
  "/api/download": {
    methods: { GET: handleDownload },
    allow: "GET",
  },
  "/api/thumbnail": {
    methods: { GET: handleThumbnail },
    allow: "GET",
  },
};

export function createApiHandler(
  options: { webOrigin?: string } = {}
): (request: Request) => Promise<Response> {
  const webOrigin = (options.webOrigin ?? getWebOrigin()).replace(/\/+$/, "");

  return async function apiHandler(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    const route = ROUTES[pathname];

    let response: Response;

    if (!route) {
      response = jsonResponse({ error: "Endpoint tidak ditemukan." }, { status: 404 });
    } else if (request.method === "OPTIONS") {
      response = new Response(null, { status: 204 });
    } else {
      const routeHandler = route.methods[request.method];
      if (!routeHandler) {
        response = jsonResponse(
          { error: "Metode tidak diizinkan." },
          { status: 405, headers: { Allow: route.allow } }
        );
      } else {
        response = await routeHandler(request);
      }
    }

    return applyCors(response, request, webOrigin);
  };
}
