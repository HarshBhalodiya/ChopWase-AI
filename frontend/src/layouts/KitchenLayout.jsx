import { Link } from "react-router-dom";
import KitchenRouter from "../features/KitchenRouter";
import useAuthStore from "../store/auth";

export default function KitchenLayout() {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);

  return (
    <div className="min-h-screen flex" style={{ background: "var(--surface-card)" }}>
      <aside className="w-56 shrink-0 p-4 flex flex-col gap-1 border-r" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
        <div className="text-sm font-semibold mb-3" style={{ color: "var(--brand-primary)" }}>Kitchen Portal</div>
        <Link to="/kitchen/orders" className="px-3 py-1.5 rounded text-sm" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary)" }}>Orders</Link>
        <Link to="/kitchen/inventory" className="px-3 py-1.5 rounded text-sm hover:underline">Inventory & Waste</Link>
        <Link to="/kitchen/forecast" className="px-3 py-1.5 rounded text-sm hover:underline">Forecast</Link>
        <div className="mt-auto text-xs" style={{ color: "var(--text-secondary)" }}>
          {user?.name} ({user?.role})
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="px-6 py-4 flex justify-between items-center" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>
          <h1 className="text-lg font-bold">ChopWase AI — Kitchen</h1>
          <button onClick={() => { clear(); window.location.href = "/login"; }} className="px-2 py-1 rounded text-xs border border-white/30">Sign out</button>
        </header>
        <main className="p-6 flex-1"><KitchenRouter /></main>
      </div>
    </div>
  );
}
