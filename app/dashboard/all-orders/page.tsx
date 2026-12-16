"use client";

// All Orders (admin): filter by status, view details, update status.
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DashboardLoading, statusTone, useRoleGuard } from "@/components/dashboard";
import { Badge, Card, EmptyState, Select, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const STATUSES = ["pending", "confirm", "cancel", "Ready for Delivery", "Out for Delivery", "Delivered"];

export default function AllOrdersPage() {
  const { allowed, isPending } = useRoleGuard(["admin"]);
  const [status, setStatus] = useState("");
  const orders = useQuery({
    queryKey: ["admin-orders", status],
    queryFn: async () => (await api.get("/admin/orders", { params: { status } })).data as Order[],
    enabled: allowed,
  });

  async function updateStatus(order: Order, orderStatus: string) {
    try {
      await api.patch(`/admin/orders/${order._id}/status`, { orderStatus });
      toastSuccess(`Order ${order.orderNumber} is now ${orderStatus}`);
      orders.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || orders.isLoading) return <DashboardLoading />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-green-950">All Orders</h1>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>

      {!orders.data || orders.data.length === 0 ? (
        <div className="mt-5"><EmptyState title="No orders found" message="No orders match this status filter yet." /></div>
      ) : (
        <Card className="mt-5 overflow-x-auto p-0">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-green-50 text-green-900">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((order) => (
                <tr key={order._id} className="border-t border-green-50">
                  <td className="px-5 py-3">
                    <p className="font-bold">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-5 py-3">{order.customerName}<br /><span className="text-xs text-gray-500">{order.address}</span></td>
                  <td className="px-5 py-3">{order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</td>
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
