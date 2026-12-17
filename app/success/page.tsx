"use client";

// Payment success page. Confirms the Stripe payment with the server and
// shows order number, transaction ID, payment status and time.
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";

interface SuccessInfo {
  order: {
    orderNumber: string;
    total: number;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
  };
  transaction: { transactionId: string; createdAt: string } | null;
}

function SuccessContent() {
  const params = useSearchParams();
  const order = params.get("order") || "";
  const sessionId = params.get("session_id") || "";
  const { clearCart } = useCart();
  const [info, setInfo] = useState<SuccessInfo | null>(null);

  useEffect(() => {
    // Order is placed, so the cart can be cleared now.
    clearCart();
    if (order) {
      api
        .post("/payments/confirm", { orderNumber: order, sessionId })
        .then(({ data }) => setInfo(data))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, sessionId]);

  const isCod = info?.order.paymentMethod === "COD";
  const time = info?.transaction?.createdAt || info?.order.createdAt;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="rounded-[2rem] border border-green-100 bg-white p-10 shadow-sm">
        <CheckCircle2 className="mx-auto h-20 w-20 text-green-600" />
        <h1 className="mt-5 text-3xl font-extrabold text-green-950">
          {isCod ? "Order Placed!" : "Payment Successful!"}
        </h1>
        <p className="mt-2 text-gray-600">Your order has been placed successfully.</p>

        {/* Order / payment details */}
        <div className="mt-6 space-y-2 rounded-2xl bg-green-50 p-5 text-left text-sm">
          <p><span className="font-bold text-green-900">Order Number:</span> {order}</p>
          {info && (
            <>
              <p><span className="font-bold text-green-900">Payment Method:</span> {info.order.paymentMethod}</p>
              <p><span className="font-bold text-green-900">Payment Status:</span> {info.order.paymentStatus}</p>
              <p><span className="font-bold text-green-900">Total:</span> {formatPrice(info.order.total)}</p>
              {info.transaction ? (
                <p className="break-all">
                  <span className="font-bold text-green-900">Transaction ID:</span> {info.transaction.transactionId}
                </p>
              ) : (
                <p className="text-gray-600">Pay cash when your groceries arrive.</p>
              )}
              {time && (
                <p><span className="font-bold text-green-900">Time:</span> {new Date(time).toLocaleString()}</p>
              )}
            </>
          )}
        </div>

        <div className="mt-7 flex flex-col gap-3">
          <Link href="/dashboard/my-orders"><Button className="w-full py-3">View Order Details</Button></Link>
          <Link href="/shop"><Button variant="outline" className="w-full py-3">Continue Shopping</Button></Link>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return <Suspense fallback={<div className="py-16 text-center">Loading...</div>}><SuccessContent /></Suspense>;
}
