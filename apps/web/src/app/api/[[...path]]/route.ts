import { createApiHandler } from "@/server/api/app";

const handler = createApiHandler();

export async function GET(request: Request): Promise<Response> {
  return handler(request);
}

export async function POST(request: Request): Promise<Response> {
  return handler(request);
}

export async function PUT(request: Request): Promise<Response> {
  return handler(request);
}

export async function PATCH(request: Request): Promise<Response> {
  return handler(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return handler(request);
}

export async function OPTIONS(request: Request): Promise<Response> {
  return handler(request);
}
