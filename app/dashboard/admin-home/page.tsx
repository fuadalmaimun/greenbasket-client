"use client";

// Admin overview: platform stats, growth chart, top products, recent orders.
import { useQuery } from "@tanstack/react-query";
import { DashboardLoading, RecentOrders, SalesChart, StatCard, useRoleGuard } from "@/components/dashboard";
import { Card } from "@/components/ui";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export default function AdminHomePage() {
  const { allowed, isPending } = useRoleGuard(["admin"]);
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => (await api.get("/admin/stats")).data,
    enabled: allowed,
  });

  if (isPending || stats.isLoading) return <DashboardLoading />;
  const data = stats.data || {};

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Admin Overview</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Customers" value={data.totalCustomers ?? 0} />
        <StatCard label="Total Store Managers" value={data.totalStoreManagers ?? 0} tone="blue" />
        <StatCard label="Total Stores" value={data.totalStores ?? 0} />
        <StatCard label="Total Products" value={data.totalProducts ?? 0} tone="blue" />
        <StatCard label="Total Orders" value={data.totalOrders ?? 0} />
        <StatCard label="Pending Orders" value={data.pendingOrders ?? 0} tone="amber" />
        <StatCard label="Delivered Orders" value={data.deliveredOrders ?? 0} />
        <StatCard label="Total Revenue" value={formatPrice(data.totalRevenue ?? 0)} tone="blue" />
      </div>
      {data.pendingManagers > 0 && (
        <p className="mt-4 rounded-2xl bg-amber-50 p-4 font-semibold text-amber-700">
          {data.pendingManagers} store manager account(s) waiting for your approval in Manage Users.
        </p>
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <SalesChart data={data.monthlySales || []} title="Platform Growth" />
        <RecentOrders orders={data.recentOrders || []} />
      </div>
      <Card className="mt-6">
        <h3 className="font-extrabold text-green-950">Top Selling Products</h3>
        {(data.topProducts || []).length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">No sales data yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {data.topProducts.map((item: any) => (
              <p key={item.name} className="flex justify-between text-sm">
                <span className="font-semibold">{item.name}</span>
                <span>{item.sold} sold • {formatPrice(item.revenue)}</span>
              </p>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
