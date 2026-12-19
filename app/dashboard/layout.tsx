"use client";

// Dashboard layout: dark-green sidebar (role based) + page content.
import {
  CreditCard, FolderTree, Home, LayoutDashboard, Leaf, LogOut, Package,
  PlusCircle, Receipt, ShoppingBag, ShoppingCart, Store, User, Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { DashboardLoading } from "@/components/dashboard";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const MENUS: Record<string, { href: string; label: string; icon: any }[]> = {
  admin: [
    { href: "/dashboard/admin-home", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manage-users", label: "Manage Users", icon: Users },
    { href: "/dashboard/manage-categories", label: "Manage Categories", icon: FolderTree },
    { href: "/dashboard/all-orders", label: "All Orders", icon: ShoppingBag },
    { href: "/dashboard/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin-profile", label: "Profile", icon: User },
  ],
  "store-manager": [
    { href: "/dashboard/store-home", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/my-products", label: "My Store", icon: Store },
    { href: "/dashboard/add-product", label: "Add Product", icon: PlusCircle },
    { href: "/dashboard/manage-orders", label: "Manage Orders", icon: Package },
    { href: "/dashboard/store-profile", label: "Profile", icon: User },
  ],
  customer: [
    { href: "/dashboard/customer-home", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/my-cart", label: "My Cart", icon: ShoppingCart },
    { href: "/dashboard/my-orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/payment-history", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/customer-profile", label: "My Profile", icon: User },
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const user = session?.user as any;
  const role = user?.role || "customer";
  const menu = MENUS[role] || MENUS.customer;

  if (isPending) return <DashboardLoading />;

  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 md:gap-6 md:px-4 md:py-6">
      {/* Sidebar */}
      <aside className="sticky top-16 hidden h-[calc(100vh-6rem)] w-60 shrink-0 flex-col rounded-3xl bg-green-950 p-4 text-green-100 md:flex">
        <Link href="/" className="flex items-center gap-2 px-2 text-lg font-extrabold text-white">
          <span className="rounded-full bg-green-600 p-1.5"><Leaf className="h-4 w-4" /></span>
          GreenBasket
        </Link>
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-green-900/70 p-3">
          {user?.image
            ? // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
            : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 font-bold text-white">{user?.name?.charAt(0) || "G"}</span>}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{user?.name || "Guest"}</p>
            <p className="truncate text-xs capitalize text-green-300">
              {role === "store-manager" && user?.storeName ? user.storeName : role.replace("-", " ")}
            </p>
          </div>
        </div>
        <nav className="nice-scroll mt-5 flex-1 space-y-1 overflow-y-auto">
          {menu.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                pathname === href ? "bg-green-600 text-white" : "hover:bg-green-900"
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
          <Link href="/" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold hover:bg-green-900">
            <Home className="h-4 w-4" /> Back to Home
          </Link>
        </nav>
        <button
          onClick={async () => { await signOut(); router.push("/"); router.refresh(); }}
          className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-red-300 hover:bg-green-900"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </aside>

      {/* Mobile dashboard menu */}
      <div className="min-w-0 flex-1 px-4 py-5 md:px-0 md:py-0">
        <div className="nice-scroll mb-5 flex gap-2 overflow-x-auto md:hidden">
          {menu.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-bold",
                pathname === href ? "bg-green-600 text-white" : "border border-green-200 bg-white text-green-800"
              )}
            >
              {label}
            </Link>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
