import { Routes, Route, Navigate, useParams } from "react-router-dom";
import KitchenOrders from "./KitchenOrders";
import KitchenInventory from "./KitchenInventory";
import KitchenForecast from "./KitchenForecast";
import useAuthStore from "../store/auth";
import api from "../services/api";

export default function KitchenRouter() {
  const user = useAuthStore((s) => s.user);
  const kitchenIds = user?.kitchen_ids ?? [];
  const { kitchenId } = useParams();

  // Navigate to first authorized kitchen if no kitchen id given.
  const resolvedKitchenId = kitchenId ? Number(kitchenId) : kitchenIds[0];
  const authorized = kitchenIds.includes(resolvedKitchenId) || user?.role === "admin";

  if (!authorized) return <Navigate to="/kitchen/orders" replace />;
  if (!resolvedKitchenId) return <Navigate to="/login" replace />;

  return (
    <Routes>
      <Route path="orders" element={<KitchenOrders kitchenId={resolvedKitchenId} />} />
      <Route path="inventory" element={<KitchenInventory kitchenId={resolvedKitchenId} />} />
      <Route path="forecast" element={<KitchenForecast kitchenId={resolvedKitchenId} />} />
      <Route path="/" element={<Navigate to={`/kitchen/${resolvedKitchenId}/orders`} replace />} />
    </Routes>
  );
}
