import { useEffect, useState, useRef, useCallback } from "react";
import api from "../services/api";

const STATUSES = ["queued", "accepted", "preparing", "packed", "ready", "completed", "cancelled"];

const NEXT_ACTION = {
  queued: { label: "Accept", status: "accepted", color: "#354024" },
  accepted: { label: "Start Prep", status: "preparing", color: "#E06D3B" },
  preparing: { label: "Mark Packed", status: "packed", color: "#3B6E4C" },
  packed: { label: "Mark Ready", status: "ready", color: "#E06D3B" },
  ready: { label: "Complete", status: "completed", color: "#354024" },
};

const BADGE_STYLE = {
  queued: { bg: "#F6EAD9", fg: "#5C493C" },
  accepted: { bg: "#E4E9DC", fg: "#354024" },
  preparing: { bg: "#F7ECD7", fg: "#8F5D14" },
  packed: { bg: "#3B6E4C", fg: "#FFFBF5" },
  ready: { bg: "#E06D3B", fg: "#FFFBF5" },
  completed: { bg: "#3B6E4C", fg: "#FFFBF5" },
  cancelled: { bg: "#FBE5E2", fg: "#A8382B" },
};

export default function KitchenOrders({ kitchenId }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filter) params.set("status", filter);
      params.set("limit", "50");
      const r = await api.get(`/kitchen/orders?${params.toString()}`);
      setOrders(r.data.items || []);
      setError("");
    } catch (e) {
      setError(e.response?.data?.detail || "Failed to load orders");
    }
  }, [filter]);

  useEffect(() => {
    load();
    timerRef.current = setInterval(load, 5000);
    return () => clearInterval(timerRef.current);
  }, [load]);

  async function openDetail(id) {
    try {
      setLoading(true);
      const r = await api.get(`/kitchen/orders/${id}`);
      setDetail(r.data);
    } catch (e) {
      setError(e.response?.data?.detail || "Failed to load order");
    } finally {
      setLoading(false);
    }
  }

  async function changeStatus(order, newStatus) {
    try {
      await api.patch(`/kitchen/orders/${order.id}/status`, {
        status: newStatus,
        version: order.version,
      });
      await load();
      if (detail && detail.id === order.id) {
        const r = await api.get(`/kitchen/orders/${order.id}`);
        setDetail(r.data);
      }
    } catch (e) {
      setError(e.response?.data?.detail?.error || e.response?.data?.detail || "Status update failed");
    }
  }

  if (error) {
    return (
      <div className="p-4 rounded" style={{ background: "#FBE5E2", color: "#A8382B" }}>
        {String(error)}
        <button className="ml-3 underline" onClick={load}>Retry</button>
      </div>
    );
  }

  return (
    <div style={{ background: "#F6EAD9", minHeight: "100%", padding: "1rem" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold" style={{ color: "#354024" }}>
          Order Queue — Kitchen {kitchenId}
        </h2>
        <span className="text-xs" style={{ color: "#5C493C" }}>Auto-refresh 5s</span>
      </div>

      <div className="flex gap-2 mb-3 overflow-x-auto">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s === filter ? "" : s)}
            className="px-3 py-1 rounded text-sm"
            style={{
              background: filter === s ? "#2C1F17" : "#5C493C",
              color: "#FFFBF5",
              borderBottom: filter === s ? "2px solid #354024" : "2px solid transparent",
            }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="text-sm" style={{ color: "#5C493C" }}>No orders for this filter.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((o) => {
            const badge = BADGE_STYLE[o.status] || BADGE_STYLE.queued;
            const action = NEXT_ACTION[o.status];
            return (
              <li
                key={o.id}
                className="p-4 rounded border"
                style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm" style={{ color: "#5C493C" }}>#{o.id}</span>
                  <span
                    className="px-2 py-0.5 rounded text-xs font-semibold"
                    style={{ background: badge.bg, color: badge.fg }}
                  >
                    {o.status}
                  </span>
                </div>
                <div className="text-sm mb-2" style={{ color: "#2C1F17" }}>
                  {o.items?.length ?? 0} item(s) · ₹{Number(o.total).toFixed(2)}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    className="px-3 py-1 rounded text-xs font-semibold"
                    style={{ background: "#354024", color: "#FFFBF5" }}
                    onClick={() => openDetail(o.id)}
                  >
                    View
                  </button>
                  {action && (
                    <button
                      className="px-3 py-1 rounded text-xs font-semibold"
                      style={{ background: action.color, color: "#FFFBF5" }}
                      onClick={() => changeStatus(o, action.status)}
                    >
                      {action.label}
                    </button>
                  )}
                  {o.status !== "completed" && o.status !== "cancelled" && (
                    <button
                      className="px-3 py-1 rounded text-xs font-semibold"
                      style={{ background: "#A8382B", color: "#FFFBF5" }}
                      onClick={() => changeStatus(o, "cancelled")}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {detail && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: "rgba(44,31,23,0.45)" }}
          onClick={() => setDetail(null)}
        >
          <div
            className="w-full max-w-lg p-5 rounded shadow-lg"
            style={{ background: "#FDF7EE", color: "#2C1F17" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">Order #{detail.id}</h3>
              <button onClick={() => setDetail(null)} className="text-sm" style={{ color: "#5C493C" }}>Close</button>
            </div>
            <div className="text-sm mb-3" style={{ color: "#5C493C" }}>
              Status: <strong>{detail.status}</strong> · Total ₹{Number(detail.total).toFixed(2)}
            </div>
            <div className="mb-3">
              <h4 className="text-sm font-semibold mb-1">Items</h4>
              <ul className="text-sm">
                {detail.items.map((it) => (
                  <li key={it.id} className="py-1 border-b" style={{ borderColor: "#E3D4BE" }}>
                    {it.product_name} — {it.cut_name || "—"} · {it.quantity} {it.unit} · ₹{Number(it.line_total).toFixed(2)}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-1">Status History</h4>
              <ul className="text-sm">
                {detail.status_history.map((h) => (
                  <li key={h.id} className="py-1">
                    <span className="font-mono text-xs" style={{ color: "#5C493C" }}>
                      {new Date(h.changed_at).toLocaleString()}
                    </span>{" "}
                    {h.from_status ? `${h.from_status} → ${h.to_status}` : h.status}
                    {h.notes ? ` — ${h.notes}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {loading && <p className="text-sm mt-2" style={{ color: "#5C493C" }}>Loading…</p>}
    </div>
  );
}
