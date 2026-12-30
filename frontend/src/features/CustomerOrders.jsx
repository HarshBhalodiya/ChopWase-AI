import { useEffect, useState } from "react";
import api from "../services/api";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    api.get("/orders/my").then((r) => setOrders(r.data)).catch((e) => setErr(e.response?.data?.detail || "Failed"));
  }, []);
  if (err) return <p style={{ color: "var(--state-danger)" }}>{err}</p>;
  return (
    <div>
      <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--brand-primary)" }}>My Orders</h2>
      {orders.length === 0 ? <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No orders yet.</p> : (
        <ul className="flex flex-col gap-2">
          {orders.map((o) => (
            <li key={o.id} className="p-3 rounded border flex justify-between items-center" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
              <div>
                <span className="font-semibold">Order #{o.id}</span>
                <span className="ml-2 text-sm font-medium uppercase px-2 py-0.5 rounded text-xs" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary)" }}>{o.status}</span>
                <span className="ml-2 text-sm" style={{ color: "var(--text-secondary)" }}>Kitchen {o.kitchen_id} · ₹{Number(o.total).toFixed(2)}</span>
              </div>
              <a href={`/customer/orders/${o.id}`} className="px-3 py-1 rounded text-xs font-semibold" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>View Tracking</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}