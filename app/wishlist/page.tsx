"use client";

// Wishlist page (bonus feature): saved favourite products.
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { EmptyState, ProductSkeleton } from "@/components/ui";
import { fetchProducts } from "@/lib/api";
import { useCart } from "@/lib/cart";

export default function WishlistPage() {
  const { wishlist } = useCart();
  const router = useRouter();
  const query = useQuery({
    queryKey: ["wishlist-products"],
    queryFn: () => fetchProducts({ limit: 48 }),
  });
  const products = (query.data?.products || []).filter((p) => wishlist.includes(p._id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-green-950">My Wishlist</h1>
      {query.isLoading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No Items Yet!" message="Tap the heart icon on any product to save it here for later." actionLabel="Start Shopping" onAction={() => router.push("/shop")} />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      )}
    </div>
  );
}
