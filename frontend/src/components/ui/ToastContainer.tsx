import { AlertCircle, Check, X } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";

export function ToastContainer() {
  const toasts = useShopStore((s) => s.toasts);
  const dismissToast = useShopStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6">
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all ${
              isSuccess
                ? "border-[#BBE9D3] bg-[#DBF5E8] text-[#176044]"
                : "border-[#FBCFD5] bg-[#FFE5E8] text-[#9E2C39]"
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {isSuccess ? (
                <Check className="h-4 w-4" strokeWidth={2.5} />
              ) : (
                <AlertCircle className="h-4 w-4" strokeWidth={2.5} />
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-sm font-semibold leading-tight">{toast.title}</p>
              {toast.description && (
                <p className="text-xs opacity-90">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="shrink-0 rounded-lg p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

