"use client";

// Payment success page. Confirms the Stripe payment with the server.
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Button } from "@/components/ui";
import { api } from "@/lib/api";

function SuccessContent() {
  const params = useSearchParams();
  const order = params.get("order") || "";
  const sessionId = params.get("session_id") || "";

  useEffect(() => {
    if (order) {
      api.post("/payments/confirm", { orderNumber: order, sessionId }).catch(() => {});
    }
  }, [order, sessionId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="rounded-[2rem] border border-green-100 bg-white p-10 shadow-sm">
        <CheckCircle2 className="mx-auto h-20 w-20 text-green-600" />
        <h1 className="mt-5 text-3xl font-extrabold text-green-950">Payment Successful!</h1>
        <p className="mt-2 text-gray-600">
          Your order has been placed successfully.
          {order && <> Order number: <span className="font-bold text-green-800">{order}</span></>}
        </p>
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
