"use client";

// Better Auth client: login, register, Google sign-in, session, JWT token.
import { createAuthClient } from "better-auth/react";
import { emailOTPClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient(), emailOTPClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
