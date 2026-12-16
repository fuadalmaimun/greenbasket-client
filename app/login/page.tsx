"use client";

// Login page: email/password + Google, with redirect-back support.
import { Leaf, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { dashboardHome } from "@/components/Navbar";
import { Button, Input, toastError, toastSuccess } from "@/components/ui";
import { authClient, signIn } from "@/lib/auth-client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await signIn.email({ email, password });
    setLoading(false);
    if (error) {
      toastError(error.message || "Login failed. Check your email and password.");
      return;
    }
    toastSuccess("Welcome back to GreenBasket!");
    const role = (data?.user as any)?.role;
    router.push(redirect || dashboardHome(role));
    router.refresh();
  }

  async function handleGoogle() {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: redirect || "/dashboard/customer-home",
    });
    if (error) toastError("Google login is not configured yet. Add Google keys in .env.local.");
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <div className="overflow-hidden rounded-[2rem] border border-green-100 bg-white shadow-sm">
        <div className="p-8">
          <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-green-950">
            <span className="rounded-full bg-green-600 p-1.5 text-white"><Leaf className="h-5 w-5" /></span>
            GreenBasket
          </p>
          <h1 className="mt-5 text-center text-2xl font-extrabold text-green-950">Welcome Back!</h1>
          <p className="text-center text-sm text-gray-500">Sign in to your account</p>

          <Button variant="outline" className="mt-6 w-full py-3" onClick={handleGoogle}>
            <span className="font-extrabold text-green-700">G</span> Continue with Google
          </Button>

          <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-green-100" /> Or <span className="h-px flex-1 bg-green-100" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="text-right">
              <button
                type="button"
                className="text-sm font-semibold text-green-700 hover:underline"
                onClick={async () => {
                  if (!email) return toastError("Write your email first");
                  const { error } = await (authClient as any).requestPasswordReset?.({ email, redirectTo: "/login" }) || {};
                  toastSuccess(error ? "Password reset email could not be sent" : "If this email exists, a reset link was sent");
                }}
              >
                Forgot Password?
              </button>
            </p>
            <Button type="submit" className="w-full py-3 text-base" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Login
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-600">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-bold text-green-700 hover:underline">Register</Link>
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
          alt="Fresh groceries"
          className="h-28 w-full object-cover"
        />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center">Loading login...</div>}>
      <LoginForm />
    </Suspense>
  );
}
