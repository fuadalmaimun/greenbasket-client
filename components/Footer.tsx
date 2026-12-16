import { Leaf, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

// Footer shown on all public pages.
export default function Footer() {
  return (
    <footer className="mt-16 bg-green-950 text-green-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 text-xl font-extrabold text-white">
            <span className="rounded-full bg-green-600 p-1.5"><Leaf className="h-5 w-5" /></span>
            GreenBasket
          </p>
          <p className="mt-3 text-sm text-green-200">
            Fresh groceries from trusted local stores, delivered to your door
            quickly and safely.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-white">Quick Links</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-white">Shop</Link></li>
            <li><Link href="/track-order" className="hover:text-white">Track Order</Link></li>
            <li><Link href="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white">Categories</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/shop?category=fruits" className="hover:text-white">Fresh Fruits</Link></li>
            <li><Link href="/shop?category=vegetables" className="hover:text-white">Vegetables</Link></li>
            <li><Link href="/shop?category=dairy-eggs" className="hover:text-white">Dairy &amp; Eggs</Link></li>
            <li><Link href="/shop?category=bakery" className="hover:text-white">Bakery</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> 01300725948</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@greenbasket.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-green-900 py-4 text-center text-xs text-green-300">
        © {new Date().getFullYear()} GreenBasket. Fresh groceries, delivered with care.
      </div>
    </footer>
  );
}
