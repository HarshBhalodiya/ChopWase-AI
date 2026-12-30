import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import CustomerLayout from "./layouts/CustomerLayout";
import KitchenLayout from "./layouts/KitchenLayout";
import AdminLayout from "./layouts/AdminLayout";
import DesignSystem from "./features/DesignSystem";
import Login from "./features/Login";
import ProtectedRoute from "./features/ProtectedRoute";
import useAuthStore from "./store/auth";
import api from "./services/api";

function Hydrate() {
  const token = useAuthStore((s) => s.token);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clear = useAuthStore((s) => s.clear);
  useEffect(() => {
    if (token && !useAuthStore.getState().user) {
      api.get("/auth/me").then((r) => setAuth(token, r.data)).catch(() => clear());
    }
  }, []);
  return null;
}

export default function App() {
  return (
    <>
      <Hydrate />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route
          path="/customer/*"
          element={
            <ProtectedRoute allowedRoles={["customer", "admin"]}>
              <CustomerLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kitchen/*"
          element={
            <ProtectedRoute allowedRoles={["kitchen_staff", "admin"]}>
              <KitchenLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}