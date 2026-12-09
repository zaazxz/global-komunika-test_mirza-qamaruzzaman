import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import "./App.css";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { ToastContainer } from "@/components/ui/ToastContainer";
import routes from "@/routes/routes";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      {routes.map(({ path, element: PageComponent, requiresAuth }) => (
        <Route
          key={path}
          path={path}
          element={
            requiresAuth ? (
              <RequireAuth>
                <PageComponent />
              </RequireAuth>
            ) : (
              <PageComponent />
            )
          }
        />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <CartDrawer />
    <ToastContainer />
  </BrowserRouter>,
);
