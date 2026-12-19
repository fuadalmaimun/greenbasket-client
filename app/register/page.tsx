"use client";

// Register page: role choice (Store Manager / Normal User),
// store details for managers, password validation, Google sign-up.
import { Leaf, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ImageUpload from "@/components/ImageUpload";
import { Button, Input, PasswordInput, Select, toastError, toastSuccess } from "@/components/ui";
import { signIn, signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", email: "", image: "", password: "",
    role: "customer", storeName: "", phone: "", address: "",
  });
  const [loading, setLoading] = useState(false);

  function update(key: string, value: string) {
    setForm({ ...form, [key]: value });
  }

  // Password rule: 6+ characters, one uppercase, one lowercase
  function passwordError(password: string): string {
    if (password.length < 6) return "Password must be at least 6 characters";
    if (!/[A-Z]/.test(password)) return "Password needs at least one uppercase letter";
    if (!/[a-z]/.test(password)) return "Password needs at least one lowercase letter";
    return "";
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    const error = passwordError(form.password);
    if (error) return toastError(error);
    if (form.role === "store-manager" && !form.storeName.trim()) {
      return toastError("Store managers must write their store name");
    }
    setLoading(true);
    const { error: signUpError } = await signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
      image: form.image || undefined,
      role: form.role,
      storeName: form.role === "store-manager" ? form.storeName : undefined,
      phone: form.phone || undefined,
      address: form.address || undefined,
    } as any);
    setLoading(false);
    if (signUpError) {
      toastError(signUpError.message || "Registration failed. Please try again.");
      return;
    }
    toastSuccess(
      form.role === "store-manager"
        ? "Account created! Admin approval is pending for your store."
        : "Account created! Please login."
    );
    router.push("/login");
  }

  async function handleGoogle() {
    const { error } = await signIn.social({ provider: "google", callbackURL: "/dashboard/customer-home" });
    if (error) toastError("Google login is not set up yet. Please use email and password.");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="overflow-hidden rounded-[2rem] border border-green-100 bg-white shadow-sm">
        <div className="p-8">
          <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-green-950">
            <span className="rounded-full bg-green-600 p-1.5 text-white"><Leaf className="h-5 w-5" /></span>
            GreenBasket
          </p>
          <h1 className="mt-5 text-center text-2xl font-extrabold text-green-950">Create Account</h1>
          <p className="text-center text-sm text-gray-500">Join GreenBasket and start shopping fresh</p>

          <Button variant="outline" className="mt-6 w-full py-3" onClick={handleGoogle}>
            <span className="font-extrabold text-green-700">G</span> Continue with Google
          </Button>
          <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-green-100" /> Or <span className="h-px flex-1 bg-green-100" />
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <Input required placeholder="Full Name" value={form.name} onChange={(e) => update("name", e.target.value)} />
            <Input type="email" required placeholder="Email Address" value={form.email} onChange={(e) => update("email", e.target.value)} />
            <ImageUpload label="Profile Photo (optional)" value={form.image} onChange={(url) => update("image", url)} publicUpload previewClassName="h-28 w-28 rounded-full object-cover" />
            <Input placeholder="Phone Number" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
            <Input placeholder="Address" value={form.address} onChange={(e) => update("address", e.target.value)} />

            <div>
              <p className="mb-2 text-sm font-semibold">I want to join as</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "customer", label: "Normal User" },
                  { value: "store-manager", label: "Store Manager" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => update("role", option.value)}
                    className={cn(
                      "rounded-2xl border px-3 py-2.5 text-sm font-bold",
                      form.role === option.value
                        ? "border-green-600 bg-green-600 text-white"
                        : "border-green-200 bg-white text-green-800"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {form.role === "store-manager" && (
              <div className="space-y-3 rounded-2xl bg-green-50 p-4">
                <Input required placeholder="Store Name" value={form.storeName} onChange={(e) => update("storeName", e.target.value)} />
                <p className="text-xs text-gray-500">
                  Your store account starts as pending. The admin will approve it before you can add products.
                </p>
              </div>
            )}

            <div>
              <PasswordInput required placeholder="Password" value={form.password} onChange={(e) => update("password", e.target.value)} />
              <p className="mt-1 text-xs text-gray-500">At least 6 characters with one uppercase and one lowercase letter.</p>
              {form.password && passwordError(form.password) && (
                <p className="mt-1 text-xs font-semibold text-red-500">{passwordError(form.password)}</p>
              )}
            </div>

            <Button type="submit" className="w-full py-3 text-base" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Register
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-green-700 hover:underline">Login</Link>
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=900&q=80"
          alt="Fresh vegetables"
          className="h-28 w-full object-cover"
        />
      </div>
    </div>
  );
}
