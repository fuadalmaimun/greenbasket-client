"use client";

// One product card, used on Home, Shop, Wishlist and Related products.
import { Heart, ShoppingCart, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { Product } from "@/lib/types";
import { discountPercent, finalPrice, formatPrice } from "@/lib/utils";
import { Badge, Button, toastError, toastSuccess } from "./ui";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const router = useRouter();
  const percent = discountPercent(product);
  const wished = wishlist.includes(product._id);

  function handleAdd() {
    if (addToCart(product)) toastSuccess(`${product.name} added to cart`);
    else toastError("Not enough stock for this product");
  }

  return (
    <div className="group flex h-full flex-col rounded-3xl border border-green-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative overflow-hidden rounded-2xl bg-green-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className="h-40 w-full object-cover transition group-hover:scale-105"
          loading="lazy"
        />
        {percent > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-green-600 px-2 py-0.5 text-xs font-bold text-white">
            -{percent}%
          </span>
        )}
        <button
          aria-label="Add to wishlist"
          onClick={() => toggleWishlist(product._id)}
          className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow"
        >
          <Heart className={wished ? "h-4 w-4 fill-red-500 text-red-500" : "h-4 w-4 text-gray-400"} />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <span>{product.categoryName}</span>
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {product.rating} ({product.reviewsCount})
        </span>
      </div>

      <Link href={`/products/${product._id}`} className="mt-1 font-bold text-green-950 hover:text-green-700">
        {product.name}
      </Link>
      <p className="text-xs text-gray-500">{product.storeName} • per {product.unit}</p>

      <div className="mt-2 flex items-center gap-2">
        <span className="text-lg font-extrabold text-green-700">{formatPrice(finalPrice(product))}</span>
        {product.discountPrice && (
          <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
        )}
        {product.stock === 0
          ? <Badge tone="red">Out of stock</Badge>
          : product.stock <= 10
            ? <Badge tone="amber">Only {product.stock} left</Badge>
            : <Badge>In stock</Badge>}
      </div>

      <div className="mt-auto flex gap-2 pt-4">
        <Button className="flex-1" onClick={handleAdd} disabled={product.stock === 0}>
          <ShoppingCart className="h-4 w-4" /> Add to Cart
        </Button>
        <Button variant="outline" onClick={() => router.push(`/products/${product._id}`)}>
          Details
        </Button>
      </div>
    </div>
  );
}
