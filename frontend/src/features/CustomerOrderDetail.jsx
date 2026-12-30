import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

const STEPS = ["queued", "accepted", "preparing", "packed", "ready", "completed"];

export default function CustomerOrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");
  const timerRef = useRef(null);

  const load = async () => {
    try {
      const r = await api.get(`/orders/${orderId}`);
      setOrder(r.data);
    } catch (e) {
      setErr(e.response?.data?.detail || "Failed to load order");
    }
  };

  useEffect(() => {
    load();
    timerRef.current = setInterval(load, 5000);
    return () => clearInterval(timerRef.current);
  }, [orderId]);

  if (err) return <p style={{ color: "var(--state-danger)" }}>{err}</p>;
  if (!order) return <p>Loading…</p>;

  const currentIdx = STEPS.indexOf(order.status.toLowerCase());
  const isCancelled = order.status.toLowerCase() === "cancelled";

  return (
    <div className="max-w-2xl mx-auto p-4 rounded border" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold" style={{ color: "var(--brand-primary)" }}>Order #{order.id}</h2>
        <Link to="/customer/orders" className="text-sm underline">Back to list</Link>
      </div>

      {isCancelled ? (
        <div className="mb-6 p-3 rounded" style={{ background: "var(--state-danger)", color: "#fff" }}>
          This order was cancelled.
        </div>
      ) : (
        <div className="mb-8">
          <div className="flex justify-between items-start">
            {STEPS.map((step, i) => {
              const isCompleted = i < currentIdx || order.status.toLowerCase() === "completed";
              const isCurrent = i === currentIdx && order.status.toLowerCase() !== "completed";
              return (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs mb-1"
                    style={{
                      background: isCompleted ? "var(--state-ok)" : isCurrent ? "var(--brand-accent)" : "var(--border-strong)",
                      color: "#fff",
                    }}
                  >
                    {isCompleted ? "✓" : i + 1}
                  </div>
                  <span className="text-[10px] uppercase font-bold text-center" style={{ color: isCurrent ? "var(--brand-accent)" : "var(--text-secondary)" }}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--brand-primary)" }}>Items</h3>
          <ul className="text-sm flex flex-col gap-2">
            {order.items.map((it) => (
              <li key={it.id} className="p-2 rounded bg-black/5 flex justify-between">
                <span>{it.product_name || `Product ${it.product_id}`} <span className="text-xs opacity-70">({it.cut_name || "Standard"})</span></span>
                <span>{it.quantity} {it.unit}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 pt-2 border-t font-bold text-right" style={{ borderColor: "var(--border-subtle)" }}>
            Total: ₹{Number(order.total).toFixed(2)}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--brand-primary)" }}>Status Details</h3>
          <div className="p-3 rounded text-sm" style={{ background: "var(--surface-sunken)" }}>
            <div className="mb-1">Status: <strong className="uppercase">{order.status}</strong></div>
            <div className="text-xs opacity-70">Placed on {new Date(order.created_at).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
