"use client";

// Track your order by order number, with a delivery timeline.
import { CheckCircle2, Circle, PackageSearch } from "lucide-react";
import { useState } from "react";
import { Button, Card, Input, toastError } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";

const STEPS = ["Order Placed", "confirm", "Ready for Delivery", "Out for Delivery", "Delivered"];
const LABELS: Record<string, string> = {
  "Order Placed": "Order Placed",
  confirm: "Preparing Your Order",
  "Ready for Delivery": "Ready for Delivery",
  "Out for Delivery": "Out for Delivery",
  Delivered: "Delivered",
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function track(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get(`/track/${orderNumber.trim()}`);
      setOrder(data);
    } catch (error) {
      setOrder(null);
      toastError(apiError(error, "Order not found. Check the order number."));
    } finally {
      setLoading(false);
    }
  }

  const currentStep = order
    ? order.orderStatus === "pending"
      ? 0
      : Math.max(0, STEPS.indexOf(order.orderStatus))
    : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Card className="p-8">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-green-950">
          <PackageSearch className="h-7 w-7 text-green-600" /> Track Your Order
        </h1>
        <form onSubmit={track} className="mt-5 flex gap-2">
          <Input
            placeholder="Enter Order ID, e.g. ORD-1001"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            required
          />
          <Button type="submit" disabled={loading}>{loading ? "Tracking..." : "Track"}</Button>
        </form>

        {order && (
          <div className="mt-8">
            <p className="text-sm text-gray-600">
              Order <span className="font-bold text-green-800">{order.orderNumber}</span> •{" "}
              {formatPrice(order.total)} • Payment: {order.paymentStatus}
            </p>
            {order.orderStatus === "cancel" ? (
              <p className="mt-4 rounded-2xl bg-red-50 p-4 font-semibold text-red-600">This order was cancelled.</p>
            ) : (
              <div className="mt-6 space-y-0">
                {STEPS.map((step, i) => (
                  <div key={step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      {i <= currentStep
                        ? <CheckCircle2 className="h-6 w-6 text-green-600" />
                        : <Circle className="h-6 w-6 text-gray-300" />}
                      {i < STEPS.length - 1 && (
                        <span className={cn("h-10 w-0.5", i < currentStep ? "bg-green-600" : "bg-gray-200")} />
                      )}
                    </div>
                    <div className="pb-8">
                      <p className={cn("font-bold", i <= currentStep ? "text-green-950" : "text-gray-400")}>{LABELS[step]}</p>
                      {i === 0 && <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 space-y-2">
              {order.items.map((item: any) => (
                <p key={item.productId} className="flex justify-between text-sm">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                </p>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
