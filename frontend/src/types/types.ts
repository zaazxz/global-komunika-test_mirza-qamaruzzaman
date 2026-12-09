import type { ComponentType } from "react";

export type ProductCategory = "Fashion" | "Elektronik" | "Makanan" | "Aksesoris";

export type OrderStatus = "Dikonfirmasi" | "Diproses" | "Dikirim" | "Dibatalkan";

export interface AppRouteItem {
  path: string;
  label: string;
  element: ComponentType;
  icon?: ComponentType<{ className?: string }>;
  group?: "shop" | "admin" | "auth";
  requiresAuth?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  shortDescription: string;
  description: string;
  imageUrl?: string | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  imageUrl?: string | null;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  total: number;
  status: OrderStatus;
  dateLabel: string;
  items: OrderItem[];
}

export interface AdminUser {
  id?: string | number;
  name: string;
  initials: string;
  email: string;
}

export interface PaginationMeta {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface ProductStats {
  totalProducts: number;
  lowStock: number;
  outOfStock: number;
}

export interface OrderStats {
  totalOrders: number;
  processing: number;
  confirmed: number;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error";
  title: string;
  description?: string;
}
