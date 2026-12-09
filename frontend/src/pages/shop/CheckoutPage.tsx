import { useState, type FormEvent } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ShopNavbar } from "@/components/shop/ShopNavbar";
import { ProductMedia } from "@/components/ui/ProductMedia";
import { useShopStore } from "@/store/useShopStore";
import { formatRupiah } from "@/utils/format";

interface CheckoutErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useShopStore((s) => s.cart);
  const checkoutOrder = useShopStore((s) => s.checkoutOrder);
  const setCartOpen = useShopStore((s) => s.setCartOpen);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: CheckoutErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Kolom ini wajib diisi.";
    }
    const digitsOnly = phone.replace(/\D/g, "");
    if (!digitsOnly) {
      nextErrors.phone = "Kolom ini wajib diisi.";
    } else if (digitsOnly.length < 10) {
      nextErrors.phone = "Nomor telepon minimal 10 digit.";
    }
    if (!address.trim()) {
      nextErrors.address = "Kolom ini wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStockError(null);
    setIsSubmitting(true);

    const result = await checkoutOrder({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    });
    setIsSubmitting(false);

    if ("error" in result) {
      if (result.fieldErrors) {
        setErrors({
          name: result.fieldErrors.name?.[0],
          phone: result.fieldErrors.phone?.[0],
          address: result.fieldErrors.address?.[0],
        });
      }
      setStockError(result.error);
      return;
    }

    const code = result.order.orderCode.replace(/^#/, "");
    navigate(`/invoice?code=${encodeURIComponent(code)}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FC]">
      <ShopNavbar showCartButton />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold tracking-wider text-[#4438CA] uppercase">
            02 / INFORMASI PENGIRIMAN
          </span>
          <h1 className="text-3xl font-bold text-[#17192B]">Checkout</h1>
          <p className="text-sm text-[#555B73]">
            Periksa detail pengiriman sebelum membuat pesanan.
          </p>
        </div>

        {/* Stock Error Banner */}
        {stockError && (
          <div className="flex items-center gap-2.5 rounded-xl bg-[#FFE5E8] px-4 py-3 text-sm font-semibold text-[#9E2C39]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{stockError}</span>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E0E3EE] bg-white px-6 py-14 text-center">
            <h2 className="text-lg font-bold text-[#17192B]">
              Keranjang masih kosong
            </h2>
            <p className="text-sm text-[#555B73]">
              Tambahkan produk terlebih dahulu sebelum melakukan checkout.
            </p>
            <Link
              to="/"
              className="mt-2 flex h-11 items-center justify-center rounded-xl bg-[#4438CA] px-6 text-sm font-semibold text-white hover:bg-[#372BB3]"
            >
              Kembali Belanja
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 lg:flex-row lg:items-start"
            noValidate
          >
            {/* Left: Shipping Address */}
            <section className="flex flex-1 flex-col gap-4 rounded-2xl border border-[#E0E3EE] bg-white p-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-bold text-[#17192B]">
                  Alamat pengiriman
                </h2>
                <p className="text-xs text-[#555B73]">
                  Semua kolom wajib diisi.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-name"
                  className="text-xs font-semibold text-[#17192B]"
                >
                  Nama
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name)
                      setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Masukkan nama lengkap"
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:outline-none ${
                    errors.name
                      ? "border-[#9E2C39]"
                      : "border-[#E0E3EE] focus:border-[#4438CA]"
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-[#9E2C39]">{errors.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-phone"
                  className="text-xs font-semibold text-[#17192B]"
                >
                  Telepon
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone)
                      setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="Contoh: 0812 3456 7890"
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:outline-none ${
                    errors.phone
                      ? "border-[#9E2C39]"
                      : "border-[#E0E3EE] focus:border-[#4438CA]"
                  }`}
                />
                {errors.phone && (
                  <p className="text-xs text-[#9E2C39]">{errors.phone}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-address"
                  className="text-xs font-semibold text-[#17192B]"
                >
                  Alamat
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address)
                      setErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  placeholder="Jalan, nomor rumah, kota, kode pos"
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:outline-none ${
                    errors.address
                      ? "border-[#9E2C39]"
                      : "border-[#E0E3EE] focus:border-[#4438CA]"
                  }`}
                />
                {errors.address && (
                  <p className="text-xs text-[#9E2C39]">{errors.address}</p>
                )}
              </div>
            </section>

            {/* Right: Order Summary */}
            <aside className="flex w-full shrink-0 flex-col gap-4 rounded-2xl border border-[#E0E3EE] bg-white p-6 lg:w-[380px]">
              <h2 className="text-lg font-bold text-[#17192B]">
                Ringkasan belanja
              </h2>

              <div className="flex flex-col gap-3">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3.5"
                  >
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
                ))}
              </div>

              <div className="flex flex-col gap-2.5 border-t border-[#E0E3EE] pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#555B73]">Subtotal</span>
                  <span className="font-semibold text-[#17192B]">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#555B73]">Ongkir</span>
                  <span className="font-semibold text-[#17192B]">Gratis</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E0E3EE] pt-4">
                <span className="text-sm font-bold text-[#17192B]">Total</span>
                <span className="text-xl font-bold text-[#4438CA]">
                  {formatRupiah(totalAmount)}
                </span>
              </div>

              {stockError ? (
                <button
                  type="button"
                  onClick={() => {
                    navigate("/");
                    setCartOpen(true);
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-xl border border-[#E0E3EE] bg-white text-sm font-semibold text-[#17192B] hover:bg-[#F7F8FC]"
                >
                  Kembali ke Keranjang
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4438CA] text-sm font-semibold text-white transition-colors hover:bg-[#372BB3] disabled:opacity-80"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <span>Buat pesanan</span>
                  )}
                </button>
              )}
            </aside>
          </form>
        )}
      </main>
    </div>
  );
}
