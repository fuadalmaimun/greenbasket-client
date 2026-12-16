"use client";

// Store Manager overview: dynamic store stats, chart, recent orders.
import { useQuery } from "@tanstack/react-query";
import { DashboardLoading, OrdersBarChart, RecentOrders, StatCard, useRoleGuard } from "@/components/dashboard";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export default function StoreHomePage() {
  const { allowed, isPending, session } = useRoleGuard(["store-manager", "admin"]);
  const stats = useQuery({
    queryKey: ["manager-stats"],
    queryFn: async () => (await api.get("/manager/stats")).data,
    enabled: allowed,
  });
  const user = session?.user as any;

  if (isPending || stats.isLoading) return <DashboardLoading />;
  const data = stats.data || {};

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Store Overview</h1>
      <p className="text-sm text-gray-500">{user?.storeName || "My Store"}</p>
      {user?.status === "pending" && (
        <p className="mt-4 rounded-2xl bg-amber-50 p-4 font-semibold text-amber-700">
          Your store manager account is waiting for admin approval. You can add products after approval.
        </p>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Products" value={data.totalProducts ?? 0} />
        <StatCard label="Total Orders" value={data.totalOrders ?? 0} tone="blue" />
        <StatCard label="Total Sales" value={formatPrice(data.totalSales ?? 0)} />
        <StatCard label="Pending Orders" value={data.pendingOrders ?? 0} tone="amber" />
        <StatCard label="Available Products" value={data.availableProducts ?? 0} />
        <StatCard label="Low Stock Products" value={data.lowStockProducts ?? 0} tone="amber" />
        <StatCard label="Out of Stock" value={data.outOfStockProducts ?? 0} tone="red" />
        <StatCard label="Completed Orders" value={data.completedOrders ?? 0} tone="blue" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <OrdersBarChart data={data.monthlySales || []} title="Sales Overview" />
        <RecentOrders orders={data.recentOrders || []} />
      </div>
    </div>
  );
}
