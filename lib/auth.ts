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
import { emailOTP } from "better-auth/plugins/email-otp";
import { jwt } from "better-auth/plugins/jwt";
import { MongoClient } from "mongodb";

// One secret for everything. IMPORTANT: if local and production share
// the same database, BETTER_AUTH_SECRET must be the SAME in both,
// otherwise the JWKS signing key cannot be decrypted and
// /api/auth/get-session fails with 500 after login.
const authSecret = process.env.BETTER_AUTH_SECRET || crypto.randomUUID();
if (!process.env.BETTER_AUTH_SECRET) {
  console.error(
    "[GreenBasket] BETTER_AUTH_SECRET is not set. Set it in .env.local " +
      "(same value as Vercel if you use the same database)."
  );
}
if (!process.env.MONGODB_URI) {
  console.error(
    "[GreenBasket] MONGODB_URI is not set. Auth is using in-memory demo users."
  );
}

// Self-heal: delete JWKS keys encrypted with a different secret
// (e.g. created by a local run with another BETTER_AUTH_SECRET).
// Better Auth then creates a fresh key, so login/session work again.
let authReady: Promise<void> = Promise.resolve();
let mongoClient: MongoClient | null = null;
let lastJwksCheck = 0;
async function cleanBadJwks(client: MongoClient) {
  try {
    const db = client.db(process.env.MONGODB_DB || "greenbasket");
    const keys = await db.collection("jwks").find({}).toArray();
    for (const key of keys) {
      // Private key encryption is disabled (see jwt plugin below), so
      // a usable key is a plain JWK (has "kty"). Older encrypted keys
      // only decrypt with the secret that created them; when local and
      // production secrets differ, get-session/token fail with 500.
      // Delete encrypted-format keys; Better Auth mints a plain one
      // that works with any secret, so this cannot recur.
      let plain = false;
      try {
        plain = Boolean(JSON.parse(String(key.privateKey)).kty);
      } catch {
        plain = false;
      }
      if (!plain) {
        console.error("[GreenBasket] Removing encrypted JWKS key");
        await db.collection("jwks").deleteOne({ _id: key._id });
      }
    }
  } catch (error) {
    console.error("[GreenBasket] JWKS cleanup failed", error);
  }
}

// Pick the database: real MongoDB if the URI is set, else memory demo
function getDatabase() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    const client = new MongoClient(uri);
    mongoClient = client;
    authReady = cleanBadJwks(client);
    return mongodbAdapter(client.db(process.env.MONGODB_DB || "greenbasket"), { client });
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
  secret: authSecret,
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
    // Forgot password by email OTP: 6-digit code, 10 minute expiry,
    // hashed in the database, max 5 tries, rate limited by Better Auth.
    // The code is emailed through Resend (RESEND_API_KEY + EMAIL_FROM).
    emailOTP({
      otpLength: 6,
      expiresIn: 600,
      allowedAttempts: 5,
      storeOTP: "hashed",
      rateLimit: { window: 60, max: 3 },
      sendVerificationOTP: async ({ email, otp, type }) => {
        if (type !== "forget-password") return;
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
          console.error("RESEND_API_KEY is not set, OTP email was not sent");
          return;
        }
        const from = process.env.EMAIL_FROM || "GreenBasket <onboarding@resend.dev>";
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [email],
            subject: "GreenBasket password reset code",
            text: `Your GreenBasket password reset code is ${otp}. It expires in 10 minutes. If you did not ask for this, ignore this email.`,
            html: `<p>Your GreenBasket password reset code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:4px">${otp}</p><p>It expires in 10 minutes. If you did not ask for this, ignore this email.</p>`,
          }),
        });
        if (!response.ok) console.error("Resend OTP email failed", response.status);
      },
    }),
    jwt({
      jwks: {
        // Plain private key in DB: an encrypted key breaks login
        // (get-session 500) whenever the secret differs between
        // local and production runs sharing one database.
        disablePrivateKeyEncryption: true,
      },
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

// Auth routes wait for the JWKS cleanup once, so the first
// get-session after a secret mismatch does not return 500.
export function ensureAuthReady() {
  // Re-check every few seconds: a local run with a different secret can
  // add a bad JWKS key AFTER this server instance started, which
  // would make get-session/token return 500 until the next restart.
  if (mongoClient && Date.now() - lastJwksCheck > 5_000) {
    lastJwksCheck = Date.now();
    authReady = cleanBadJwks(mongoClient);
  }
  return authReady;
}
