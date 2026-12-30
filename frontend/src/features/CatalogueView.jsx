import { useEffect, useState } from "react";
import api from "../services/api";
import useCartStore from "../store/cart";

export default function CatalogueView() {
  const { kitchenId, setKitchen, add } = useCartStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qtys, setQtys] = useState({});
  const [addedNotice, setAddedNotice] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/catalogue/kitchens/${kitchenId}/catalogue`);
      setItems(res.data.items);
    } catch (e) {
      setError(e.response?.data?.detail || "Failed to load catalogue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [kitchenId]);

  const handleAddToCart = (item) => {
    const key = `${item.product_id}-${item.cut_id}`;
    const q = Number(qtys[key] || 1);
    add({
      product_id: item.product_id,
      product_name: item.product_name,
      cut_option_id: item.cut_id,
      cut_name: item.cut_name,
      quantity: q,
      unit: item.base_unit,
      unit_price: item.price,
    });
    setAddedNotice(`Added ${q} ${item.base_unit} of ${item.product_name} (${item.cut_name}) to cart!`);
    setTimeout(() => setAddedNotice(""), 3000);
  };

  if (loading) return <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading catalogue…</p>;
  if (error) return <p style={{ color: "var(--state-danger)" }}>{error}</p>;

  return (
    <div>
      <div className="flex gap-4 mb-6 items-center justify-between">
        <div className="flex gap-3 items-center">
          <label className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>Select Kitchen:</label>
          <select
            value={kitchenId}
            onChange={(e) => setKitchen(Number(e.target.value))}
            className="p-2 border rounded"
            style={{ background: "var(--surface-elevated)", borderColor: "var(--border-strong)" }}
          >
            <option value={3}>Kitchen Central (Downtown)</option>
            <option value={4}>Kitchen West (Uptown)</option>
          </select>
        </div>
        {addedNotice && (
          <div className="px-3 py-1.5 rounded text-sm font-medium" style={{ background: "var(--state-ok)", color: "var(--text-on-primary)" }}>
            {addedNotice}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const key = `${item.product_id}-${item.cut_id}`;
          const q = qtys[key] || 1;
          return (
            <div key={key} className="rounded-lg border overflow-hidden shadow-sm" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
              <div className="p-4" style={{ background: "var(--surface-sunken)" }}>
                <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{item.product_name}</div>
                <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                  Category: {item.category || "General"} · Base: {item.base_unit} · <strong style={{ color: "var(--brand-primary)" }}>₹{item.price}/{item.base_unit}</strong>
                </div>
              </div>
              <div className="p-4">
                <div className="text-sm font-medium mb-2 flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary)" }}>
                    {item.cut_name}
                  </span>
                  <span className="text-xs" style={{ color: "var(--state-ok)" }}>{item.availability}</span>
                </div>
                <div className="flex gap-2 items-center mb-3">
                  <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Quantity ({item.base_unit}):</label>
                  <input
                    type="number"
                    min="0.5"
                    max="5"
                    step="0.5"
                    value={q}
                    onChange={(e) => setQtys((prev) => ({ ...prev, [key]: e.target.value }))}
                    className="w-20 p-1 border rounded text-center text-sm"
                    style={{ borderColor: "var(--border-strong)", background: "var(--bg-canvas)" }}
                  />
                </div>
                <button
                  onClick={() => handleAddToCart(item)}
                  className="w-full py-2 rounded text-sm font-semibold transition-colors"
                  style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
