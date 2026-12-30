import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import useCartStore from "../store/cart";

export default function CustomerCart() {
  const { kitchenId, items, remove, clear } = useCartStore();
  const [validated, setValidated] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const validate = async () => {
    setErr("");
    try {
      const res = await api.post("/orders/cart/validate", { kitchen_id: kitchenId, items });
      setValidated(res.data);
    } catch (e) {
      setErr(e.response?.data?.detail || "Validation failed");
    }
  };

  useEffect(() => { if (items.length) validate(); }, [items.length, kitchenId]);

  const placeOrder = async () => {
    setBusy(true);
    setErr("");
    try {
      const key = crypto.randomUUID();
      const res = await api.post("/orders", {
        kitchen_id: kitchenId,
        items,
        idempotency_key: key,
      });
      clear();
      navigate(`/customer/orders?new=${res.data.id}`);
    } catch (e) {
      setErr(e.response?.data?.detail || "Order failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--brand-primary)" }}>Cart</h2>
      {items.length === 0 && <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Your cart is empty.</p>}
      {items.length > 0 && (
        <>
          <ul className="flex flex-col gap-2 mb-4">
            {items.map((it, i) => (
              <li key={i} className="p-3 rounded border flex justify-between items-center" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
                <div className="flex-1">
                  <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                    {it.product_name || `Product ${it.product_id}`} <span className="text-xs" style={{ color: "var(--text-secondary)" }}>({it.cut_name || "Standard Cut"})</span>
                  </div>
                  <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                    {it.quantity} {it.unit} × ₹{it.unit_price || 0}
                  </div>
                </div>
                <button onClick={() => remove(i)} className="text-xs font-semibold" style={{ color: "var(--state-danger)" }}>Remove</button>
              </li>
            ))}
          </ul>
          {validated && (
            <div className="p-4 rounded mb-4" style={{ background: "var(--surface-card)" }}>
              <div className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>Server-calculated total</div>
              <div className="text-xl font-bold" style={{ color: "var(--brand-primary)" }}>₹{validated.total.toFixed(2)}</div>
            </div>
          )}
          {err && <p style={{ color: "var(--state-danger)" }} className="text-sm mb-3">{err}</p>}
          <button disabled={busy} onClick={placeOrder} className="px-4 py-2 rounded font-semibold" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>
            {busy ? "Placing…" : "Place Order"}
          </button>
        </>
      )}
    </div>
  );
}