"use client";

// Cart + wishlist state. Saved in localStorage so a page reload
// does not empty the cart.
import {
  createContext, ReactNode, useContext, useEffect, useMemo, useState,
} from "react";
import { CartItem, Product } from "./types";
import { finalPrice } from "./utils";

interface CartContextType {
  items: CartItem[];
  wishlist: string[];
  addToCart: (product: Product, quantity?: number) => boolean;
  increase: (productId: string) => void;
  decrease: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  totalQuantity: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Load saved cart/wishlist once on first render
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("gb-cart") || "[]"));
      setWishlist(JSON.parse(localStorage.getItem("gb-wishlist") || "[]"));
    } catch {
      // ignore broken saved data
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("gb-cart", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("gb-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Returns false when stock is not enough
  function addToCart(product: Product, quantity = 1): boolean {
    const existing = items.find((i) => i.productId === product._id);
    const wanted = (existing?.quantity || 0) + quantity;
    if (wanted > product.stock) return false;

    if (existing) {
      setItems(items.map((i) =>
        i.productId === product._id ? { ...i, quantity: wanted } : i
      ));
    } else {
      setItems([...items, {
        productId: product._id,
        name: product.name,
        image: product.image,
        price: finalPrice(product),
        unit: product.unit,
        stock: product.stock,
        storeId: product.storeId,
        storeName: product.storeName,
        quantity,
      }]);
    }
    return true;
  }

  function increase(productId: string) {
    setItems(items.map((i) =>
      i.productId === productId && i.quantity < i.stock
        ? { ...i, quantity: i.quantity + 1 }
        : i
    ));
  }

  function decrease(productId: string) {
    setItems(items
      .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i))
      .filter((i) => i.quantity > 0));
  }

  function removeItem(productId: string) {
    setItems(items.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  function toggleWishlist(productId: string) {
    setWishlist(wishlist.includes(productId)
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId]);
  }

  const totalQuantity = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => Math.round(items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100,
    [items]
  );

  return (
    <CartContext.Provider value={{
      items, wishlist, addToCart, increase, decrease, removeItem,
      clearCart, toggleWishlist, totalQuantity, subtotal,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
