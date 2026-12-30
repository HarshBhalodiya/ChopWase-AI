import { Link } from "react-router-dom";
import AdminDashboard from "../features/AdminDashboard";
import useAuthStore from "../store/auth";

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-canvas)" }}>
      <aside className="w-56 shrink-0 p-4 flex flex-col gap-1 border-r" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
        <div className="text-sm font-semibold mb-3" style={{ color: "var(--brand-primary)" }}>Admin Panel</div>
        <Link to="/admin/dashboard" className="px-3 py-1.5 rounded text-sm" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary)" }}>Dashboard</Link>
        <Link to="/admin/kitchens" className="px-3 py-1.5 rounded text-sm hover:underline">Kitchens</Link>
        <Link to="/admin/users" className="px-3 py-1.5 rounded text-sm hover:underline">Users</Link>
        <Link to="/admin/audit" className="px-3 py-1.5 rounded text-sm hover:underline">Audit Logs</Link>
        <div className="mt-auto text-xs" style={{ color: "var(--text-secondary)" }}>
          Admin: {user?.name}
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="px-6 py-4 flex justify-between items-center" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>
          <h1 className="text-lg font-bold">ChopWase AI — Admin</h1>
          <button onClick={() => { clear(); window.location.href = "/login"; }} className="px-2 py-1 rounded text-xs border border-white/30">Sign out</button>
        </header>
        <main className="p-6 flex-1"><AdminDashboard /></main>
      </div>
    </div>
  );
}
