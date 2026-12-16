"use client";

// Manage Orders (store manager): incoming orders + status updates.
import { useQuery } from "@tanstack/react-query";
import { DashboardLoading, statusTone, useRoleGuard } from "@/components/dashboard";
import { Badge, Card, EmptyState, Select, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const STATUSES = ["pending", "confirm", "cancel", "Ready for Delivery", "Out for Delivery", "Delivered"];

export default function ManageOrdersPage() {
  const { allowed, isPending } = useRoleGuard(["store-manager", "admin"]);
  const orders = useQuery({
    queryKey: ["manager-orders"],
    queryFn: async () => (await api.get("/manager/orders")).data as Order[],
    enabled: allowed,
  });

  async function updateStatus(order: Order, orderStatus: string) {
    try {
      await api.patch(`/manager/orders/${order._id}/status`, { orderStatus });
      toastSuccess(`Order ${order.orderNumber} is now ${orderStatus}`);
      orders.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || orders.isLoading) return <DashboardLoading />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Manage Orders</h1>
      {!orders.data || orders.data.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="No orders yet" message="When customers order from your store, their orders will appear here." />
        </div>
      ) : (
        <Card className="mt-5 overflow-x-auto p-0">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-green-50 text-green-900">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Order Status</th>
                <th className="px-5 py-3">Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((order) => (
                <tr key={order._id} className="border-t border-green-50">
                  <td className="px-5 py-3 font-bold">{order.orderNumber}</td>
                  <td className="px-5 py-3">{order.customerName}<br /><span className="text-xs text-gray-500">{order.phone}</span></td>
                  <td className="px-5 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3 font-bold">{formatPrice(order.total)}</td>
                  <td className="px-5 py-3"><Badge tone={statusTone(order.paymentStatus)}>{order.paymentStatus}</Badge></td>
                  <td className="px-5 py-3"><Badge tone={statusTone(order.orderStatus)}>{order.orderStatus}</Badge></td>
                  <td className="px-5 py-3">
                    <Select value={order.orderStatus} onChange={(e) => updateStatus(order, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
