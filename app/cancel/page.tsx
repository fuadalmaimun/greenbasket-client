import { Ban } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";

// Payment cancelled page (Stripe cancel_url).
export default function CancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="rounded-[2rem] border border-amber-100 bg-white p-10 shadow-sm">
        <Ban className="mx-auto h-20 w-20 text-amber-500" />
        <h1 className="mt-5 text-3xl font-extrabold text-green-950">Payment Cancelled</h1>
        <p className="mt-2 text-gray-600">You cancelled the payment. No money was taken from your account.</p>
        <div className="mt-7 flex flex-col gap-3">
          <Link href="/checkout"><Button className="w-full py-3">Back to Checkout</Button></Link>
          <Link href="/shop"><Button variant="outline" className="w-full py-3">Continue Shopping</Button></Link>
        </div>
      </div>
    </div>
  );
}
