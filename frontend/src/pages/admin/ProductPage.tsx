import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/Badge";
import { ProductMedia } from "@/components/ui/ProductMedia";
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProduct,
} from "@/lib/api";
import { useShopStore } from "@/store/useShopStore";
import type {
  PaginationMeta,
  Product,
  ProductCategory,
  ProductStats,
} from "@/types/types";
import { formatRupiah, getStockBadge } from "@/utils/format";

const CATEGORIES: ProductCategory[] = [
  "Fashion",
  "Elektronik",
  "Makanan",
  "Aksesoris",
];

const PAGE_SIZE = 6;

interface ProductFormState {
  name: string;
  category: ProductCategory | "";
  price: string;
  stock: string;
  shortDescription: string;
  imageUrl?: string;
  imageFile?: File | null;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  category: "",
  price: "",
  stock: "0",
  shortDescription: "",
  imageUrl: undefined,
  imageFile: null,
};

export default function ProductPage() {
  const pushToast = useShopStore((s) => s.pushToast);

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    currentPage: 1,
    lastPage: 1,
    perPage: PAGE_SIZE,
    total: 0,
  });
  const [stats, setStats] = useState<ProductStats>({
    totalProducts: 0,
    lowStock: 0,
    outOfStock: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [formModalMode, setFormModalMode] = useState<"add" | "edit" | null>(
    null,
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ProductFormState, string>>
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetchAdminProducts({
        search: debouncedSearch,
        page,
        perPage: PAGE_SIZE,
      });
      setProducts(res.products);
      setMeta(res.meta);
      setStats(res.stats);
    } catch {
      pushToast({
        type: "error",
        title: "Gagal memuat produk",
        description: "Periksa koneksi lalu coba lagi.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, page, pushToast]);

  useEffect(() => {
    let active = true;
    fetchAdminProducts({
      search: debouncedSearch,
      page,
      perPage: PAGE_SIZE,
    })
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setMeta(res.meta);
        setStats(res.stats);
      })
      .catch(() => {
        if (active) {
          pushToast({
            type: "error",
            title: "Gagal memuat produk",
            description: "Periksa koneksi lalu coba lagi.",
          });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch, page, pushToast]);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setEditingId(null);
    setFormModalMode("add");
  };

  const openEditModal = (product: Product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      shortDescription: product.shortDescription,
      imageUrl: product.imageUrl ?? undefined,
      imageFile: null,
    });
    setFormErrors({});
    setEditingId(product.id);
    setFormModalMode("edit");
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm((prev) => ({ ...prev, imageUrl: url, imageFile: file }));
  };

  const handleSaveForm = async (e: FormEvent) => {
    e.preventDefault();
    const errors: Partial<Record<keyof ProductFormState, string>> = {};
    if (!form.name.trim()) errors.name = "Kolom ini wajib diisi.";
    if (!form.category) errors.category = "Kolom ini wajib diisi.";
    const numericPrice = Number(form.price.replace(/\D/g, ""));
    if (!numericPrice || numericPrice <= 0) errors.price = "Harga wajib diisi.";
    const numericStock = Number(form.stock);
    if (form.stock === "" || Number.isNaN(numericStock) || numericStock < 0) {
      errors.stock = "Stok tidak valid.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("category", form.category);
    formData.append("price", String(numericPrice));
    formData.append("stock", String(numericStock));
    const desc =
      form.shortDescription.trim() || "Produk pilihan berkualitas.";
    formData.append("short_description", desc);
    formData.append("description", desc);
    if (form.imageFile) {
      formData.append("image", form.imageFile);
    }

    setIsSaving(true);
    try {
      if (formModalMode === "edit" && editingId) {
        await updateAdminProduct(editingId, formData);
      } else {
        await createAdminProduct(formData);
      }
      pushToast({
        type: "success",
        title: "Produk disimpan",
        description: "Katalog sudah diperbarui.",
      });
      setFormModalMode(null);
      await loadProducts();
    } catch {
      pushToast({
        type: "error",
        title: "Perubahan gagal",
        description: "Coba simpan kembali.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      await deleteAdminProduct(deletingProduct.id);
      pushToast({
        type: "success",
        title: "Produk dihapus",
        description: "Katalog sudah diperbarui.",
      });
      setDeletingProduct(null);
      await loadProducts();
    } catch {
      pushToast({
        type: "error",
        title: "Gagal menghapus produk",
        description: "Coba lagi beberapa saat.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const rangeStart =
    meta.total === 0 ? 0 : (meta.currentPage - 1) * meta.perPage + 1;
  const rangeEnd = Math.min(meta.currentPage * meta.perPage, meta.total);

  return (
    <AdminLayout breadcrumb="Produk">
      {/* Page Title */}
      <div className="flex flex-col gap-1">
        <span className="text-xs font-bold tracking-wider text-[#4438CA] uppercase">
          MINISHOP / ADMIN
        </span>
        <h1 className="text-3xl font-bold text-[#17192B]">Kelola Produk</h1>
        <p className="text-sm text-[#555B73]">
          Atur produk, harga, dan stok yang tampil di katalog.
        </p>
      </div>

      {/* Stat Cards (Flexbox) */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-[#E0E3EE] bg-white p-5">
          <span className="text-xs font-medium text-[#555B73]">
            Total produk
          </span>
          <span className="text-2xl font-bold text-[#4438CA]">
            {stats.totalProducts}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-[#E0E3EE] bg-white p-5">
          <span className="text-xs font-medium text-[#555B73]">
            Stok menipis
          </span>
          <span className="text-2xl font-bold text-[#784509]">
            {stats.lowStock}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-[#E0E3EE] bg-white p-5">
          <span className="text-xs font-medium text-[#555B73]">Stok habis</span>
          <span className="text-2xl font-bold text-[#9E2C39]">
            {stats.outOfStock}
          </span>
        </div>
      </div>

      {/* Table Card */}
      <section className="flex flex-col rounded-2xl border border-[#E0E3EE] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E0E3EE] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-[#17192B]">Daftar produk</h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#555B73]" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama produk..."
                className="h-11 w-full rounded-xl border border-[#E0E3EE] bg-[#F7F8FC] pr-3.5 pl-10 text-sm text-[#17192B] placeholder:text-[#555B73] focus:border-[#4438CA] focus:bg-white focus:outline-none sm:w-64"
              />
            </label>

            <button
              type="button"
              onClick={openAddModal}
              className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4438CA] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#372BB3]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah produk</span>
            </button>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E0E3EE] bg-[#F7F8FC] text-xs font-semibold text-[#555B73]">
                <th className="px-5 py-3.5">Foto</th>
                <th className="px-5 py-3.5">Nama produk</th>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Harga</th>
                <th className="px-5 py-3.5">Stok</th>
                <th className="px-5 py-3.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E3EE] text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-[#555B73]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#4438CA]" />
                      <span>Memuat daftar produk...</span>
                    </div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-[#555B73]"
                  >
                    Tidak ada produk yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const badge = getStockBadge(product.stock);
                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-[#F7F8FC]/60"
                    >
                      <td className="px-5 py-3.5">
                        <ProductMedia
                          category={product.category}
                          name={product.name}
                          imageUrl={product.imageUrl ?? undefined}
                          size="sm"
                        />
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#17192B]">
                        {product.name}
                      </td>
                      <td className="px-5 py-3.5 text-[#555B73]">
                        {product.category}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#17192B]">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="flex h-9 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-3.5 text-xs font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            className="flex h-9 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-3.5 text-xs font-semibold text-[#9E2C39] hover:bg-[#FFE5E8]"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E0E3EE] px-5 py-4">
          <span className="text-xs text-[#555B73]">
            {rangeStart}–{rangeEnd} dari {meta.total} produk
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={meta.currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: meta.lastPage }, (_, idx) => idx + 1).map(
              (num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-semibold ${
                    num === meta.currentPage
                      ? "bg-[#4438CA] text-white"
                      : "border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC]"
                  }`}
                >
                  {num}
                </button>
              ),
            )}
            <button
              type="button"
              disabled={meta.currentPage >= meta.lastPage}
              onClick={() => setPage((p) => Math.min(meta.lastPage, p + 1))}
              aria-label="Halaman berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Add / Edit Product Modal */}
      {formModalMode && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#17192B]/40 p-4 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              formModalMode === "edit" ? "Edit produk" : "Tambah produk"
            }
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-[#17192B]">
                  {formModalMode === "edit" ? "Edit produk" : "Tambah produk"}
                </h2>
                <p className="text-sm text-[#555B73]">
                  Lengkapi informasi yang akan tampil di katalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormModalMode(null)}
                aria-label="Tutup modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveForm}
              className="mt-5 flex flex-col gap-4"
              noValidate
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#17192B]">
                  Nama produk
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Contoh: Kaos Katun Sora"
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:outline-none ${
                    formErrors.name
                      ? "border-[#9E2C39]"
                      : "border-[#E0E3EE] focus:border-[#4438CA]"
                  }`}
                />
                {formErrors.name && (
                  <p className="text-xs text-[#9E2C39]">{formErrors.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#17192B]">
                  Kategori
                </label>
                <select
                  value={form.category}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      category: e.target.value as ProductCategory | "",
                    }));
                    setFormErrors((prev) => ({ ...prev, category: undefined }));
                  }}
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#17192B] focus:outline-none ${
                    formErrors.category
                      ? "border-[#9E2C39]"
                      : "border-[#E0E3EE] focus:border-[#4438CA]"
                  }`}
                >
                  <option value="">Pilih kategori</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {formErrors.category && (
                  <p className="text-xs text-[#9E2C39]">
                    {formErrors.category}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="flex flex-1 flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#17192B]">
                    Harga
                  </label>
                  <div
                    className={`flex h-11 items-center rounded-xl border px-3.5 ${
                      formErrors.price
                        ? "border-[#9E2C39]"
                        : "border-[#E0E3EE] focus-within:border-[#4438CA]"
                    }`}
                  >
                    <span className="mr-1.5 text-sm text-[#555B73]">Rp</span>
                    <input
                      type="number"
                      min={0}
                      value={form.price}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, price: e.target.value }));
                        setFormErrors((prev) => ({
                          ...prev,
                          price: undefined,
                        }));
                      }}
                      placeholder="0"
                      className="w-full text-sm text-[#17192B] focus:outline-none"
                    />
                  </div>
                  {formErrors.price && (
                    <p className="text-xs text-[#9E2C39]">{formErrors.price}</p>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#17192B]">
                    Stok
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, stock: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, stock: undefined }));
                    }}
                    placeholder="0"
                    className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] focus:outline-none ${
                      formErrors.stock
                        ? "border-[#9E2C39]"
                        : "border-[#E0E3EE] focus:border-[#4438CA]"
                    }`}
                  />
                  {formErrors.stock && (
                    <p className="text-xs text-[#9E2C39]">{formErrors.stock}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#17192B]">
                  Deskripsi
                </label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      shortDescription: e.target.value,
                    }))
                  }
                  placeholder="Tulis deskripsi singkat"
                  className="h-11 w-full rounded-xl border border-[#E0E3EE] px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:border-[#4438CA] focus:outline-none"
                />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-11 w-full items-center gap-2.5 rounded-xl border border-[#E0E3EE] bg-white px-4 text-sm font-semibold text-[#4438CA] hover:bg-[#F7F8FC]"
              >
                <ImagePlus className="h-4 w-4" />
                <span>
                  {form.imageUrl || formModalMode === "edit"
                    ? "Ganti gambar"
                    : "Unggah gambar produk"}
                </span>
              </button>

              <div className="mt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormModalMode(null)}
                  className="flex h-11 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-5 text-sm font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#4438CA] px-5 text-sm font-semibold text-white hover:bg-[#372BB3] disabled:opacity-80"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {formModalMode === "edit"
                      ? "Simpan perubahan"
                      : "Tambah produk"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#17192B]/40 p-4 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hapus produk?"
            className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#17192B]">
                Hapus produk?
              </h2>
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                aria-label="Tutup modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE5E8] text-[#9E2C39]">
              <AlertTriangle className="h-5 w-5" />
            </div>

            <p className="text-sm leading-relaxed text-[#555B73]">
              <span className="font-medium text-[#17192B]">
                {deletingProduct.name}
              </span>{" "}
              akan dihapus dari katalog. Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="mt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="flex h-11 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-5 text-sm font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#9E2C39] px-5 text-sm font-semibold text-white hover:bg-[#82222D] disabled:opacity-80"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Hapus produk</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
