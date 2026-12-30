import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import useAuthStore from "../store/auth";

export default function Login() {
  const [email, setEmail] = useState("customer@chopwase.ai");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setAuth(data.token.access_token, data.user);
      const role = data.user.role;
      const target = role === "admin" ? "/admin" : role === "kitchen_staff" ? "/kitchen" : "/customer";
      navigate(target);
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-canvas)" }}>
      <div className="w-full max-w-sm p-6 rounded-lg shadow-sm border" style={{ background: "var(--surface-elevated)", borderColor: "var(--border-subtle)" }}>
        <h1 className="text-xl font-bold mb-1" style={{ color: "var(--brand-primary)" }}>ChopWase AI</h1>
        <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>Sign in to your account</p>
        {error && <div className="mb-3 p-2 text-sm rounded" style={{ background: "var(--state-danger)", color: "var(--text-on-primary)" }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label className="block text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Email</label>
          <input className="w-full p-2 mb-3 border rounded" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="block text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Password</label>
          <input className="w-full p-2 mb-4 border rounded" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" disabled={loading} className="w-full py-2 rounded font-semibold" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}