"use client";

// My Orders: order list with status, payment status and cancel.
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { DashboardLoading, statusTone, useRoleGuard } from "@/components/dashboard";
import { Badge, Button, Card, EmptyState, confirmDialog, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export default function MyOrdersPage() {
  const { allowed, isPending } = useRoleGuard(["customer", "admin", "store-manager"]);
  const router = useRouter();
  const orders = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => (await api.get("/orders/my")).data as Order[],
    enabled: allowed,
  });

  async function cancelOrder(order: Order) {
    if (!(await confirmDialog("Cancel this order?", `Order ${order.orderNumber} will be cancelled.`))) return;
    try {
      await api.patch(`/orders/${order._id}/cancel`);
      toastSuccess("Order cancelled");
      orders.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || orders.isLoading) return <DashboardLoading />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">My Orders</h1>
      {!orders.data || orders.data.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="No orders yet" message="You have not placed any order yet. Fresh groceries are waiting in the shop." actionLabel="Start Shopping" onAction={() => router.push("/shop")} />
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.data.map((order) => (
            <Card key={order._id}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1">
                  <p className="font-extrabold text-green-950">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()} • {order.items[0]?.storeName}
                  </p>
                </div>
                <Badge tone={statusTone(order.paymentStatus)}>{order.paymentStatus}</Badge>
                <Badge tone={statusTone(order.orderStatus)}>{order.orderStatus}</Badge>
                <p className="font-extrabold text-green-800">{formatPrice(order.total)}</p>
              </div>
              <div className="mt-3 space-y-1 border-t border-green-50 pt-3 text-sm text-gray-600">
                {order.items.map((item) => (
                  <p key={item.productId} className="flex justify-between">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </p>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={() => router.push(`/track-order`)}>Track Order</Button>
                {order.orderStatus === "pending" && (
                  <Button variant="danger" onClick={() => cancelOrder(order)}>Cancel Order</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
