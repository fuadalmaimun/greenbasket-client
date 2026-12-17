"use client";

// Checkout: delivery form, coupon, COD / Stripe payment, order summary.
import { CreditCard, Loader2, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Button, Card, EmptyState, Input, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/lib/cart";
import { cn, DELIVERY_CHARGES, DeliveryArea, formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { items, subtotal, clearCart } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Stripe">("Stripe");
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>("inside-dhaka");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login?redirect=/checkout");
    if (session?.user) {
      const user = session.user as typeof session.user & { phone?: string; address?: string };
      // Prefill name, phone and address from the saved profile (editable)
      setForm((f) => ({
        name: f.name || user.name || "",
        phone: f.phone || user.phone || "",
        address: f.address || user.address || "",
      }));
    }
  }, [isPending, session, router]);

  const delivery = DELIVERY_CHARGES[deliveryArea];
  const deliveryCharge = subtotal === 0 ? 0 : delivery.usd;
  const discount = Math.round(subtotal * discountPercent) / 100;
  const total = Math.round((subtotal + deliveryCharge - discount) * 100) / 100;

  async function applyCoupon() {
    try {
      const { data } = await api.post("/coupons/validate", { code: couponCode });
      setDiscountPercent(data.discountPercent);
      toastSuccess(`Coupon applied: ${data.discountPercent}% off`);
    } catch (error) {
      setDiscountPercent(0);
      toastError(apiError(error, "Invalid coupon code"));
    }
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/orders", {
        name: form.name,
        phone: form.phone,
        address: form.address,
        paymentMethod,
        deliveryArea,
        couponCode: discountPercent ? couponCode : undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      if (data.checkoutUrl) {
        // Cart is cleared on the success page, so cancelling
        // Stripe payment does not lose the cart items.
        // Go to Stripe Checkout (or demo success page)
        window.location.href = data.checkoutUrl;
      } else {
        clearCart();
        toastSuccess("Order placed! Pay cash when your groceries arrive.");
        router.push(`/success?order=${data.order.orderNumber}`);
      }
    } catch (error) {
      toastError(apiError(error));
    } finally {
      setLoading(false);
    }
  }

  if (isPending) return <div className="py-16 text-center">Loading checkout...</div>;
  if (!session) return null;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState title="No Items Yet!" message="Looks like your cart is empty. Add some fresh groceries first." actionLabel="Start Shopping" onAction={() => router.push("/shop")} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-extrabold text-green-950">Checkout &amp; Payment</h1>
      <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-gray-500">
        <span className="text-green-700">Shipping</span><span className="h-px flex-1 bg-green-200" />
        <span className="text-green-700">Payment</span><span className="h-px flex-1 bg-green-200" />
        <span>Complete</span>
      </div>

      <form onSubmit={placeOrder} className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-extrabold text-green-950">Delivery Information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input required placeholder="Customer Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input required placeholder="Contact Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input required placeholder="Delivery Address" className="sm:col-span-2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <p className="mt-4 text-sm font-semibold">Delivery Area</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(Object.keys(DELIVERY_CHARGES) as DeliveryArea[]).map((area) => (
                <label key={area} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border p-3", deliveryArea === area ? "border-green-600 bg-green-50" : "border-green-100")}>
                  <input type="radio" name="deliveryArea" checked={deliveryArea === area} onChange={() => setDeliveryArea(area)} />
                  <span className="text-sm font-bold">{DELIVERY_CHARGES[area].label}</span>
                  <span className="ml-auto text-sm font-bold text-green-700">৳{DELIVERY_CHARGES[area].bdt}</span>
                </label>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-extrabold text-green-950">Payment Method</h2>
            <div className="mt-4 space-y-3">
              <label className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border p-4", paymentMethod === "Stripe" ? "border-green-600 bg-green-50" : "border-green-100")}>
                <input type="radio" name="payment" checked={paymentMethod === "Stripe"} onChange={() => setPaymentMethod("Stripe")} />
                <CreditCard className="h-5 w-5 text-green-700" />
                <span className="font-bold">Stripe</span>
                <span className="text-sm text-gray-500">Visa, Mastercard, Amex</span>
                <Badge>Secure</Badge>
              </label>
              <label className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border p-4", paymentMethod === "COD" ? "border-green-600 bg-green-50" : "border-green-100")}>
                <input type="radio" name="payment" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
                <Truck className="h-5 w-5 text-green-700" />
                <span className="font-bold">Cash on Delivery</span>
                <span className="text-sm text-gray-500">Pay when your order arrives</span>
              </label>
            </div>

            <div className="mt-5 flex gap-2">
              <Input placeholder="Coupon code (try FRESH10)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
              <Button type="button" variant="outline" onClick={applyCoupon}>Apply</Button>
            </div>
          </Card>
        </div>

        <Card className="h-fit">
          <h2 className="text-lg font-extrabold text-green-950">Order Summary</h2>
          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="h-12 w-12 rounded-xl object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-gray-500">{formatPrice(item.price)} × {item.quantity}</p>
                </div>
                <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2 border-t border-green-100 pt-4 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></p>
            <p className="flex justify-between"><span>Delivery Charge ({delivery.label})</span><span>৳{delivery.bdt} ({formatPrice(deliveryCharge)})</span></p>
            <p className="flex justify-between text-green-700"><span>Discount</span><span>-{formatPrice(discount)}</span></p>
            <p className="flex justify-between border-t border-green-100 pt-3 text-lg font-extrabold"><span>Total</span><span>{formatPrice(total)}</span></p>
          </div>
          <Button type="submit" className="mt-5 w-full py-3.5 text-base" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {paymentMethod === "Stripe" ? "Pay Now" : "Place Order"}
          </Button>
        </Card>
      </form>
    </div>
  );
}
