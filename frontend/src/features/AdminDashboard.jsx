import { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminDashboard() {
  const [tab, setTab] = useState("kitchens");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const endpoint = tab === "audit" ? "/admin/audit-logs" : "/admin/kitchens";
    fetchData(endpoint);
  }, [tab]);

  async function fetchData(endpoint) {
    setLoading(true);
    try {
      const res = await api.get(endpoint);
      setData(res.data || []);
    } catch (e) {
      setError(e.response?.data?.detail || "Failed to load");
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  const headers =
    tab === "audit" ? ["#", "Actor", "Action", "Resource", "Time"] : ["#", "Name", "Address", "Status"];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button onClick={() => setTab("kitchens")} className="px-4 py-2 rounded font-medium text-sm border" style={{ background: tab === "kitchens" ? "var(--brand-primary-soft)" : "transparent", color: tab === "kitchens" ? "var(--brand-primary)" : "var(--text-primary)" }}>Kitchens</button>
        <button onClick={() => setTab("audit")} className="px-4 py-2 rounded font-medium text-sm border" style={{ background: tab === "audit" ? "var(--brand-primary-soft)" : "transparent", color: tab === "audit" ? "var(--brand-primary)" : "var(--text-primary)" }}>Audit Logs</button>
      </div>
      {loading ? <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading…</p> : error ? <p style={{ color: "var(--state-danger)" }}>{error}</p> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left border-collapse" style={{ background: "var(--surface-elevated)" }}>
          <thead>
            <tr className="text-xs border-b" style={{ background: "var(--surface-card)", color: "var(--text-secondary)" }}>
              {headers.map((h, i) => <th key={i} className="px-4 py-2">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const cols =
                tab === "audit"
                  ? [row.id, row.actor_id ?? "-", row.action, `${row.resource_type ?? "-"}:${row.resource_id ?? "-"}`, row.timestamp]
                  : [row.id, row.name, row.address ?? "-", row.status];
              return (
                <tr key={i} className="text-sm border-b" style={{ color: "var(--text-primary)" }}>
                  {cols.map((v, j) => <td key={j} className="px-4 py-2">{v}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
        Kitchen management via the <code>POST /admin/kitchens</code> API. Create kitchens then assign staff via <code>POST /admin/memberships</code>.
      </div>
    </div>
  );
}
