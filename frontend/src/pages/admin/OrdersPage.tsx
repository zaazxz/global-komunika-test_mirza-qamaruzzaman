import { useEffect, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, Loader2, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/Badge";
import { ProductMedia } from "@/components/ui/ProductMedia";
import {
  API_URL,
  TOKEN_STORAGE_KEY,
  useShopStore,
} from "@/store/useShopStore";
import type {
  Order,
  OrderStats,
  OrderStatus,
  PaginationMeta,
  ProductCategory,
} from "@/types/types";
import { formatRupiah } from "@/utils/format";

const PAGE_SIZE = 6;

const STATUS_BADGE: Record<
  OrderStatus,
  "green" | "amber" | "indigo" | "red"
> = {
  Dikonfirmasi: "green",
  Diproses: "amber",
  Dikirim: "indigo",
  Dibatalkan: "red",
};

interface RawOrder {
  id: string | number;
  order_code?: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  total: number | string;
  status: OrderStatus;
  date_label?: string;
  items?: {
    product_id?: string | number | null;
    name?: string;
    product_name?: string;
    category: ProductCategory;
    price: number | string;
    quantity: number | string;
    image_url?: string | null;
  }[];
}

function formatOrderFromApi(raw: RawOrder): Order {
  return {
    id: String(raw.id),
    orderCode: raw.order_code ?? String(raw.id),
    customerName: raw.customer_name,
    customerPhone: raw.customer_phone,
    customerAddress: raw.customer_address,
    total: Number(raw.total),
    status: raw.status,
    dateLabel: raw.date_label ?? "",
    items: (raw.items ?? []).map((item, idx) => ({
      productId: item.product_id ? String(item.product_id) : `item-${idx}`,
      name: item.name ?? item.product_name ?? "Produk",
      category: item.category,
      price: Number(item.price),
      quantity: Number(item.quantity),
      imageUrl: item.image_url ?? null,
    })),
  };
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const pushToast = useShopStore((s) => s.pushToast);
  const clearAdminSession = useShopStore((s) => s.clearAdminSession);

  const [orders, setOrders] = useState<Order[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    currentPage: 1,
    lastPage: 1,
    perPage: PAGE_SIZE,
    total: 0,
  });
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    processing: 0,
    confirmed: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  function handleAuthError(err: unknown) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      clearAdminSession();
      pushToast({
        type: "error",
        title: "Sesi berakhir",
        description: "Silakan masuk kembali.",
      });
      navigate("/login");
      return true;
    }
    return false;
  }

  useEffect(() => {
    const timer = setTimeout(async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      try {
        const res = await axios.get(`${API_URL}/admin/orders`, {
          params: {
            search: search.trim() || undefined,
            page,
            per_page: PAGE_SIZE,
          },
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const rawList: RawOrder[] = res.data.data ?? [];
        setOrders(rawList.map(formatOrderFromApi));
        setMeta({
          currentPage: res.data.meta.current_page,
          lastPage: res.data.meta.last_page,
          perPage: res.data.meta.per_page,
          total: res.data.meta.total,
        });
        setStats({
          totalOrders: res.data.stats.total_orders,
          processing: res.data.stats.processing,
          confirmed: res.data.stats.confirmed,
        });
      } catch (err) {
        if (!handleAuthError(err)) {
          pushToast({
            type: "error",
            title: "Gagal memuat pesanan",
            description: "Periksa koneksi lalu coba lagi.",
          });
        }
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, page, reloadKey]);

  async function openDetail(order: Order) {
    setSelectedOrder(order);
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    try {
      const res = await axios.get(
        `${API_URL}/admin/orders/${encodeURIComponent(order.id)}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setSelectedOrder(formatOrderFromApi(res.data.data));
    } catch (err) {
      handleAuthError(err);
    }
  }

  async function handleStatusChange(orderId: string, newStatus: OrderStatus) {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    setIsUpdatingStatus(true);
    try {
      const res = await axios.patch(
        `${API_URL}/admin/orders/${encodeURIComponent(orderId)}/status`,
        { status: newStatus },
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const updated = formatOrderFromApi(res.data.data);
      setSelectedOrder(updated);
      pushToast({
        type: "success",
        title: "Status diperbarui",
        description: `Pesanan ${updated.orderCode} diubah ke ${newStatus}.`,
      });
      setReloadKey((k) => k + 1);
    } catch (err) {
      if (!handleAuthError(err)) {
        pushToast({
          type: "error",
          title: "Gagal mengubah status",
          description: "Coba lagi beberapa saat.",
        });
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  const rangeStart =
    meta.total === 0 ? 0 : (meta.currentPage - 1) * meta.perPage + 1;
  const rangeEnd = Math.min(meta.currentPage * meta.perPage, meta.total);

  return (
    <AdminLayout breadcrumb="Pesanan">
      {/* Judul Halaman */}
      <div className="flex flex-col gap-1">
        <span className="text-xs font-bold tracking-wider text-[#4438CA] uppercase">
          MINISHOP / ADMIN
        </span>
        <h1 className="text-3xl font-bold text-[#17192B]">Kelola Pesanan</h1>
        <p className="text-sm text-[#555B73]">
          Lihat status dan rincian pesanan pelanggan.
        </p>
      </div>

      {/* Stat Cards (Flexbox) */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-[#E0E3EE] bg-white p-5">
          <span className="text-xs font-medium text-[#555B73]">
            Total pesanan
          </span>
          <span className="text-2xl font-bold text-[#4438CA]">
            {stats.totalOrders}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-[#E0E3EE] bg-white p-5">
          <span className="text-xs font-medium text-[#555B73]">Diproses</span>
          <span className="text-2xl font-bold text-[#784509]">
            {stats.processing}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 rounded-2xl border border-[#E0E3EE] bg-white p-5">
          <span className="text-xs font-medium text-[#555B73]">
            Dikonfirmasi
          </span>
          <span className="text-2xl font-bold text-[#176044]">
            {stats.confirmed}
          </span>
        </div>
      </div>

      {/* Kartu Tabel */}
      <section className="flex flex-col rounded-2xl border border-[#E0E3EE] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E0E3EE] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-[#17192B]">Daftar pesanan</h2>

          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#555B73]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari ID atau pembeli..."
              className="h-11 w-full rounded-xl border border-[#E0E3EE] bg-[#F7F8FC] pr-3.5 pl-10 text-sm text-[#17192B] placeholder:text-[#555B73] focus:border-[#4438CA] focus:bg-white focus:outline-none sm:w-64"
            />
          </label>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E0E3EE] bg-[#F7F8FC] text-xs font-semibold text-[#555B73]">
                <th className="px-5 py-3.5">ID Pesanan</th>
                <th className="px-5 py-3.5">Pembeli</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Tanggal</th>
                <th className="px-5 py-3.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E3EE] text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-[#555B73]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#4438CA]" />
                      <span>Memuat daftar pesanan...</span>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-[#555B73]"
                  >
                    Tidak ada pesanan yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-[#F7F8FC]/60"
                  >
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => void openDetail(order)}
                        className="font-semibold text-[#4438CA] hover:underline"
                      >
                        {order.orderCode}
                      </button>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#17192B]">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#17192B]">
                      {formatRupiah(order.total)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={STATUS_BADGE[order.status]}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-[#555B73]">
                      {order.dateLabel}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => void openDetail(order)}
                        className="flex h-9 items-center justify-center rounded-xl border border-[#E0E3EE] bg-white px-3.5 text-xs font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E0E3EE] px-5 py-4">
          <span className="text-xs text-[#555B73]">
            {rangeStart}–{rangeEnd} dari {meta.total} pesanan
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

      {/* Drawer Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-40 flex justify-end bg-[#17192B]/40 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={() => setSelectedOrder(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-label="Detail pesanan"
            className="flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#E0E3EE] pb-5">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold text-[#17192B]">
                  Detail pesanan
                </h2>
                <span className="text-sm font-bold text-[#4438CA]">
                  {selectedOrder.orderCode}
                </span>
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS_BADGE[selectedOrder.status]}>
                    {selectedOrder.status}
                  </Badge>
                  <select
                    aria-label="Ubah status pesanan"
                    disabled={isUpdatingStatus}
                    value={selectedOrder.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        selectedOrder.id,
                        e.target.value as OrderStatus,
                      )
                    }
                    className="h-7 rounded-lg border border-[#E0E3EE] bg-[#F7F8FC] px-2 text-xs font-medium text-[#555B73] focus:border-[#4438CA] focus:outline-none disabled:opacity-50"
                  >
                    <option value="Dikonfirmasi">Dikonfirmasi</option>
                    <option value="Diproses">Diproses</option>
                    <option value="Dikirim">Dikirim</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Tutup detail pesanan"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-[#E0E3EE] p-4">
              <h3 className="text-sm font-bold text-[#17192B]">
                Informasi pembeli
              </h3>
              <p className="text-sm font-semibold text-[#17192B]">
                {selectedOrder.customerName} · {selectedOrder.customerPhone}
              </p>
              <p className="text-xs text-[#555B73]">
                {selectedOrder.customerAddress}
              </p>
              <p className="text-xs text-[#555B73]">
                {selectedOrder.dateLabel}
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-[#E0E3EE] p-4">
              <h3 className="text-sm font-bold text-[#17192B]">Item pesanan</h3>

              <div className="flex flex-col gap-3">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3.5"
                  >
                    <ProductMedia
                      category={item.category}
                      name={item.name}
                      imageUrl={item.imageUrl ?? undefined}
                      size="sm"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <p className="truncate text-sm font-bold text-[#17192B]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#555B73]">
                        {item.quantity} × {formatRupiah(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-[#E0E3EE] pt-3">
                <span className="text-sm font-bold text-[#17192B]">Total</span>
                <span className="text-lg font-bold text-[#4438CA]">
                  {formatRupiah(selectedOrder.total)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </AdminLayout>
  );
}
