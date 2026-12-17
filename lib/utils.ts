import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// shadcn-style class name helper
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// $2.50 style price text
export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

// The price a customer actually pays (discount wins)
export function finalPrice(product: { price: number; discountPrice?: number }): number {
  return product.discountPrice ?? product.price;
}

// Discount percentage badge, e.g. -28%
export function discountPercent(product: { price: number; discountPrice?: number }): number {
  if (!product.discountPrice) return 0;
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
}

// Delivery charge: Inside Dhaka ৳60, Outside Dhaka ৳130.
// Product prices are in USD, so the taka charge is converted
// at ৳120 = $1 for the order total / Stripe payment.
export type DeliveryArea = "inside-dhaka" | "outside-dhaka";
export const DELIVERY_CHARGES: Record<DeliveryArea, { bdt: number; usd: number; label: string }> = {
  "inside-dhaka": { bdt: 60, usd: 0.5, label: "Inside Dhaka" },
  "outside-dhaka": { bdt: 130, usd: 1.08, label: "Outside Dhaka" },
};
