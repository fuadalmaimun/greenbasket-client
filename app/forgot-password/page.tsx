"use client";

// Forgot password: email -> 6-digit OTP -> new password.
import { Leaf, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Input, PasswordInput, toastError, toastSuccess } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    const { error } = await authClient.forgetPassword.emailOtp({ email });
    setLoading(false);
    if (error) {
      toastError(error.message || "Could not send the code. Please try again.");
      return;
    }
    // Same message whether the email exists or not
    toastSuccess("If this email has an account, a 6-digit code was sent");
    setStep("otp");
    setResendIn(60);
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) return toastError("Password must be at least 6 characters");
    if (!/[A-Z]/.test(password)) return toastError("Password needs at least one uppercase letter");
    if (!/[a-z]/.test(password)) return toastError("Password needs at least one lowercase letter");
    setLoading(true);
    const { error } = await authClient.emailOtp.resetPassword({ email, otp, password });
    setLoading(false);
    if (error) {
      toastError(error.message || "Wrong or expired code. Please try again.");
      return;
    }
    toastSuccess("Password changed! Please login with your new password");
    router.push("/login");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="overflow-hidden rounded-[2rem] border border-green-100 bg-white shadow-sm">
        <div className="p-8">
          <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-green-950">
            <span className="rounded-full bg-green-600 p-1.5 text-white"><Leaf className="h-5 w-5" /></span>
            GreenBasket
          </p>
          <h1 className="mt-5 text-center text-2xl font-extrabold text-green-950">Forgot Password</h1>
          <p className="text-center text-sm text-gray-500">
            {step === "email"
              ? "Write your email, we will send a 6-digit code"
              : "Write the code from your email and your new password"}
          </p>

          {step === "email" ? (
            <form onSubmit={sendOtp} className="mt-6 space-y-4">
              <Input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button type="submit" className="w-full py-3 text-base" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send Code
              </Button>
            </form>
          ) : (
            <form onSubmit={resetPassword} className="mt-6 space-y-4">
              <Input
                required inputMode="numeric" maxLength={6} placeholder="6-digit code"
                className="text-center text-lg font-bold tracking-[0.4em]"
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
              <div>
                <PasswordInput required placeholder="New Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <p className="mt-1 text-xs text-gray-500">At least 6 characters with one uppercase and one lowercase letter. Code expires in 10 minutes.</p>
              </div>
              <Button type="submit" className="w-full py-3 text-base" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Change Password
              </Button>
              <p className="text-center text-sm text-gray-600">
                Code ashe nai?{" "}
                <button
                  type="button" disabled={resendIn > 0 || loading}
                  className="font-bold text-green-700 hover:underline disabled:text-gray-400"
                  onClick={() => sendOtp()}
                >
                  {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                </button>
              </p>
            </form>
          )}

          <p className="mt-5 text-center text-sm text-gray-600">
            Password mone ache?{" "}
            <Link href="/login" className="font-bold text-green-700 hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
