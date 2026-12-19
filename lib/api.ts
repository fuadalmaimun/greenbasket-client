"use client";

// ---------------------------------------------------------------
// Axios API client for the Express server.
// - Request interceptor: attaches the Better Auth JWT as Bearer token
// - Response interceptor: on 401/403 sends the user to login
// ---------------------------------------------------------------
import axios from "axios";
import { seedCategories, seedProducts } from "./demoData";
import { Category, Product } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const api = axios.create({ baseURL: `${API_URL}/api` });

// IMPORTANT: never cache the token across requests. A cached token
// belongs to the previous account after logout/login as another user
// (no page reload), so /me would load and UPDATE the wrong profile
// (e.g. admin photo appearing on the manager profile). Always ask
// Better Auth for the current session's token.
async function getToken(): Promise<string> {
  try {
    const res = await fetch("/api/auth/token", { cache: "no-store" });
    if (!res.ok) return "";
    const data = await res.json();
    return data.token || "";
  } catch {
    return "";
  }
}

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if ((status === 401 || status === 403) && typeof window !== "undefined") {
      // Only redirect from private pages, not from public browsing
      if (window.location.pathname.startsWith("/dashboard")) {
        window.location.href = `/login?redirect=${window.location.pathname}`;
      }
    }
    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------
// Public data helpers with demo fallback:
// if the API server is down, public pages still show seed content.
// ---------------------------------------------------------------
export interface ProductListResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export async function fetchProducts(params: Record<string, string | number>): Promise<ProductListResult> {
  try {
    const { data } = await api.get("/products", { params });
    return data;
  } catch {
    // Demo fallback: filter the local seed products the same way
    let products = [...seedProducts];
    const search = String(params.search || "").toLowerCase();
    if (search) products = products.filter((p) => p.name.toLowerCase().includes(search));
    if (params.category && params.category !== "all")
      products = products.filter((p) => p.category === params.category);
    if (params.featured) products = products.filter((p) => p.featured);
    if (params.offers) products = products.filter((p) => p.discountPrice);
    const page = Number(params.page || 1);
    const limit = Number(params.limit || 12);
    return {
      products: products.slice((page - 1) * limit, page * limit),
      total: products.length,
      page,
      totalPages: Math.max(1, Math.ceil(products.length / limit)),
    };
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const { data } = await api.get("/categories");
    return data;
  } catch {
    return seedCategories;
  }
}

export async function fetchProduct(id: string) {
  try {
    const { data } = await api.get(`/products/${id}`);
    return data as { product: Product; related: Product[]; reviews: any[] };
  } catch {
    const product = seedProducts.find((p) => p._id === id);
    if (!product) throw new Error("Product not found");
    return {
      product,
      related: seedProducts.filter((p) => p.category === product.category && p._id !== id).slice(0, 4),
      reviews: [],
    };
  }
}

// Friendly error message from an API error
export function apiError(error: any, fallback = "Something went wrong. Please try again."): string {
  return error?.response?.data?.message || fallback;
}
