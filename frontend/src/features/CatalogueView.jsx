import { useEffect, useState } from "react";
import api from "../services/api";

const CUT_COLORS = {
  "Custom size": { bg: "var(--surface-card)", border: "var(--brand-accent)" },
};

export default function CatalogueView() {
  const [kitchenId, setKitchenId] = useState(3);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState({});
  const [qty, setQty] = useState({});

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

  if (loading) return <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading catalogue…</p>;
  if (error) return <p style={{ color: "var(--state-danger)" }}>{error}</p>;

  return (
    <div>
      <div className="flex gap-3 mb-4 items-center">
        <label className="text-sm" style={{ color: "var(--text-secondary)" }}>Kitchen</label>
        <select value={kitchenId} onChange={(e) => setKitchenId(Number(e.target.value))} className="p-1 border rounded" style={{ background: "var(--surface-elevated)" }}>
          <option value={3}>Kitchen Central (Downtown)</option>
          <option value={4}>Kitchen West (Uptown)</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, i) => {
          const key = `${item.product_id}-${item.cut_id}`;
          const selectedState = !!selected[key];
          const custom = item.cut_name === "Custom size";
          return (
            <div key={key} className="rounded-lg border overflow-hidden" style={{ background: "var(--surface-elevated)", borderColor: selectedState ? "var(--brand-accent)" : "var(--border-subtle)" }}>
              <div className="p-4" style={{ background: "var(--surface-sunken)" }}>
                <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{item.product_name}</div>
                <div className="text-xs" style={{ color: "var(--text-secondary)" }}>{item.category} · per {item.base_unit} · ₹{item.price}</div>
              </div>
              <div className="p-4">
                <div className="text-sm font-medium mb-2" style={{ color: "var(--brand-primary)" }}>{item.cut_name}</div>
                {custom && (
                  <input
                    className="w-full p-1 border rounded mb-2"
                    type="number"
                    min="1"
                    placeholder="Custom size / qty"
                    value={qty[key] || ""}
                    onChange={(e) => setQty((q) => ({ ...q, [key]: e.target.value }))}
                  />
                )}
                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => setSelected((s) => ({ ...s, [key]: !s[key] }))}
                    className="px-3 py-1 rounded text-sm font-semibold border"
                    style={
                      selectedState
                        ? { background: "var(--brand-primary)", color: "var(--text-on-primary)", borderColor: "var(--brand-primary)" }
                        : { background: "var(--bg-canvas)", color: "var(--text-primary)", borderColor: "var(--border-strong)" }
                    }
                  >
                    {selectedState ? "Selected" : "Select"}
                  </button>
                  {selectedState && (
                    <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      qty: {qty[key] || 1} {item.base_unit}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 p-4 rounded" style={{ background: "var(--surface-card)", borderColor: "var(--border-subtle)" }}>
        <div className="text-sm font-medium" style={{ color: "var(--brand-primary)" }}>
          Selected: {Object.keys(selected).length} item(s)
        </div>
      </div>
    </div>
  );
}