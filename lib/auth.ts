// ---------------------------------------------------------------
// Better Auth server config (runs inside Next.js).
// - Email/password + Google login
// - Extra user fields: role, status, storeName, storeId, phone, address
// - JWT plugin: issues tokens the Express server verifies via JWKS
// - With MONGODB_URI: users are saved in MongoDB Atlas.
//   Without it: in-memory demo users (reset when the server restarts).
// ---------------------------------------------------------------
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins/jwt";
import { MongoClient } from "mongodb";

// Pick the database: real MongoDB if the URI is set, else memory demo
function getDatabase() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    const client = new MongoClient(uri);
    return mongodbAdapter(client.db("greenbasket"), { client }) // same database as the server;
  }
  // Memory adapter needs empty collections for each Better Auth model
  return memoryAdapter({
    user: [],
    session: [],
    account: [],
    verification: [],
    jwks: [],
  });
}

const googleConfigured =
  Boolean(process.env.GOOGLE_CLIENT_ID) && Boolean(process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  // In production BETTER_AUTH_SECRET must be set in Vercel env.
  // Locally without it, a random secret is generated per restart.
  secret: process.env.BETTER_AUTH_SECRET || crypto.randomUUID(),
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL,
  // The site runs on two production domains; both must be trusted
  // or sign-in from the short domain fails with "Invalid origin".
  // TRUSTED_ORIGINS (comma separated) can add more.
  trustedOrigins: [
    "https://greenbasket-client.vercel.app",
    "https://greenbasket-client-programing-hero1.vercel.app",
    "http://localhost:3000",
    ...(process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : []),
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ...(process.env.TRUSTED_ORIGINS
      ? process.env.TRUSTED_ORIGINS.split(",").map((url) => url.trim()).filter(Boolean)
      : []),
  ],
  database: getDatabase(),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: googleConfigured
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : {},
  user: {
    // Users can delete their own account (password required)
    deleteUser: { enabled: true },
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      storeName: { type: "string", required: false, input: true },
      storeId: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Decide the real role/status when an account is created.
        // Nobody can register themselves as Admin - only ADMIN_EMAIL
        // and the documented demo admin account (for assignment checking).
        before: async (user) => {
          const data = { ...user } as Record<string, unknown>;
          const email = user.email.toLowerCase();
          if (
            email === "admin@greenbasket.com" ||
            (process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.toLowerCase())
          ) {
            data.role = "admin";
            data.status = "active";
          } else if (data.role === "store-manager") {
            // New store managers wait for admin approval
            data.status = "pending";
            data.storeId = user.email === "manager@greenbasket.com" ? "store-greenfarm" : `store-${user.email.split("@")[0].replace(/[^a-z0-9]/g, "-")}`;
          } else {
            data.role = "customer";
            data.status = "active";
          }
          return { data };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "7d",
        // Put role info inside the JWT so the Express API can guard routes
        definePayload: ({ user }) => ({
          name: user.name,
          email: user.email,
          role: (user as Record<string, unknown>).role || "customer",
          status: (user as Record<string, unknown>).status || "active",
          storeId: (user as Record<string, unknown>).storeId,
          storeName: (user as Record<string, unknown>).storeName,
        }),
      },
    }),
    nextCookies(),
  ],
});
