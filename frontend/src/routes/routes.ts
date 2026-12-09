import OrdersPage from "@/pages/admin/OrdersPage";
import ProductPage from "@/pages/admin/ProductPage";
import LoginPage from "@/pages/auth/LoginPage";
import CatalogPage from "@/pages/shop/CatalogPage";
import CheckoutPage from "@/pages/shop/CheckoutPage";
import InvoicePage from "@/pages/shop/InvoicePage";
import type { AppRouteItem } from "@/types/types";

export const routes: AppRouteItem[] = [
  {
    path: "/",
    label: "Catalog",
    element: CatalogPage,
    group: "shop",
  },
  {
    path: "/checkout",
    label: "Checkout",
    element: CheckoutPage,
    group: "shop",
  },
  {
    path: "/invoice",
    label: "Invoice",
    element: InvoicePage,
    group: "shop",
  },
  {
    path: "/login",
    label: "Login",
    element: LoginPage,
    group: "auth",
  },
  {
    path: "/admin/products",
    label: "Produk",
    element: ProductPage,
    group: "admin",
    requiresAuth: true,
  },
  {
    path: "/admin/orders",
    label: "Pesanan",
    element: OrdersPage,
    group: "admin",
    requiresAuth: true,
  },
];

export default routes;
