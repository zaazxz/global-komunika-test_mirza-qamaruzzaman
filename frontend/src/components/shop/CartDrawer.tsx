import { AlertTriangle, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ProductMedia } from "@/components/ui/ProductMedia";
import { useShopStore } from "@/store/useShopStore";
import { formatRupiah } from "@/utils/format";

export function CartDrawer() {
  const navigate = useNavigate();
  const isCartOpen = useShopStore((s) => s.isCartOpen);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const cart = useShopStore((s) => s.cart);
  const updateCartQuantity = useShopStore((s) => s.updateCartQuantity);
  const removeFromCart = useShopStore((s) => s.removeFromCart);

  if (!isCartOpen) return null;

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const stockLimitedItem = cart.find(
    (item) => item.quantity >= item.product.stock && item.product.stock > 0,
  );

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-[#17192B]/40 backdrop-blur-[1px]">
      <div
        className="flex-1"
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Keranjang"
        className="flex h-full w-full max-w-md flex-col justify-between bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E0E3EE] px-6 py-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-[#17192B]">Keranjang</h2>
            <p className="text-sm text-[#555B73]">{totalCount} produk</p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Tutup keranjang"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC] hover:text-[#17192B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E0E3EE] px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEEDFF] text-[#4438CA]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#17192B]">
                Keranjang masih kosong
              </h3>
              <p className="text-sm text-[#555B73]">
                Temukan produk favoritmu di katalog.
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-2 flex h-11 items-center justify-center rounded-xl bg-[#4438CA] px-6 text-sm font-semibold text-white hover:bg-[#372BB3]"
              >
                Kembali Belanja
              </button>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E0E3EE] bg-white p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <ProductMedia
                      category={item.product.category}
                      name={item.product.name}
                      imageUrl={item.product.imageUrl ?? undefined}
                      size="sm"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <p className="truncate text-sm font-bold text-[#17192B]">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-[#555B73]">
                        {item.quantity} × {formatRupiah(item.product.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.product.id, item.quantity - 1)
                        }
                        aria-label="Kurangi jumlah"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#555B73] hover:bg-[#F7F8FC]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-5 text-center text-sm font-semibold text-[#17192B]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.product.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.product.stock}
                        aria-label="Tambah jumlah"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E0E3EE] text-[#4438CA] hover:bg-[#EEEDFF] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="flex h-9 items-center justify-center rounded-xl bg-[#FFE5E8] px-3.5 text-xs font-semibold text-[#9E2C39] hover:bg-[#FBCFD5]"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}

              {stockLimitedItem && (
                <div className="flex items-center gap-2.5 rounded-xl bg-[#FFF0CA] px-4 py-3 text-xs font-semibold text-[#784509]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Maksimal stok tersedia: {stockLimitedItem.product.stock}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 pt-0">
            <div className="flex flex-col gap-4 rounded-2xl border border-[#E0E3EE] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#17192B]">Total</span>
                <span className="text-xl font-bold text-[#4438CA]">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate("/checkout");
                }}
                className="flex h-11 w-full items-center justify-center rounded-xl bg-[#4438CA] text-sm font-semibold text-white transition-colors hover:bg-[#372BB3]"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

