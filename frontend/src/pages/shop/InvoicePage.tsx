import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ShopNavbar } from "@/components/shop/ShopNavbar";
import { ProductMedia } from "@/components/ui/ProductMedia";
import { fetchOrderByCodeRequest } from "@/lib/api";
import { useShopStore } from "@/store/useShopStore";
import type { Order } from "@/types/types";
import { formatRupiah } from "@/utils/format";

export default function InvoicePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const lastOrder = useShopStore((s) => s.lastOrder);
  const setLastOrder = useShopStore((s) => s.setLastOrder);

  const codeParam = searchParams.get("code");
  const needsFetch = Boolean(
    codeParam &&
      (!lastOrder ||
        lastOrder.orderCode.replace(/^#/, "") !== codeParam.replace(/^#/, "")),
  );
  const [order, setOrder] = useState<Order | null>(lastOrder);
  const [isLoading, setIsLoading] = useState(needsFetch);

  useEffect(() => {
    if (!codeParam || !needsFetch) return;
    let active = true;
    fetchOrderByCodeRequest(codeParam)
      .then((fetched) => {
        if (!active) return;
        setOrder(fetched);
        setLastOrder(fetched);
      })
      .catch(() => {
        // Fallback to stored lastOrder if any
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [codeParam, needsFetch, setLastOrder]);

  const firstName = order?.customerName.split(" ")[0] || "Pelanggan";

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FC]">
      <ShopNavbar showCartButton={false} />

      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <section className="flex w-full flex-col items-center gap-5 rounded-2xl border border-[#E0E3EE] bg-white p-7 text-center sm:p-10">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <Loader2 className="h-8 w-8 animate-spin text-[#4438CA]" />
              <p className="text-sm text-[#555B73]">Memuat detail pesanan...</p>
            </div>
          ) : (
            <>
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DBF5E8] text-[#176044]">
                <Check className="h-7 w-7" strokeWidth={2.5} />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold tracking-wider text-[#176044] uppercase">
                  PESANAN DIKONFIRMASI
                </span>
                <h1 className="text-3xl font-bold text-[#17192B]">
                  Pesanan berhasil!
                </h1>
                <p className="text-sm text-[#555B73]">
                  Terima kasih, {firstName}! Pesananmu sudah kami terima.
                </p>
              </div>

              {order && (
                <div className="flex w-full flex-col gap-4 rounded-2xl border border-[#E0E3EE] bg-[#F7F8FC]/60 p-5 text-left">
                  <div className="flex items-center justify-between border-b border-[#E0E3EE] pb-3.5 text-sm">
                    <span className="text-[#555B73]">Nomor pesanan</span>
                    <span className="font-bold text-[#17192B]">
                      {order.orderCode}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {order.items.map((item) => (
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

                  <div className="flex items-center justify-between border-t border-[#E0E3EE] pt-3.5">
                    <span className="text-sm font-bold text-[#17192B]">
                      Total
                    </span>
                    <span className="text-lg font-bold text-[#4438CA]">
                      {formatRupiah(order.total)}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-1 flex h-11 w-full items-center justify-center rounded-xl bg-[#4438CA] text-sm font-semibold text-white transition-colors hover:bg-[#372BB3]"
              >
                Kembali Belanja
              </button>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
