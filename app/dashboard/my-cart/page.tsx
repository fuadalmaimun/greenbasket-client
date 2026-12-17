"use client";

// My Cart: quantity +/-, remove, summary and checkout button.
import { Minus, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRoleGuard } from "@/components/dashboard";
import { Button, Card, EmptyState } from "@/components/ui";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";

export default function MyCartPage() {
  useRoleGuard(["customer", "admin", "store-manager"]);
  const { items, increase, decrease, removeItem, subtotal, totalQuantity } = useCart();
  const router = useRouter();
  // Delivery charge is chosen at checkout: ৳60 inside Dhaka, ৳130 outside

  if (items.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-extrabold text-green-950">My Cart</h1>
        <div className="mt-5">
          <EmptyState title="No Items Yet!" message="Looks like your cart is empty. Add fresh groceries from the shop." actionLabel="Start Shopping" onAction={() => router.push("/shop")} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">My Cart</h1>
      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.productId} className="flex items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-2xl object-cover" />
              <div className="flex-1">
                <p className="font-bold text-green-950">{item.name}</p>
                <p className="text-sm text-gray-500">{item.storeName} • {formatPrice(item.price)} / {item.unit}</p>
                <div className="mt-2 flex items-center gap-3">
                  <button aria-label="Decrease" onClick={() => decrease(item.productId)} className="rounded-full border border-green-200 p-1.5"><Minus className="h-4 w-4" /></button>
                  <span className="w-6 text-center font-bold">{item.quantity}</span>
                  <button aria-label="Increase" onClick={() => increase(item.productId)} className="rounded-full border border-green-200 p-1.5"><Plus className="h-4 w-4" /></button>
                  <span className="text-xs text-gray-400">{item.stock} in stock</span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-extrabold text-green-800">{formatPrice(item.price * item.quantity)}</p>
                <button onClick={() => removeItem(item.productId)} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-red-500 hover:underline">
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="h-fit">
          <h2 className="font-extrabold text-green-950">Cart Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <p className="flex justify-between"><span>Total Quantity</span><span className="font-bold">{totalQuantity}</span></p>
            <p className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></p>
            <p className="flex justify-between"><span>Delivery Charge</span><span className="text-right">৳60 / ৳130<br /><span className="text-xs text-gray-500">Inside / Outside Dhaka, at checkout</span></span></p>
            <p className="flex justify-between border-t border-green-100 pt-3 text-lg font-extrabold"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></p>
          </div>
          <Button className="mt-5 w-full py-3" onClick={() => router.push("/checkout")}>
            Proceed to Checkout
          </Button>
          <Button variant="outline" className="mt-2 w-full py-3" onClick={() => router.push("/shop")}>
            Continue Shopping
          </Button>
        </Card>
      </div>
    </div>
  );
}
