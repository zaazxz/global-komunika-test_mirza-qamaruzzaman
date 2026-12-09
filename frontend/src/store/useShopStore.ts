import axios from "axios";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AdminUser,
  CartItem,
  Order,
  Product,
  ProductCategory,
  ToastMessage,
} from "@/types/types";

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";
export const TOKEN_STORAGE_KEY = "minishop_token";

interface ShopState {
  cart: CartItem[];
  lastOrder: Order | null;
  searchQuery: string;
  selectedCategory: "Semua" | ProductCategory;
  isCartOpen: boolean;
  toasts: ToastMessage[];
  adminUser: AdminUser | null;

  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: "Semua" | ProductCategory) => void;
  setCartOpen: (open: boolean) => void;

  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  syncCartWithProducts: (products: Product[]) => void;

  setLastOrder: (order: Order | null) => void;
  checkoutOrder: (customer: {
    name: string;
    phone: string;
    address: string;
  }) => Promise<
    | { ok: true; order: Order }
    | { ok: false; error: string; fieldErrors?: Record<string, string[]> }
  >;

  loginAdmin: (email: string, password: string) => Promise<void>;
  checkAdminSession: () => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  clearAdminSession: () => void;

  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      lastOrder: null,
      searchQuery: "",
      selectedCategory: "Semua",
      isCartOpen: false,
      toasts: [],
      adminUser: null,

      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      setCartOpen: (open) => set({ isCartOpen: open }),

      addToCart: (product, quantity = 1) => {
        if (product.stock <= 0) return;

        const cart = get().cart;
        const existing = cart.find((item) => item.product.id === product.id);
        const nextQty = Math.min(
          product.stock,
          (existing?.quantity ?? 0) + quantity,
        );

        if (existing) {
          set({
            cart: cart.map((item) =>
              item.product.id === product.id
                ? { ...item, product, quantity: nextQty }
                : item,
            ),
          });
        } else {
          set({ cart: [...cart, { product, quantity: nextQty }] });
        }

        get().pushToast({
          type: "success",
          title: "Ditambahkan ke keranjang",
          description: `${product.name} (${nextQty})`,
        });
      },

      updateCartQuantity: (productId, quantity) => {
        const cart = get().cart;
        const item = cart.find((c) => c.product.id === productId);
        if (!item) return;

        if (quantity <= 0) {
          set({ cart: cart.filter((c) => c.product.id !== productId) });
          return;
        }

        const maxStock = Math.max(1, item.product.stock);
        const clampedQty = Math.min(quantity, maxStock);

        set({
          cart: cart.map((c) =>
            c.product.id === productId ? { ...c, quantity: clampedQty } : c,
          ),
        });
      },

      removeFromCart: (productId) => {
        set({
          cart: get().cart.filter((item) => item.product.id !== productId),
        });
      },

      clearCart: () => set({ cart: [] }),

      syncCartWithProducts: (products) => {
        if (products.length === 0) return;

        const nextCart = get().cart.map((item) => {
          const fresh = products.find((p) => p.id === item.product.id);
          if (!fresh) return item;
          return {
            product: fresh,
            quantity:
              fresh.stock > 0
                ? Math.min(item.quantity, fresh.stock)
                : item.quantity,
          };
        });

        set({ cart: nextCart });
      },

      setLastOrder: (order) => set({ lastOrder: order }),

      checkoutOrder: async (customer) => {
        const cart = get().cart;
        if (cart.length === 0) {
          return { ok: false, error: "Keranjang masih kosong" };
        }

        try {
          const res = await axios.post(
            `${API_URL}/orders`,
            {
              name: customer.name,
              phone: customer.phone,
              address: customer.address,
              items: cart.map((item) => ({
                product_id: Number(item.product.id),
                quantity: item.quantity,
              })),
            },
            { headers: { Accept: "application/json" } },
          );

          const raw = res.data.data;
          const order: Order = {
            id: String(raw.id),
            orderCode: raw.order_code ?? String(raw.id),
            customerName: raw.customer_name,
            customerPhone: raw.customer_phone,
            customerAddress: raw.customer_address,
            total: Number(raw.total),
            status: raw.status,
            dateLabel: raw.date_label ?? "",
            items: (raw.items ?? []).map(
              (
                item: {
                  product_id?: string | number | null;
                  name?: string;
                  product_name?: string;
                  category: ProductCategory;
                  price: number | string;
                  quantity: number | string;
                  image_url?: string | null;
                },
                idx: number,
              ) => ({
                productId: item.product_id
                  ? String(item.product_id)
                  : `item-${idx}`,
                name: item.name ?? item.product_name ?? "Produk",
                category: item.category,
                price: Number(item.price),
                quantity: Number(item.quantity),
                imageUrl: item.image_url ?? null,
              }),
            ),

          };

          set({ lastOrder: order, cart: [] });
          return { ok: true, order };
        } catch (err) {
          const respData = axios.isAxiosError(err)
            ? err.response?.data
            : undefined;
          return {
            ok: false,
            error: respData?.message ?? "Gagal membuat pesanan. Coba lagi.",
            fieldErrors: respData?.errors,
          };
        }
      },

      loginAdmin: async (email, password) => {
        const res = await axios.post(
          `${API_URL}/auth/login`,
          { email, password },
          { headers: { Accept: "application/json" } },
        );
        localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
        set({ adminUser: res.data.user });
      },

      checkAdminSession: async () => {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!token) {
          set({ adminUser: null });
          return false;
        }

        try {
          const res = await axios.get(`${API_URL}/auth/me`, {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          });
          set({ adminUser: res.data });
          return true;
        } catch {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          set({ adminUser: null });
          return false;
        }
      },

      logoutAdmin: async () => {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        try {
          if (token) {
            await axios.post(
              `${API_URL}/auth/logout`,
              {},
              {
                headers: {
                  Accept: "application/json",
                  Authorization: `Bearer ${token}`,
                },
              },
            );
          }
        } catch {
          // Abaikan error saat logout
        } finally {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          set({ adminUser: null });
        }
      },

      clearAdminSession: () => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        set({ adminUser: null });
      },

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set({ toasts: [...get().toasts, { ...toast, id }] });
        setTimeout(() => {
          get().dismissToast(id);
        }, 3500);
      },

      dismissToast: (id) => {
        set({ toasts: get().toasts.filter((t) => t.id !== id) });
      },
    }),
    {
      name: "minishop-storage",
      partialize: (state) => ({
        cart: state.cart,
        lastOrder: state.lastOrder,
      }),
    },
  ),
);
