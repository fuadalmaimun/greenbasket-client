// Shared TypeScript interfaces for the client (same shapes as the server).

export type Role = "admin" | "store-manager" | "customer";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  category: string;
  categoryName: string;
  unit: string;
  price: number;
  discountPrice?: number;
  stock: number;
  storeId: string;
  storeName: string;
  featured: boolean;
  rating: number;
  reviewsCount: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  unit: string;
  stock: number;
  storeId: string;
  storeName: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  storeId: string;
  storeName: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  deliveryArea?: string;
  deliveryChargeBdt?: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  status: string;
  storeId?: string;
  storeName?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
}

export interface MonthlySale {
  month: string;
  orders: number;
  revenue: number;
}
