// Better Auth API routes: /api/auth/sign-in, /api/auth/token, /api/auth/jwks ...
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
