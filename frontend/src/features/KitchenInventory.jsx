import { useEffect, useState, useCallback } from "react";
import api from "../services/api";

const MOVEMENT_COLORS = {
  receipt: { bg: "#3B6E4C", fg: "#FFFBF5", label: "Receipt" },
  consumption: { bg: "#354024", fg: "#FFFBF5", label: "Consumption" },
  waste: { bg: "#A8382B", fg: "#FFFBF5", label: "Waste" },
  adjustment: { bg: "#3D5A6C", fg: "#FFFBF5", label: "Adjustment" },
};

export default function KitchenInventory({ kitchenId }) {
  const [batches, setBatches] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState({ low_stock: [], near_expiry: [], expired: [] });
  const [products, setProducts] = useState([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showWasteModal, setShowWasteModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [loading, setLoading] = useState(false);

  const [newBatch, setNewBatch] = useState({ product_id: "", received_qty: "", use_by: "", supplier: "" });
  const [wasteEntry, setWasteEntry] = useState({ quantity: "", reason: "Spoilage" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [b, t, a, p] = await Promise.all([
        api.get(`/kitchen/inventory?kitchen_id=${kitchenId}`),
        api.get(`/kitchen/transactions?kitchen_id=${kitchenId}`),
        api.get(`/kitchen/inventory/alerts`),
        api.get("/products"),
      ]);
      setBatches(b.data);
      setTransactions(t.data);
      setAlerts(a.data);
      setProducts(p.data);
    } catch (e) {
      console.error("Inventory load failed", e);
    } finally {
      setLoading(false);
    }
  }, [kitchenId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAddBatch(e) {
    e.preventDefault();
    try {
      await api.post("/kitchen/batches", {
        ...newBatch,
        kitchen_id: kitchenId,
        product_id: parseInt(newBatch.product_id),
        received_qty: parseFloat(newBatch.received_qty),
        use_by: newBatch.use_by ? new Date(newBatch.use_by).toISOString() : null,
      });
      setShowBatchModal(false);
      setNewBatch({ product_id: "", received_qty: "", use_by: "", supplier: "" });
      load();
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to add batch");
    }
  }

  async function handleRecordWaste(e) {
    e.preventDefault();
    try {
      await api.post("/kitchen/waste", {
        kitchen_id: kitchenId,
        batch_id: selectedBatch.id,
        quantity: parseFloat(wasteEntry.quantity),
        reason: wasteEntry.reason,
      });
      setShowWasteModal(false);
      setWasteEntry({ quantity: "", reason: "Spoilage" });
      setSelectedBatch(null);
      load();
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to record waste");
    }
  }

  return (
    <div className="p-4" style={{ background: "#F6EAD9", minHeight: "100%" }}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold" style={{ color: "#354024" }}>Inventory &amp; Waste Control</h2>
        <button
          onClick={() => setShowBatchModal(true)}
          className="px-4 py-2 rounded font-semibold text-sm"
          style={{ background: "#354024", color: "#FFFBF5" }}
        >
          + Add Batch
        </button>
      </div>

      {/* Alert Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <AlertCard title="Expired" items={alerts.expired} color="#A8382B" bg="#FBE5E2" />
        <AlertCard title="Near Expiry" items={alerts.near_expiry} color="#8F5D14" bg="#F7ECD7" isExpiry />
        <AlertCard title="Low Stock" items={alerts.low_stock} color="#5C493C" bg="#F6EAD9" isStock />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batches Table */}
        <div className="lg:col-span-2">
          <div className="rounded shadow-sm overflow-hidden border" style={{ borderColor: "#E3D4BE" }}>
            <table className="w-full text-left text-sm border-collapse">
              <thead style={{ background: "#354024", color: "#FFFBF5" }}>
                <tr>
                  <th className="p-3 text-xs uppercase tracking-wider">Product</th>
                  <th className="p-3 text-xs uppercase tracking-wider">Received</th>
                  <th className="p-3 text-xs uppercase tracking-wider">Remaining</th>
                  <th className="p-3 text-xs uppercase tracking-wider">Recv Date</th>
                  <th className="p-3 text-xs uppercase tracking-wider">Use-By</th>
                  <th className="p-3 text-xs uppercase tracking-wider">Status</th>
                  <th className="p-3 text-right text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody style={{ background: "#FFFBF5" }}>
                {batches.map((b, idx) => {
                  const isExpired = b.use_by && new Date(b.use_by) < new Date();
                  const isNear = b.use_by && !isExpired && (new Date(b.use_by) - new Date()) < 3 * 24 * 3600 * 1000;
                  return (
                    <tr
                      key={b.id}
                      className="border-b"
                      style={{
                        borderColor: "#E3D4BE",
                        background: idx % 2 === 0 ? "#FFFBF5" : "#F6EAD9",
                        borderLeft: isExpired ? "3px solid #A8382B" : isNear ? "3px solid #C98A2E" : "none"
                      }}
                    >
                      <td className="p-3 font-medium">
                        {b.product_name} <br/>
                        <span className="text-[10px] font-mono opacity-50">BID:{b.id}</span>
                      </td>
                      <td className="p-3 whitespace-nowrap">{b.received_qty} kg</td>
                      <td className="p-3 font-bold whitespace-nowrap" style={{ color: b.remaining_qty < 1 ? "#C98A2E" : "inherit" }}>
                        {b.remaining_qty} kg
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {new Date(b.received_at).toLocaleDateString()}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {b.use_by ? new Date(b.use_by).toLocaleDateString() : "—"}
                      </td>
                      <td className="p-3">
                        <span className="capitalize">{b.status}</span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => { setSelectedBatch(b); setShowWasteModal(true); }}
                          className="text-xs font-bold underline"
                          style={{ color: "#A8382B" }}
                        >
                          Record Waste
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Transaction Log */}
        <div className="bg-white rounded p-4 border shadow-sm" style={{ borderColor: "#E3D4BE", background: "#FDF7EE" }}>
          <h3 className="font-bold mb-4" style={{ color: "#354024" }}>Recent Movements</h3>
          <div className="flex flex-col gap-3">
            {transactions.slice(0, 15).map(t => {
              const style = MOVEMENT_COLORS[t.type] || { bg: "#ccc", fg: "#000", label: t.type };
              return (
                <div key={t.id} className="text-xs border-b pb-2" style={{ borderColor: "#E3D4BE" }}>
                  <div className="flex justify-between mb-1">
                    <span className="px-2 py-0.5 rounded font-bold uppercase" style={{ background: style.bg, color: style.fg, fontSize: "9px" }}>
                      {style.label}
                    </span>
                    <span className="opacity-60">{new Date(t.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="font-medium">
                    {t.type === "receipt" ? "+" : "-"}{t.quantity} kg
                    {t.batch_id && <span className="opacity-60 ml-1">to batch #{t.batch_id}</span>}
                  </div>
                  {t.notes && <div className="italic opacity-70 mt-1">{t.notes}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Batch Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(44,31,23,0.5)" }}>
          <div className="w-full max-w-md p-6 rounded shadow-xl" style={{ background: "#FDF7EE" }}>
            <h3 className="text-lg font-bold mb-4" style={{ color: "#354024" }}>Add Stock Batch</h3>
            <form onSubmit={handleAddBatch} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1 opacity-70">Product</label>
                <select
                  required
                  className="w-full p-2 border rounded text-sm"
                  style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
                  value={newBatch.product_id}
                  onChange={e => setNewBatch({...newBatch, product_id: e.target.value})}
                >
                  <option value="">Select Product...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-70">Quantity (kg)</label>
                  <input
                    type="number" step="0.001" required
                    className="w-full p-2 border rounded text-sm"
                    style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
                    value={newBatch.received_qty}
                    onChange={e => setNewBatch({...newBatch, received_qty: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-70">Use-By Date</label>
                  <input
                    type="date"
                    className="w-full p-2 border rounded text-sm"
                    style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
                    value={newBatch.use_by}
                    onChange={e => setNewBatch({...newBatch, use_by: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 opacity-70">Supplier (Optional)</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded text-sm"
                  style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
                  value={newBatch.supplier}
                  onChange={e => setNewBatch({...newBatch, supplier: e.target.value})}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 py-2 rounded font-bold" style={{ background: "#354024", color: "#FFFBF5" }}>Save Batch</button>
                <button type="button" onClick={() => setShowBatchModal(false)} className="flex-1 py-2 rounded font-bold border" style={{ borderColor: "#E3D4BE", color: "#5C493C" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Waste Modal */}
      {showWasteModal && selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(44,31,23,0.5)" }}>
          <div className="w-full max-w-sm p-6 rounded shadow-xl" style={{ background: "#FDF7EE" }}>
            <h3 className="text-lg font-bold mb-1" style={{ color: "#354024" }}>Record Waste</h3>
            <p className="text-xs mb-4 opacity-70">Batch #{selectedBatch.id} — {selectedBatch.product_name}</p>
            <form onSubmit={handleRecordWaste} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1 opacity-70">Waste Quantity (kg)</label>
                <input
                  type="number" step="0.001" required max={selectedBatch.remaining_qty}
                  className="w-full p-2 border rounded text-sm"
                  style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
                  value={wasteEntry.quantity}
                  onChange={e => setWasteEntry({...wasteEntry, quantity: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 opacity-70">Reason</label>
                <select
                  required
                  className="w-full p-2 border rounded text-sm"
                  style={{ background: "#FFFBF5", borderColor: "#E3D4BE" }}
                  value={wasteEntry.reason}
                  onChange={e => setWasteEntry({...wasteEntry, reason: e.target.value})}
                >
                  <option value="Trim">Trim</option>
                  <option value="Spoilage">Spoilage</option>
                  <option value="Expired">Expired</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 py-2 rounded font-bold" style={{ background: "#A8382B", color: "#FFFBF5" }}>Confirm Waste</button>
                <button type="button" onClick={() => setShowWasteModal(false)} className="flex-1 py-2 rounded font-bold border" style={{ borderColor: "#E3D4BE", color: "#5C493C" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AlertCard({ title, items, color, bg, isExpiry, isStock }) {
  if (items.length === 0) return null;
  return (
    <div className="p-3 rounded border shadow-sm" style={{ background: bg, borderColor: "#E3D4BE" }}>
      <h4 className="text-xs font-bold uppercase mb-2" style={{ color }}>{title} ({items.length})</h4>
      <ul className="space-y-1">
        {items.map(item => (
          <li key={item.batch_id} className="text-xs font-medium flex justify-between">
            <span>{item.product_name} <span className="opacity-60">#{item.batch_id}</span></span>
            <span className="font-bold">
              {isStock ? `${item.remaining_qty} kg` : isExpiry ? `${item.days_remaining}d` : "Expired"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
