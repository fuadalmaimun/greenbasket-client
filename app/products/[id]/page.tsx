"use client";

// Product Details page (private): guests are sent to login first and
// come back here after login (redirect-back).
import { useQuery } from "@tanstack/react-query";
import { Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingCart, Star, Truck } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { Badge, Button, Card, EmptyState, Input, ProductSkeleton, toastError, toastSuccess } from "@/components/ui";
import { api, apiError, fetchProduct } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/lib/cart";
import { discountPercent, finalPrice, formatPrice } from "@/lib/utils";

export default function ProductDetailsPage() {
  const params = useParams();
  const id = String(params.id);
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Private route guard with redirect-back
  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/login?redirect=/products/${id}`);
    }
  }, [isPending, session, id, router]);

  const query = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
    enabled: Boolean(session),
  });

  // Reviews are purchaser-only: check if this customer bought the product,
  // so we can explain clearly instead of the form silently failing.
  const myOrders = useQuery({
    queryKey: ["my-orders-for-review"],
    queryFn: async () => (await api.get("/orders/my")).data as any[],
    enabled: Boolean(session),
  });
  const boughtThis = (myOrders.data || []).some((order) =>
    (order.items || []).some((item: any) => item.productId === id)
  );

  if (isPending || query.isLoading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 md:grid-cols-2">
        <ProductSkeleton /><ProductSkeleton />
      </div>
    );
  }

  if (!session) return null;

  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState title="Product not found" message="This product may have been removed by the store." actionLabel="Back to Shop" onAction={() => router.push("/shop")} />
      </div>
    );
  }

  const { product, related, reviews } = query.data;
  const percent = discountPercent(product);

  function handleAdd(goCheckout = false) {
    if (quantity > product.stock) {
      toastError(`Only ${product.stock} left in stock`);
      return;
    }
    if (addToCart(product, quantity)) {
      toastSuccess(`${product.name} added to cart`);
      if (goCheckout) router.push("/checkout");
    } else {
      toastError("Not enough stock for this quantity");
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      toastSuccess("Review submitted. Thank you!");
      setReviewError("");
      setComment("");
      query.refetch();
    } catch (error) {
      setReviewError(apiError(error));
      toastError(apiError(error));
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-sm text-gray-500">
        <Link href="/" className="hover:text-green-700">Home</Link> /{" "}
        <Link href={`/shop?category=${product.category}`} className="hover:text-green-700">{product.categoryName}</Link> /{" "}
        <span className="font-semibold text-green-800">{product.name}</span>
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-[2rem] border border-green-100 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.image} alt={product.name} className="h-96 w-full object-cover" />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {[product.image, product.image, product.image, product.image].map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt={`${product.name} view ${i + 1}`} className="h-20 w-full rounded-2xl border border-green-100 object-cover" />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-extrabold text-green-950">{product.name}</h1>
            <button aria-label="Wishlist" onClick={() => toggleWishlist(product._id)} className="rounded-full border border-green-200 bg-white p-2.5">
              <Heart className={wishlist.includes(product._id) ? "h-5 w-5 fill-red-500 text-red-500" : "h-5 w-5 text-gray-400"} />
            </button>
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {product.rating} ({product.reviewsCount} reviews) • {product.storeName}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-extrabold text-green-700">{formatPrice(finalPrice(product))}</span>
            {product.discountPrice && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <Badge>-{percent}% OFF</Badge>
              </>
            )}
            <span className="text-sm text-gray-500">per {product.unit}</span>
          </div>

          <p className="mt-4 leading-relaxed text-gray-600">{product.description}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <Card className="p-4"><p className="text-gray-500">Category</p><p className="font-bold">{product.categoryName}</p></Card>
            <Card className="p-4"><p className="text-gray-500">Store</p><p className="font-bold">{product.storeName}</p></Card>
            <Card className="p-4"><p className="text-gray-500">Stock</p><p className="font-bold">{product.stock} {product.unit}</p></Card>
            <Card className="p-4"><p className="text-gray-500">Availability</p><p className="font-bold">{product.stock > 0 ? "In Stock" : "Out of Stock"}</p></Card>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <span className="font-semibold">Quantity:</span>
            <div className="flex items-center gap-3 rounded-full border border-green-200 bg-white px-3 py-1.5">
              <button aria-label="Decrease" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus className="h-4 w-4" /></button>
              <span className="w-6 text-center font-bold">{quantity}</span>
              <button aria-label="Increase" onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}><Plus className="h-4 w-4" /></button>
            </div>
            <span className="text-sm text-gray-500">{product.stock} available</span>
          </div>

          <div className="mt-6 space-y-3">
            <Button className="w-full py-3.5 text-base" disabled={product.stock === 0} onClick={() => handleAdd(false)}>
              <ShoppingCart className="h-5 w-5" /> Add to Cart
            </Button>
            <Button variant="outline" className="w-full py-3.5 text-base" disabled={product.stock === 0} onClick={() => handleAdd(true)}>
              Buy Now
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap gap-5 text-sm text-gray-600">
            <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-green-600" /> Free delivery over $30</span>
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-600" /> Fresh guarantee</span>
            <span className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-green-600" /> Easy return</span>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-extrabold text-green-950">Customer Reviews</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No reviews yet. Buy this product and share your experience.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviews.map((review: any) => (
                <div key={review._id} className="border-b border-green-50 pb-3">
                  <p className="flex items-center gap-2 font-bold">{review.customerName}
                    <span className="flex">{Array.from({ length: review.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}</span>
                  </p>
                  <p className="text-sm text-gray-600">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <h2 className="text-xl font-extrabold text-green-950">Write a Review</h2>
          {!myOrders.isLoading && !boughtThis ? (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p className="font-bold">Only customers who bought this product can review it.</p>
              <p className="mt-1">Please order this product first. After ordering, you can come back here and write your review.</p>
            </div>
          ) : (
          <form onSubmit={submitReview} className="mt-4 space-y-3">
            <label className="block text-sm font-semibold">Your rating
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="mt-1 w-full rounded-2xl border border-green-200 px-3 py-2.5">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
              </select>
            </label>
            <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was this product?" required />
            {reviewError && (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{reviewError}</p>
            )}
            <Button type="submit">Submit Review</Button>
          </form>
          )}
        </Card>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold text-green-950">Related Products</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item._id} product={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
