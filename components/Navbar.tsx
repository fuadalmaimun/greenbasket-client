"use client";

// Top navigation: logo, links, search, cart count, login/profile menu.
import { Heart, Leaf, LogOut, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "@/lib/auth-client";
import { useCart } from "@/lib/cart";
import { Button } from "./ui";

export function dashboardHome(role?: string): string {
  if (role === "admin") return "/dashboard/admin-home";
  if (role === "store-manager") return "/dashboard/store-home";
  return "/dashboard/customer-home";
}

export default function Navbar() {
  const { data: session } = useSession();
  const { totalQuantity } = useCart();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user as any;

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/shop?search=${encodeURIComponent(search)}`);
  }

  async function handleLogout() {
    await signOut();
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-green-950">
          <span className="rounded-full bg-green-600 p-1.5 text-white"><Leaf className="h-5 w-5" /></span>
          Green<span className="text-green-600">Basket</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-5 text-sm font-semibold text-gray-700 md:flex">
          <Link href="/" className="hover:text-green-700">Home</Link>
          <Link href="/shop" className="hover:text-green-700">Shop</Link>
          <Link href="/track-order" className="hover:text-green-700">Track Order</Link>
          {user && <Link href={dashboardHome(user.role)} className="hover:text-green-700">Dashboard</Link>}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden max-w-xs flex-1 items-center gap-2 rounded-full border border-green-200 px-3 py-1.5 sm:flex">
          <Search className="h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search groceries..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </form>

        <Link href="/wishlist" aria-label="Wishlist" className="relative rounded-full p-2 hover:bg-green-50">
          <Heart className="h-5 w-5 text-green-800" />
        </Link>
        <Link href="/dashboard/my-cart" aria-label="Cart" className="relative rounded-full p-2 hover:bg-green-50">
          <ShoppingCart className="h-5 w-5 text-green-800" />
          {totalQuantity > 0 && (
            <span className="absolute -right-0.5 -top-0.5 rounded-full bg-green-600 px-1.5 text-[11px] font-bold text-white">
              {totalQuantity}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 rounded-full border border-green-200 py-1 pl-1 pr-3">
              {user.image
                ? // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-700"><User className="h-4 w-4" /></span>}
              <span className="hidden max-w-24 truncate text-sm font-semibold sm:block">{user.name}</span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-green-100 bg-white p-2 shadow-lg">
                <p className="px-3 py-1 text-xs capitalize text-gray-500">{user.role?.replace("-", " ")}</p>
                <Link href={dashboardHome(user.role)} onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-green-50">Dashboard</Link>
                <Link href="/dashboard/my-orders" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-green-50">My Orders</Link>
                <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden text-sm font-semibold text-green-800 sm:block">Login</Link>
            <Button onClick={() => router.push("/register")}>Register</Button>
          </div>
        )}
      </div>
    </header>
  );
}
