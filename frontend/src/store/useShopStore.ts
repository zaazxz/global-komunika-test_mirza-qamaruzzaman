import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  TOKEN_STORAGE_KEY,
  createOrderRequest,
  fetchMeRequest,
  loginRequest,
  logoutRequest,
  registerUnauthorizedHandler,
} from "@/lib/api";
import type {
  AdminUser,
  CartItem,
  Order,
  Product,
  ProductCategory,
  ToastMessage,
} from "@/types/types";

interface ShopState {
  cart: CartItem[];
  lastOrder: Order | null;
  searchQuery: string;
  selectedCategory: "Semua" | ProductCategory;
  isCartOpen: boolean;
  toasts: ToastMessage[];
  adminUser: AdminUser | null;
  isAuthChecking: boolean;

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
      isAuthChecking: false,

      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      setCartOpen: (open) => set({ isCartOpen: open }),

      addToCart: (product, quantity = 1) => {
        if (product.stock <= 0) return;
        const { cart, pushToast } = get();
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
          set({
            cart: [...cart, { product, quantity: nextQty }],
          });
        }

        pushToast({
          type: "success",
          title: "Ditambahkan ke keranjang",
          description: `${product.name} (${nextQty})`,
        });
      },

      updateCartQuantity: (productId, quantity) => {
        const { cart } = get();
        const current = cart.find((item) => item.product.id === productId);
        if (!current) return;

        if (quantity <= 0) {
          set({
            cart: cart.filter((item) => item.product.id !== productId),
          });
          return;
        }

        const maxStock = Math.max(1, current.product.stock);
        const clampedQty = Math.min(quantity, maxStock);
        set({
          cart: cart.map((item) =>
            item.product.id === productId
              ? { ...item, quantity: clampedQty }
              : item,
          ),
        });
      },

      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.product.id !== productId),
        })),

      clearCart: () => set({ cart: [] }),

      syncCartWithProducts: (products) => {
        if (products.length === 0) return;
        const productMap = new Map(products.map((p) => [p.id, p]));
        set((state) => ({
          cart: state.cart
            .map((item) => {
              const fresh = productMap.get(item.product.id);
              if (!fresh) return item;
              return {
                product: fresh,
                quantity:
                  fresh.stock > 0 ? Math.min(item.quantity, fresh.stock) : item.quantity,
              };
            })
            .filter((item) => item.quantity > 0),
        }));
      },

      setLastOrder: (order) => set({ lastOrder: order }),

      checkoutOrder: async (customer) => {
        const { cart } = get();
        if (cart.length === 0) {
          return { ok: false, error: "Keranjang masih kosong" };
        }

        try {
          const order = await createOrderRequest({
            name: customer.name,
            phone: customer.phone,
            address: customer.address,
            items: cart.map((item) => ({
              product_id: Number(item.product.id),
              quantity: item.quantity,
            })),
          });

          set({
            lastOrder: order,
            cart: [],
          });

          return { ok: true, order };
        } catch (err: unknown) {
          const axiosErr = err as {
            response?: {
              data?: {
                message?: string;
                errors?: Record<string, string[]>;
              };
            };
          };
          const respData = axiosErr?.response?.data;
          return {
            ok: false,
            error: respData?.message ?? "Gagal membuat pesanan. Coba lagi.",
            fieldErrors: respData?.errors,
          };
        }
      },

      loginAdmin: async (email, password) => {
        const { token, user } = await loginRequest(email, password);
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        set({ adminUser: user });
      },

      checkAdminSession: async () => {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!token) {
          set({ adminUser: null });
          return false;
        }
        set({ isAuthChecking: true });
        try {
          const user = await fetchMeRequest();
          set({ adminUser: user, isAuthChecking: false });
          return true;
        } catch {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          set({ adminUser: null, isAuthChecking: false });
          return false;
        }
      },

      logoutAdmin: async () => {
        try {
          await logoutRequest();
        } catch {
          // Ignore network/token errors during logout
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
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3500);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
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

registerUnauthorizedHandler(() => {
  const state = useShopStore.getState();
  state.clearAdminSession();
  state.pushToast({
    type: "error",
    title: "Sesi berakhir",
    description: "Silakan masuk kembali.",
  });
  if (window.location.pathname.startsWith("/admin")) {
    window.location.href = "/login";
  }
});
