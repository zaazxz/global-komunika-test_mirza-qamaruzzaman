import axios from "axios";
import type {
  AdminUser,
  Order,
  OrderItem,
  OrderStats,
  OrderStatus,
  PaginationMeta,
  Product,
  ProductCategory,
  ProductStats,
} from "@/types/types";

export const TOKEN_STORAGE_KEY = "minishop_token";

const baseURL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void) {
  onUnauthorizedCallback = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url ?? "");
    const isLoginRequest = requestUrl.includes("/auth/login");

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }
    return Promise.reject(error);
  },
);

/* -------------------------------------------------------------------------- */
/* Response Mappers (Backend snake_case -> Frontend camelCase)                */
/* -------------------------------------------------------------------------- */

interface RawProduct {
  id: string | number;
  name: string;
  category: ProductCategory;
  price: number | string;
  stock: number | string;
  short_description?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  image_url?: string | null;
  imageUrl?: string | null;
}

interface RawOrderItem {
  product_id?: string | number | null;
  name?: string;
  product_name?: string;
  category: ProductCategory;
  price: number | string;
  quantity: number | string;
  image_url?: string | null;
  imageUrl?: string | null;
}

interface RawOrder {
  id: string | number;
  order_code?: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  total: number | string;
  status: OrderStatus;
  date_label?: string;
  items?: RawOrderItem[];
}

export function mapProduct(raw: RawProduct): Product {
  const shortDesc =
    raw.short_description ??
    raw.shortDescription ??
    "Produk pilihan berkualitas.";
  return {
    id: String(raw.id),
    name: raw.name,
    category: raw.category,
    price: Number(raw.price),
    stock: Number(raw.stock),
    shortDescription: shortDesc,
    description: raw.description ?? shortDesc,
    imageUrl: raw.image_url ?? raw.imageUrl ?? null,
  };
}

export function mapOrderItem(raw: RawOrderItem, index: number): OrderItem {
  return {
    productId: raw.product_id ? String(raw.product_id) : `item-${index}`,
    name: raw.name ?? raw.product_name ?? "Produk",
    category: raw.category,
    price: Number(raw.price),
    quantity: Number(raw.quantity),
    imageUrl: raw.image_url ?? raw.imageUrl ?? null,
  };
}

export function mapOrder(raw: RawOrder): Order {
  const orderCode = raw.order_code ?? String(raw.id);
  return {
    id: String(raw.id),
    orderCode,
    customerName: raw.customer_name,
    customerPhone: raw.customer_phone,
    customerAddress: raw.customer_address,
    total: Number(raw.total),
    status: raw.status,
    dateLabel: raw.date_label ?? "",
    items: Array.isArray(raw.items) ? raw.items.map(mapOrderItem) : [],
  };
}

/* -------------------------------------------------------------------------- */
/* API Functions                                                              */
/* -------------------------------------------------------------------------- */

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post<{ token: string; user: AdminUser }>(
    "/auth/login",
    { email, password },
  );
  return data;
}

export async function fetchMeRequest() {
  const { data } = await api.get<AdminUser>("/auth/me");
  return data;
}

export async function logoutRequest() {
  await api.post("/auth/logout");
}

export async function fetchCatalogProducts(params: {
  category?: string;
  search?: string;
}): Promise<Product[]> {
  const query: Record<string, string> = {};
  if (params.category && params.category !== "Semua") {
    query.category = params.category;
  }
  if (params.search?.trim()) {
    query.search = params.search.trim();
  }
  const { data } = await api.get<{ data: RawProduct[] }>("/products", {
    params: query,
  });
  const list = Array.isArray(data.data) ? data.data : [];
  return list.map(mapProduct);
}

export async function createOrderRequest(payload: {
  name: string;
  phone: string;
  address: string;
  items: { product_id: number; quantity: number }[];
}): Promise<Order> {
  const { data } = await api.post<{ data: RawOrder }>("/orders", payload);
  return mapOrder(data.data);
}

export async function fetchOrderByCodeRequest(orderCode: string): Promise<Order> {
  const normalized = orderCode.replace(/^#/, "");
  const { data } = await api.get<{ data: RawOrder }>(
    `/orders/${encodeURIComponent(normalized)}`,
  );
  return mapOrder(data.data);
}

export async function fetchAdminProducts(params: {
  search?: string;
  page?: number;
  perPage?: number;
}): Promise<{
  products: Product[];
  meta: PaginationMeta;
  stats: ProductStats;
}> {
  const { data } = await api.get<{
    data: RawProduct[];
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
    stats: {
      total_products: number;
      low_stock: number;
      out_of_stock: number;
    };
  }>("/admin/products", {
    params: {
      search: params.search?.trim() || undefined,
      page: params.page ?? 1,
      per_page: params.perPage ?? 6,
    },
  });

  return {
    products: (data.data ?? []).map(mapProduct),
    meta: {
      currentPage: data.meta.current_page,
      lastPage: data.meta.last_page,
      perPage: data.meta.per_page,
      total: data.meta.total,
    },
    stats: {
      totalProducts: data.stats.total_products,
      lowStock: data.stats.low_stock,
      outOfStock: data.stats.out_of_stock,
    },
  };
}

export async function createAdminProduct(formData: FormData): Promise<Product> {
  const { data } = await api.post<{ data: RawProduct }>(
    "/admin/products",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapProduct(data.data);
}

export async function updateAdminProduct(
  id: string,
  formData: FormData,
): Promise<Product> {
  formData.append("_method", "PUT");
  const { data } = await api.post<{ data: RawProduct }>(
    `/admin/products/${id}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapProduct(data.data);
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await api.delete(`/admin/products/${id}`);
}

export async function fetchAdminOrders(params: {
  search?: string;
  page?: number;
  perPage?: number;
}): Promise<{
  orders: Order[];
  meta: PaginationMeta;
  stats: OrderStats;
}> {
  const { data } = await api.get<{
    data: RawOrder[];
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
    stats: {
      total_orders: number;
      processing: number;
      confirmed: number;
    };
  }>("/admin/orders", {
    params: {
      search: params.search?.trim() || undefined,
      page: params.page ?? 1,
      per_page: params.perPage ?? 6,
    },
  });

  return {
    orders: (data.data ?? []).map(mapOrder),
    meta: {
      currentPage: data.meta.current_page,
      lastPage: data.meta.last_page,
      perPage: data.meta.per_page,
      total: data.meta.total,
    },
    stats: {
      totalOrders: data.stats.total_orders,
      processing: data.stats.processing,
      confirmed: data.stats.confirmed,
    },
  };
}

export async function fetchAdminOrderDetail(id: string): Promise<Order> {
  const { data } = await api.get<{ data: RawOrder }>(
    `/admin/orders/${encodeURIComponent(id)}`,
  );
  return mapOrder(data.data);
}

export async function updateAdminOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<Order> {
  const { data } = await api.patch<{ data: RawOrder }>(
    `/admin/orders/${encodeURIComponent(id)}/status`,
    { status },
  );
  return mapOrder(data.data);
}

