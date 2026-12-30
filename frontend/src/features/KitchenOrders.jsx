import { useEffect, useState } from "react";
import api from "../services/api";

export default function KitchenOrders({ kitchenId }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get(`/kitchen/orders?kitchen_id=${kitchenId}`)
      .then((r) => setOrders(r.data))
      .catch((e) => setError(e.response?.data?.detail || "Failed to load orders"));
  }, [kitchenId]);

  if (error) return <p style={{ color: "var(--state-danger)" }}>{error}</p>;
  return (
    <div>
      <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--brand-primary)" }}>Order Queue — Kitchen {kitchenId}</h2>
      {orders.length === 0 ? <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No orders assigned yet.</p> : (
        <ul className="flex flex-col gap-2">
          {orders.map((o) => <li key={o.id} className="p-3 rounded border" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}><span className="font-semibold">Order #{o.id}</span> <span className="ml-2 text-sm">{o.status}</span></li>)}
        </ul>
      )}
    </div>
  );
}