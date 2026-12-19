// Better Auth API routes: /api/auth/sign-in, /api/auth/token, /api/auth/jwks ...
import { auth, ensureAuthReady } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

export async function GET(request: Request) {
  await ensureAuthReady();
  return handler.GET(request);
}

export async function POST(request: Request) {
  await ensureAuthReady();
  return handler.POST(request);
}
