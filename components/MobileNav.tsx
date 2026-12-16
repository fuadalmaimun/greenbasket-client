"use client";

// Bottom navigation for mobile (like the design reference).
import { Heart, Home, LayoutDashboard, ShoppingCart, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

export default function MobileNav() {
  const pathname = usePathname();
  const { totalQuantity } = useCart();
  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/shop", label: "Shop", icon: Store },
    { href: "/dashboard/my-cart", label: "Cart", icon: ShoppingCart },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/customer-home", label: "Dashboard", icon: LayoutDashboard },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-green-100 bg-white md:hidden">
      <div className="grid grid-cols-5">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold",
              pathname === href ? "text-green-700" : "text-gray-500"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
            {label === "Cart" && totalQuantity > 0 && (
              <span className="absolute right-4 top-1 rounded-full bg-green-600 px-1.5 text-[10px] font-bold text-white">
                {totalQuantity}
              </span>
            )}
          </Link>
        ))}
      </div>
    </nav>
  );
}
