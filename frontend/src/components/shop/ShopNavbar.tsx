import { Search, ShieldCheck, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useShopStore } from "@/store/useShopStore";

interface ShopNavbarProps {
  showCartButton?: boolean;
}

export function ShopNavbar({ showCartButton = true }: ShopNavbarProps) {
  const navigate = useNavigate();
  const searchQuery = useShopStore((s) => s.searchQuery);
  const setSearchQuery = useShopStore((s) => s.setSearchQuery);
  const cart = useShopStore((s) => s.cart);
  const setCartOpen = useShopStore((s) => s.setCartOpen);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E0E3EE] bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:flex-nowrap sm:gap-6 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4438CA] text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#17192B]">
            MiniShop
          </span>
        </Link>

        <div className="order-3 flex w-full items-center sm:order-2 sm:max-w-2xl sm:flex-1">
          <label className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#555B73]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (window.location.pathname !== "/") {
                  navigate("/");
                }
              }}
              placeholder="Cari produk..."
              className="h-11 w-full rounded-xl border border-[#E0E3EE] bg-[#F7F8FC] pr-4 pl-10 text-sm text-[#17192B] placeholder:text-[#555B73] focus:border-[#4438CA] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3">
          {showCartButton && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex h-11 shrink-0 items-center gap-2.5 rounded-xl border border-[#E0E3EE] bg-white px-4 text-sm font-semibold text-[#17192B] transition-colors hover:bg-[#F7F8FC]"
            >
              <ShoppingBag className="h-4 w-4 text-[#555B73]" />
              <span>Keranjang</span>
              {totalItems > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4438CA] px-1.5 text-xs font-semibold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          )}

          <Link
            to="/admin/products"
            className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#E0E3EE] bg-white px-3.5 text-sm font-semibold text-[#555B73] transition-colors hover:bg-[#F7F8FC] hover:text-[#17192B]"
          >
            <ShieldCheck className="h-4 w-4 text-[#4438CA]" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

