"use client";

// Customer overview: dynamic stats, chart and recent orders.
import { useQuery } from "@tanstack/react-query";
import { DashboardLoading, RecentOrders, SalesChart, StatCard, useRoleGuard } from "@/components/dashboard";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export default function CustomerHomePage() {
  const { allowed, isPending } = useRoleGuard(["customer", "admin", "store-manager"]);
  const stats = useQuery({
    queryKey: ["customer-stats"],
    queryFn: async () => (await api.get("/customer/stats")).data,
    enabled: allowed,
  });

  if (isPending || stats.isLoading) return <DashboardLoading />;
  const data = stats.data || {};

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Customer Overview</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={data.totalOrders ?? 0} />
        <StatCard label="Pending Orders" value={data.pendingOrders ?? 0} tone="amber" />
        <StatCard label="Total Spent" value={formatPrice(data.totalSpent ?? 0)} tone="blue" />
        <StatCard label="Saved with Discounts" value={formatPrice(data.saved ?? 0)} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <SalesChart data={data.monthly || []} title="Your Orders Overview" />
        <RecentOrders orders={data.recentOrders || []} />
      </div>
    </div>
  );
}
