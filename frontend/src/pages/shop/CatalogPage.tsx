import { useEffect, useState } from "react";
import axios from "axios";
import { AlertTriangle, Box, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Link } from "react-router-dom";
import { ShopNavbar } from "@/components/shop/ShopNavbar";
import { Badge } from "@/components/ui/Badge";
import { ProductMedia } from "@/components/ui/ProductMedia";
import { API_URL, useShopStore } from "@/store/useShopStore";
import type { Product, ProductCategory } from "@/types/types";
import { formatRupiah, getStockBadge } from "@/utils/format";

const CATEGORIES: ("Semua" | ProductCategory)[] = [
  "Semua",
  "Fashion",
  "Elektronik",
  "Makanan",
  "Aksesoris",
];

export default function CatalogPage() {
  const searchQuery = useShopStore((s) => s.searchQuery);
  const setSearchQuery = useShopStore((s) => s.setSearchQuery);
  const selectedCategory = useShopStore((s) => s.selectedCategory);
  const setSelectedCategory = useShopStore((s) => s.setSelectedCategory);
  const addToCart = useShopStore((s) => s.addToCart);
  const syncCartWithProducts = useShopStore((s) => s.syncCartWithProducts);

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const params: Record<string, string> = {};
        if (selectedCategory !== "Semua") params.category = selectedCategory;
        if (searchQuery.trim()) params.search = searchQuery.trim();

        const res = await axios.get(`${API_URL}/products`, {
          params,
          headers: { Accept: "application/json" },
        });

        const rawList = res.data.data ?? [];
        const mapped: Product[] = rawList.map(
          (item: {
            id: string | number;
            name: string;
            category: ProductCategory;
            price: number | string;
            stock: number | string;
            short_description?: string | null;
            description?: string | null;
            image_url?: string | null;
          }) => {
            const desc =
              item.short_description ?? "Produk pilihan berkualitas.";
            return {
              id: String(item.id),
              name: item.name,
              category: item.category,
              price: Number(item.price),
              stock: Number(item.stock),
              shortDescription: desc,
              description: item.description ?? desc,
              imageUrl: item.image_url ?? null,
            };
          },
        );

        setProducts(mapped);
        setHasError(false);

        if (selectedCategory === "Semua" && !searchQuery.trim()) {
          syncCartWithProducts(mapped);
        }
      } catch {
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchQuery, reloadKey]);

  function openDetail(product: Product) {
    setDetailProduct(product);
    setDetailQty(1);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FC]">
      <ShopNavbar showCartButton />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-7 sm:px-6 sm:py-8">
        {/* Hero Banner */}
        <section className="flex flex-col justify-between gap-6 rounded-3xl bg-[#EEEDFF] p-7 sm:flex-row sm:items-center sm:p-10">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-wider text-[#4438CA] uppercase">
              MINISHOP / TOKO ONLINE
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[#17192B] sm:text-[42px] sm:leading-tight">
              Temukan favoritmu.
            </h1>
            <p className="text-sm text-[#555B73] sm:text-base">
              Pilihan lokal untuk kebutuhan sehari-hari.
            </p>
          </div>

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white shadow-sm sm:h-24 sm:w-24">
            <ShoppingBag className="h-9 w-9 text-[#4438CA] sm:h-11 sm:w-11" />
          </div>
        </section>

        {/* Filter Kategori */}
        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`flex h-10 items-center justify-center rounded-full px-5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#4438CA] text-white"
                    : "border border-[#E0E3EE] bg-white text-[#555B73] hover:bg-[#F7F8FC] hover:text-[#17192B]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Judul Katalog */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#17192B]">Katalog produk</h2>
          {!isLoading && !hasError && products.length > 0 && (
            <span className="text-xs text-[#555B73]">
              {products.length} produk
            </span>
          )}
        </div>

        {/* Loading Skeleton / Error / Empty / Daftar Produk (Flexbox only) */}
        {isLoading ? (
          <div className="flex flex-wrap gap-5">
            {Array.from({ length: 4 }, (_, idx) => idx).map((idx) => (
              <div
                key={idx}
                className="flex w-full animate-pulse flex-col gap-4 rounded-2xl border border-[#E0E3EE] bg-white p-4 sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
              >
                <div className="h-44 w-full rounded-xl bg-[#E0E3EE]/70" />
                <div className="flex flex-col gap-2.5">
                  <div className="h-3 w-16 rounded-full bg-[#E0E3EE]/80" />
                  <div className="h-4 w-3/4 rounded-full bg-[#E0E3EE]/80" />
                  <div className="h-3 w-full rounded-full bg-[#E0E3EE]/60" />
                </div>
                <div className="mt-2 h-11 w-full rounded-xl bg-[#E0E3EE]/80" />
              </div>
            ))}
          </div>
        ) : hasError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E0E3EE] bg-white px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFE5E8] text-[#9E2C39]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#17192B]">
              Katalog gagal dimuat
            </h3>
            <p className="text-sm text-[#555B73]">
              Periksa koneksi lalu coba lagi.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setReloadKey((k) => k + 1);
              }}
              className="mt-1 flex h-10 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-5 text-xs font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
            >
              Coba lagi
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E0E3EE] bg-white px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEEDFF] text-[#4438CA]">
              <Box className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#17192B]">
              Tidak ada produk
            </h3>
            <p className="text-sm text-[#555B73]">
              Coba kata kunci atau kategori lain.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="mt-1 flex h-10 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-5 text-xs font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
            >
              Lihat semua produk
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-5">
            {products.map((product) => {
              const stockBadge = getStockBadge(product.stock);
              const outOfStock = product.stock <= 0;

              return (
                <article
                  key={product.id}
                  onClick={() => openDetail(product)}
                  className="flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E0E3EE] bg-white transition-shadow hover:shadow-md sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
                >
                  <ProductMedia
                    category={product.category}
                    name={product.name}
                    imageUrl={product.imageUrl ?? undefined}
                  />

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="flex flex-col items-start gap-2">
                      <Badge variant="indigo">{product.category}</Badge>
                      <h3 className="text-base font-bold text-[#17192B]">
                        {product.name}
                      </h3>
                      <p className="text-lg font-bold text-[#4438CA]">
                        {formatRupiah(product.price)}
                      </p>
                      <p className="text-xs leading-relaxed text-[#555B73]">
                        {product.shortDescription}
                      </p>
                      <Badge variant={stockBadge.variant} className="mt-1">
                        {stockBadge.label}
                      </Badge>
                    </div>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, 1);
                      }}
                      className={`flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                        outOfStock
                          ? "cursor-not-allowed bg-[#E0E3EE] text-[#555B73]"
                          : "bg-[#4438CA] text-white hover:bg-[#372BB3]"
                      }`}
                    >
                      {outOfStock ? "Stok habis" : "Tambah ke Keranjang"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E0E3EE] bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 text-xs sm:px-6">
          <span className="font-bold text-[#17192B]">MiniShop</span>
          <div className="flex items-center gap-4 text-[#555B73]">
            <Link
              to="/admin/products"
              className="font-medium text-[#4438CA] hover:underline"
            >
              Panel Admin
            </Link>
            <span>© 2026 MiniShop</span>
          </div>
        </div>
      </footer>

      {/* Modal Detail Produk */}
      {detailProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#17192B]/40 p-4 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={detailProduct.name}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col gap-5 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-[#4438CA] uppercase">
                DETAIL PRODUK
              </span>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Tutup detail produk"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-6 md:flex-row md:items-stretch">
              <div className="flex md:w-1/2">
                <ProductMedia
                  category={detailProduct.category}
                  name={detailProduct.name}
                  imageUrl={detailProduct.imageUrl ?? undefined}
                  size="lg"
                  className="min-h-[240px] md:min-h-[320px]"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-6">
                <div className="flex flex-col items-start gap-3">
                  <Badge variant="indigo">{detailProduct.category}</Badge>
                  <h2 className="text-2xl font-bold text-[#17192B] sm:text-3xl">
                    {detailProduct.name}
                  </h2>
                  <p className="text-xl font-bold text-[#4438CA]">
                    {formatRupiah(detailProduct.price)}
                  </p>
                  <p className="text-sm leading-relaxed text-[#555B73]">
                    {detailProduct.description}
                  </p>
                  <Badge
                    variant={
                      detailProduct.stock <= 0
                        ? "red"
                        : detailProduct.stock <= 3
                          ? "amber"
                          : "green"
                    }
                  >
                    {detailProduct.stock <= 0
                      ? "Stok habis"
                      : `Stok tersedia: ${detailProduct.stock}`}
                  </Badge>
                </div>

                <div className="flex flex-col gap-4 border-t border-[#E0E3EE] pt-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-[#17192B]">
                      Jumlah
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={detailQty <= 1}
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                        aria-label="Kurangi jumlah"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC] disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-semibold text-[#17192B]">
                        {detailQty}
                      </span>
                      <button
                        type="button"
                        disabled={
                          detailProduct.stock <= 0 ||
                          detailQty >= detailProduct.stock
                        }
                        onClick={() =>
                          setDetailQty((q) =>
                            Math.min(detailProduct.stock, q + 1),
                          )
                        }
                        aria-label="Tambah jumlah"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#4438CA] hover:bg-[#EEEDFF] disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={detailProduct.stock <= 0}
                    onClick={() => {
                      addToCart(detailProduct, detailQty);
                      setDetailProduct(null);
                    }}
                    className={`flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                      detailProduct.stock <= 0
                        ? "cursor-not-allowed bg-[#E0E3EE] text-[#555B73]"
                        : "bg-[#4438CA] text-white hover:bg-[#372BB3]"
                    }`}
                  >
                    {detailProduct.stock <= 0
                      ? "Stok habis"
                      : "Tambah ke Keranjang"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
