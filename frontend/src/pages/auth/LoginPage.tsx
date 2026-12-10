import { useState, type FormEvent } from "react";
import axios from "axios";
import { AlertCircle, Box, Loader2, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useShopStore } from "@/store/useShopStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const loginAdmin = useShopStore((s) => s.loginAdmin);

  const [email, setEmail] = useState("admin@minishop.id");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      nextErrors.email = "Kolom ini wajib diisi.";
    }
    if (!password.trim()) {
      nextErrors.password = "Kolom ini wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setAuthError(null);
    setIsSubmitting(true);

    try {
      await loginAdmin(email.trim(), password);
      navigate("/admin/products");
    } catch (err) {
      const resp = axios.isAxiosError(err) ? err.response?.data : undefined;
      if (resp?.errors) {
        setErrors({
          email: resp.errors.email?.[0],
          password: resp.errors.password?.[0],
        });
      }
      setAuthError(resp?.message ?? "Email atau kata sandi tidak valid.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <section className="flex flex-col justify-between gap-10 bg-[#1E1A4D] p-8 text-white sm:p-10 lg:w-[42%] lg:p-12">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#4438CA]">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">MiniShop</span>
        </div>

        <div className="flex max-w-md flex-col gap-5">
          <span className="text-xs font-bold tracking-wider text-white/70 uppercase">
            RUANG KERJA / MINISHOP
          </span>
          <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            Kelola toko dengan mudah.
          </h1>
          <p className="text-base leading-relaxed text-white/80">
            Pantau produk, persediaan, dan pesanan dari satu tempat.
          </p>
          <div className="mt-2 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#4438CA] shadow-lg">
            <Box className="h-10 w-10 text-white" strokeWidth={1.75} />
          </div>
        </div>

        <p className="text-xs text-white/60">© 2026 MiniShop</p>
      </section>

      {/* Right Form Panel */}
      <section className="flex flex-1 items-center justify-center bg-[#F7F8FC] p-6 sm:p-10">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-[#E0E3EE] bg-white p-7 sm:p-9">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-[#4438CA] uppercase">
              AKSES ADMIN
            </span>
            <h2 className="text-2xl font-bold text-[#17192B] sm:text-3xl">
              Masuk ke MiniShop
            </h2>
            <p className="text-sm text-[#555B73]">
              Gunakan akun admin untuk melanjutkan.
            </p>
          </div>

          {authError && (
            <div className="flex items-center gap-2.5 rounded-xl bg-[#FFE5E8] px-4 py-3 text-xs font-semibold text-[#9E2C39]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-xs font-semibold text-[#17192B]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  if (authError) setAuthError(null);
                }}
                placeholder="admin@minishop.id"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:outline-none ${
                  errors.email
                    ? "border-[#9E2C39] focus:border-[#9E2C39]"
                    : "border-[#E0E3EE] focus:border-[#4438CA]"
                }`}
              />
              {errors.email && (
                <p className="text-xs text-[#9E2C39]">{errors.email}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-password"
                className="text-xs font-semibold text-[#17192B]"
              >
                Kata sandi
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password)
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  if (authError) setAuthError(null);
                }}
                placeholder="Masukkan kata sandi"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm text-[#17192B] placeholder:text-[#555B73]/70 focus:outline-none ${
                  errors.password
                    ? "border-[#9E2C39] focus:border-[#9E2C39]"
                    : "border-[#E0E3EE] focus:border-[#4438CA]"
                }`}
              />
              {errors.password && (
                <p className="text-xs text-[#9E2C39]">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4438CA] text-sm font-semibold text-white transition-colors hover:bg-[#372BB3] disabled:opacity-80"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>

          <Link
            to="/"
            className="text-center text-xs font-medium text-[#555B73] hover:text-[#4438CA]"
          >
            ← Kembali ke Toko
          </Link>
        </div>
      </section>
    </div>
  );
}
