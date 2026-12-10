import { useState, type ReactNode } from "react";
import { Box, LogOut, Menu, ReceiptText, ShoppingBag, Store, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useShopStore } from "@/store/useShopStore";

interface AdminLayoutProps {
  breadcrumb: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: "Produk", path: "/admin/products", icon: Box },
  { label: "Pesanan", path: "/admin/orders", icon: ReceiptText },
];

export function AdminLayout({ breadcrumb, children }: AdminLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const adminUser = useShopStore((s) => s.adminUser);
  const logoutAdmin = useShopStore((s) => s.logoutAdmin);

  const handleLogout = async () => {
    await logoutAdmin();
    navigate("/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4438CA] text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#17192B]">
              MiniShop
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="px-3 text-[11px] font-bold tracking-wider text-[#555B73] uppercase">
            RUANG KERJA
          </span>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#EEEDFF] font-semibold text-[#4438CA]"
                      : "text-[#555B73] hover:bg-[#F7F8FC] hover:text-[#17192B]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="flex flex-col gap-1 border-t border-[#E0E3EE] pt-4">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#555B73] transition-colors hover:bg-[#F7F8FC] hover:text-[#17192B]"
        >
          <Store className="h-4 w-4 shrink-0" />
          <span>Lihat Katalog</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#555B73] transition-colors hover:bg-[#FFE5E8] hover:text-[#9E2C39]"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F7F8FC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#E0E3EE] bg-white lg:flex lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-64 shrink-0 border-r border-[#E0E3EE] bg-white shadow-xl">
            {sidebarContent}
          </div>
          <div
            className="flex-1 bg-[#17192B]/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E0E3EE] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#555B73]">
              <span>Admin</span>
              <span>/</span>
              <span className="font-medium text-[#17192B]">{breadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEEDFF] text-xs font-bold text-[#4438CA]">
              {adminUser?.initials ?? "NP"}
            </span>
            <span className="hidden text-sm font-semibold text-[#17192B] sm:inline">
              {adminUser?.name ?? "Nadia Putri"}
            </span>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

