import { XCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";

// Payment failed page.
export default function FailPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="rounded-[2rem] border border-red-100 bg-white p-10 shadow-sm">
        <XCircle className="mx-auto h-20 w-20 text-red-500" />
        <h1 className="mt-5 text-3xl font-extrabold text-green-950">Payment Failed</h1>
        <p className="mt-2 text-gray-600">Something went wrong with your payment. Your cart items are safe - please try again.</p>
        <div className="mt-7 flex flex-col gap-3">
          <Link href="/checkout"><Button className="w-full py-3">Try Again</Button></Link>
          <Link href="/shop"><Button variant="outline" className="w-full py-3">Continue Shopping</Button></Link>
        </div>
      </div>
    </div>
  );
}
