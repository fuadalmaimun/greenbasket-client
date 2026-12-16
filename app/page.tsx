"use client";

// Home page: hero slider, categories, featured products, offers,
// why choose us, how it works, testimonials and newsletter.
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, CreditCard,
  Headset, Leaf, Play, ShieldCheck, Star, Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { Button, Input, ProductSkeleton, toastSuccess } from "@/components/ui";
import { fetchCategories, fetchProducts } from "@/lib/api";

const SLIDES = [
  {
    title: "Fresh Groceries Delivered to Your Door",
    text: "Shop fresh, live healthy with GreenBasket. Your trusted grocery marketplace.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Up to 50% OFF on Fresh Deals",
    text: "Shop smart, save more. New offers from local stores every week.",
    image: "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Healthy Food for a Healthy Family",
    text: "Organic vegetables, fresh fruits and daily essentials in one basket.",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80",
  },
];

function SectionTitle({ title, link }: { title: string; link?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <h2 className="text-2xl font-extrabold text-green-950">{title}</h2>
      {link && (
        <Link href={link} className="flex items-center gap-1 text-sm font-semibold text-green-700 hover:underline">
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [email, setEmail] = useState("");

  // Auto-play the hero slider every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const categories = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const featured = useQuery({
    queryKey: ["featured"],
    queryFn: () => fetchProducts({ featured: "true", limit: 8 }),
  });
  const offers = useQuery({
    queryKey: ["offers"],
    queryFn: () => fetchProducts({ offers: "true", limit: 4 }),
  });

  return (
    <div>
      {/* ---------- Hero slider ---------- */}
      <section className="bg-gradient-to-br from-green-50 via-white to-green-100">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 lg:grid-cols-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45 }}
            >
              <p className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                <Leaf className="h-3.5 w-3.5" /> Fresh &amp; Healthy
              </p>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight text-green-950 md:text-5xl">
                {SLIDES[slide].title}
              </h1>
              <p className="mt-4 max-w-md text-gray-600">{SLIDES[slide].text}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/shop">
                  <Button className="px-7 py-3">Start Shopping <ArrowRight className="h-4 w-4" /></Button>
                </Link>
                <Link href="/track-order">
                  <Button variant="outline" className="px-7 py-3"><Play className="h-4 w-4" /> Track Order</Button>
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-3">
                <button aria-label="Previous slide" onClick={() => setSlide((slide + SLIDES.length - 1) % SLIDES.length)} className="rounded-full border border-green-200 bg-white p-2">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className={`h-2.5 rounded-full transition-all ${i === slide ? "w-8 bg-green-600" : "w-2.5 bg-green-200"}`}
                  />
                ))}
                <button aria-label="Next slide" onClick={() => setSlide((slide + 1) % SLIDES.length)} className="rounded-full border border-green-200 bg-white p-2">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SLIDES[slide].image} alt="Fresh groceries basket" className="h-80 w-full rounded-[2rem] object-cover shadow-xl md:h-96" />
            <div className="absolute -bottom-4 left-6 rounded-2xl bg-white px-4 py-3 shadow-lg">
              <p className="flex items-center gap-1 font-bold text-green-950">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 4.8 Rating
              </p>
              <p className="text-xs text-gray-500">from happy GreenBasket customers</p>
            </div>
          </motion.div>
        </div>

        <div className="mx-auto grid max-w-7xl gap-4 px-4 pb-10 sm:grid-cols-3">
          {[
            { icon: Truck, title: "Fast Delivery", text: "Within 2 hours" },
            { icon: CreditCard, title: "Secure Payment", text: "Stripe & Cash on Delivery" },
            { icon: Headset, title: "24/7 Support", text: "Always here to help" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm">
              <span className="rounded-2xl bg-green-100 p-3 text-green-700"><Icon className="h-6 w-6" /></span>
              <div>
                <p className="font-bold text-green-950">{title}</p>
                <p className="text-sm text-gray-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Shop by category ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <SectionTitle title="Shop by Category" link="/shop" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {(categories.data || []).map((category) => (
            <Link
              key={category._id}
              href={`/shop?category=${category.slug}`}
              className="rounded-3xl border border-green-100 bg-white p-3 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={category.image} alt={category.name} className="h-20 w-full rounded-2xl object-cover" loading="lazy" />
              <p className="mt-2 text-sm font-bold text-green-950">{category.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Featured products ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-4">
        <SectionTitle title="Featured Products" link="/shop" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : featured.data?.products.map((product) => (
                <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
        </div>
      </section>

      {/* ---------- Special offers ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="rounded-[2rem] bg-gradient-to-r from-green-700 to-green-500 p-8 text-white">
          <h2 className="text-3xl font-extrabold">Special Offers</h2>
          <p className="mt-1 text-green-100">Discounted fresh products from our stores. Use coupon FRESH10 for extra 10% off.</p>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {offers.isLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
            : offers.data?.products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>

      {/* ---------- Why choose + how it works ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-4">
        <SectionTitle title="Why Choose GreenBasket?" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Leaf, title: "Fresh and Quality Products", text: "Hand-picked groceries from trusted local stores every day." },
            { icon: BadgeCheck, title: "Affordable Prices", text: "Compare prices across stores and save with weekly offers." },
            { icon: Truck, title: "Fast Home Delivery", text: "Order in minutes and get groceries at your door within hours." },
            { icon: ShieldCheck, title: "Secure Payment System", text: "Pay safely with Stripe or choose Cash on Delivery." },
          ].map(({ icon: Icon, title, text }) => (
            <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
              <span className="inline-block rounded-2xl bg-green-100 p-3 text-green-700"><Icon className="h-6 w-6" /></span>
              <h3 className="mt-3 font-bold text-green-950">{title}</h3>
              <p className="mt-1 text-sm text-gray-500">{text}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 rounded-[2rem] bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-extrabold text-green-950">How It Works</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-4">
            {[
              "Create your account and choose your role",
              "Browse stores, search products and add to cart",
              "Checkout with delivery address and payment",
              "Track your order until it reaches your door",
            ].map((step, i) => (
              <div key={step} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 font-bold text-white">{i + 1}</span>
                <p className="text-sm font-medium text-gray-700">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Testimonials + newsletter ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <SectionTitle title="What Customers Say" />
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { name: "Ayesha Rahman", text: "Vegetables were super fresh and delivery was faster than I expected. GreenBasket is now my weekly grocery app." },
            { name: "Tanvir Hasan", text: "I compared prices from three stores in one place. The AI assistant even made my shopping list for me." },
            { name: "Sharmin Akter", text: "Checkout with Stripe was smooth and order tracking showed every step. Very easy for my family to use." },
          ].map((item) => (
            <div key={item.name} className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
              <p className="flex gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}</p>
              <p className="mt-3 text-sm text-gray-600">“{item.text}”</p>
              <p className="mt-4 font-bold text-green-950">{item.name}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-[2rem] bg-green-950 p-8 text-center text-white">
          <h2 className="text-2xl font-extrabold">Get Fresh Offers Every Week</h2>
          <p className="mt-1 text-green-200">Join the GreenBasket newsletter for discounts and new store updates.</p>
          <form
            className="mx-auto mt-6 flex max-w-md gap-2"
            onSubmit={(e) => { e.preventDefault(); toastSuccess("Thanks for subscribing!"); setEmail(""); }}
          >
            <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Your email address" />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </section>
    </div>
  );
}
