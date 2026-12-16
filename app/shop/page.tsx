"use client";

// Shop page: category sidebar, offer banner, search (debounced),
// price + availability filters, sorting and server pagination.
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { Button, EmptyState, Input, ProductSkeleton, Select } from "@/components/ui";
import { fetchCategories, fetchProducts } from "@/lib/api";
import { cn } from "@/lib/utils";

function ShopContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // Debounce: wait 400ms after typing before searching the server
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const categories = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const products = useQuery({
    queryKey: ["products", debouncedSearch, category, minPrice, maxPrice, availability, sort, page],
    queryFn: () =>
      fetchProducts({
        search: debouncedSearch, category, minPrice, maxPrice,
        availability, sort, page, limit: 12,
      }),
  });

  const totalPages = products.data?.totalPages || 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Category sidebar */}
        <aside className="h-fit rounded-3xl border border-green-100 bg-white p-4 shadow-sm">
          <h2 className="font-extrabold text-green-950">Categories</h2>
          <div className="mt-3 space-y-1">
            <button
              onClick={() => { setCategory("all"); setPage(1); }}
              className={cn("w-full rounded-2xl px-3 py-2 text-left text-sm font-semibold", category === "all" ? "bg-green-100 text-green-800" : "hover:bg-green-50")}
            >
              All Categories
            </button>
            {(categories.data || []).map((c) => (
              <button
                key={c._id}
                onClick={() => { setCategory(c.slug); setPage(1); }}
                className={cn("w-full rounded-2xl px-3 py-2 text-left text-sm font-semibold", category === c.slug ? "bg-green-100 text-green-800" : "hover:bg-green-50")}
              >
                {c.name}
              </button>
            ))}
          </div>

          <h3 className="mt-6 font-extrabold text-green-950">Price Range</h3>
          <div className="mt-2 flex items-center gap-2">
            <Input type="number" min="0" placeholder="Min" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} />
            <span className="text-gray-400">-</span>
            <Input type="number" min="0" placeholder="Max" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} />
          </div>

          <h3 className="mt-6 font-extrabold text-green-950">Availability</h3>
          <Select className="mt-2 w-full" value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }}>
            <option value="">All products</option>
            <option value="in-stock">In stock</option>
            <option value="out-of-stock">Out of stock</option>
          </Select>
        </aside>

        <div>
          {/* Offer banner */}
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-green-700 to-green-500 p-8 text-white">
            <h1 className="text-3xl font-extrabold">Up to 50% OFF Fresh Deals!</h1>
            <p className="mt-1 text-green-100">Shop Smart. Save More.</p>
            <Button variant="outline" className="mt-4 border-white" onClick={() => setSort("price-low")}>
              Shop Now
            </Button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80"
              alt="Fresh grocery basket"
              className="absolute -right-6 top-0 hidden h-full w-72 object-cover opacity-90 md:block"
            />
          </div>

          {/* Search + sort bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex min-w-56 flex-1 items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2.5">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products by name..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <Select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="newest">Sort by: Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </Select>
          </div>

          <h2 className="mt-6 text-xl font-extrabold text-green-950">
            All Products ({products.data?.total ?? 0})
          </h2>

          {products.isLoading ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : products.data && products.data.products.length > 0 ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.data.products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                title="No products found"
                message="Try a different search word or clear the filters to see all groceries."
                actionLabel="Clear Filters"
                onAction={() => { setSearch(""); setCategory("all"); setMinPrice(""); setMaxPrice(""); setAvailability(""); }}
              />
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={cn(
                    "h-10 w-10 rounded-full text-sm font-bold",
                    page === i + 1 ? "bg-green-600 text-white" : "border border-green-200 bg-white text-green-800"
                  )}
                >
                  {i + 1}
                </button>
              ))}
              <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
