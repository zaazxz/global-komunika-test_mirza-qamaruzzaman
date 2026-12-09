import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Navigate } from "react-router-dom";
import { TOKEN_STORAGE_KEY } from "@/lib/api";
import { useShopStore } from "@/store/useShopStore";

export function RequireAuth({ children }: { children: ReactNode }) {
  const adminUser = useShopStore((s) => s.adminUser);
  const checkAdminSession = useShopStore((s) => s.checkAdminSession);

  const hasToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
  const [sessionValid, setSessionValid] = useState<boolean | null>(null);

  useEffect(() => {
    if (!hasToken || adminUser) return;
    let active = true;
    void checkAdminSession().then((ok) => {
      if (active) setSessionValid(ok);
    });
    return () => {
      active = false;
    };
  }, [hasToken, adminUser, checkAdminSession]);

  if (!hasToken || sessionValid === false) {
    return <Navigate to="/login" replace />;
  }

  if (!adminUser && sessionValid === null) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F8FC]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#4438CA]" />
          <p className="text-sm text-[#555B73]">Memverifikasi sesi admin...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
