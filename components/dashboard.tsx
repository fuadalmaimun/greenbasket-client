"use client";

// Shared dashboard pieces: stat cards, charts, tables, profile form.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import ImageUpload from "@/components/ImageUpload";
import { api, apiError } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";
import { MonthlySale, Order } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { Badge, Button, Card, Input, toastError, toastSuccess } from "./ui";

// Guard: only the given roles may see the page
export function useRoleGuard(roles: string[]) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const role = (session?.user as any)?.role as string | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace(`/login?redirect=${window.location.pathname}`);
    else if (role && !roles.includes(role)) {
      // Wrong role for this page: go to that user's own dashboard,
      // never show another role's page with this account's data.
      router.replace(
        role === "admin" ? "/dashboard/admin-home"
        : role === "store-manager" ? "/dashboard/store-home"
        : "/dashboard/customer-home"
      );
    }
  }, [isPending, session, role, roles, router]);

  return { session, isPending, role, allowed: Boolean(session && role && roles.includes(role)) };
}

export function DashboardLoading() {
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-green-800">
      <Loader2 className="h-6 w-6 animate-spin" /> Loading dashboard...
    </div>
  );
}

export function StatCard({ label, value, tone = "green" }: { label: string; value: ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    green: "border-green-200 bg-green-50",
    amber: "border-amber-200 bg-amber-50",
    red: "border-red-200 bg-red-50",
    blue: "border-sky-200 bg-sky-50",
  };
  return (
    <div className={cn("rounded-3xl border p-5", tones[tone] || tones.green)}>
      <p className="text-sm font-semibold text-gray-600">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-green-950">{value}</p>
    </div>
  );
}

export function SalesChart({ data, title }: { data: MonthlySale[]; title: string }) {
  const chartData = data.length ? data : [{ month: "No data", orders: 0, revenue: 0 }];
  return (
    <Card>
      <h3 className="font-extrabold text-green-950">{title}</h3>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Area type="monotone" dataKey="revenue" stroke="#16a34a" fill="#bbf7d0" name="Revenue ($)" />
            <Area type="monotone" dataKey="orders" stroke="#65a30d" fill="#ecfccb" name="Orders" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function OrdersBarChart({ data, title }: { data: MonthlySale[]; title: string }) {
  const chartData = data.length ? data : [{ month: "No data", orders: 0, revenue: 0 }];
  return (
    <Card>
      <h3 className="font-extrabold text-green-950">{title}</h3>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Bar dataKey="orders" fill="#16a34a" radius={[8, 8, 0, 0]} name="Orders" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function statusTone(status: string): "green" | "amber" | "red" | "gray" {
  if (["Delivered", "Paid", "active", "confirm"].includes(status)) return "green";
  if (["pending", "Unpaid", "Ready for Delivery", "Out for Delivery"].includes(status)) return "amber";
  if (["cancel", "rejected", "deactivated"].includes(status)) return "red";
  return "gray";
}

export function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <Card>
      <h3 className="font-extrabold text-green-950">Recent Orders</h3>
      {orders.length === 0 ? (
        <p className="mt-3 text-sm text-gray-500">No orders yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {orders.map((order) => (
            <div key={order._id} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={order.items[0]?.image} alt="" className="h-11 w-11 rounded-xl object-cover" />
              <div className="flex-1">
                <p className="text-sm font-bold">{order.orderNumber}</p>
                <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()} • {formatPrice(order.total)}</p>
              </div>
              <Badge tone={statusTone(order.orderStatus)}>{order.orderStatus}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// Profile form shared by admin / manager / customer profile pages
export function ProfileForm({ title }: { title: string }) {
  const queryClient = useQueryClient();
  const { data: session, refetch: refetchSession } = useSession();
  const router = useRouter();
  // Key the profile query by the logged-in account, so switching
  // accounts can never show the previous user's profile.
  const accountKey = session?.user?.email || session?.user?.id || "guest";
  const me = useQuery({
    queryKey: ["me", accountKey],
    queryFn: async () => (await api.get("/me")).data,
    enabled: Boolean(session?.user),
  });
  const [form, setForm] = useState({ name: "", phone: "", address: "", image: "", storeName: "" });
  const [saving, setSaving] = useState(false);

  // Account switched: clear the old account's form values at once,
  // never show/save the previous user's name/photo for the new user.
  useEffect(() => {
    setForm({ name: "", phone: "", address: "", image: "", storeName: "" });
  }, [accountKey]);

  useEffect(() => {
    if (me.data && me.data.email?.toLowerCase() === session?.user?.email?.toLowerCase()) {
      setForm({
        name: me.data.name || "", phone: me.data.phone || "",
        address: me.data.address || "", image: me.data.image || "",
        storeName: me.data.storeName || "",
      });
    }
  }, [me.data, session?.user?.email]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/me", form);
      // Also update the Better Auth user so the session (navbar,
      // dashboard sidebar, checkout prefill) shows the new name/photo
      // instantly, without a page reload.
      await authClient.updateUser({
        name: form.name,
        image: form.image || null,
        phone: form.phone,
        address: form.address,
        // Only a store manager has a store name; never copy one
        // onto the admin/customer account.
        storeName: me.data?.role === "store-manager" ? form.storeName || undefined : undefined,
      } as any);
      await refetchSession();
      await queryClient.invalidateQueries();
      router.refresh();
      toastSuccess("Profile updated successfully");
    } catch (error) {
      toastError(apiError(error));
    } finally {
      setSaving(false);
    }
  }

  // Wait until the loaded profile belongs to the logged-in account
  if (me.isLoading || !me.data || me.data.email?.toLowerCase() !== session?.user?.email?.toLowerCase()) {
    return <DashboardLoading />;
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold text-green-950">{title}</h1>
      <Card className="mt-5">
        <div className="flex items-center gap-4">
          {form.image
            ? // eslint-disable-next-line @next/next/no-img-element
              <img src={form.image} alt={form.name} className="h-16 w-16 rounded-full object-cover" />
            : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl font-extrabold text-green-700">{form.name.charAt(0) || "G"}</span>}
          <div>
            <p className="font-extrabold text-green-950">{me.data?.name}</p>
            <p className="text-sm text-gray-500">{me.data?.email}</p>
            <Badge>{String(me.data?.role || "").replace("-", " ")}</Badge>{" "}
            <Badge tone={statusTone(me.data?.status || "active")}>{me.data?.status}</Badge>
          </div>
        </div>
        <form onSubmit={save} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Name
            <Input className="mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="text-sm font-semibold">Email
            <Input className="mt-1 bg-gray-50" value={me.data?.email || ""} readOnly />
          </label>
          <label className="text-sm font-semibold">Phone
            <Input className="mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">Address
            <Input className="mt-1" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </label>
          <div className="sm:col-span-2">
            <ImageUpload label="Profile Photo" value={form.image} onChange={(url) => setForm({ ...form, image: url })} previewClassName="h-28 w-28 rounded-full object-cover" />
          </div>
          {me.data?.role === "store-manager" && (
            <label className="text-sm font-semibold sm:col-span-2">Store Name
              <Input className="mt-1" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} />
            </label>
          )}
          <Button type="submit" disabled={saving} className="sm:col-span-2">
            {saving ? "Saving..." : "Update Profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
