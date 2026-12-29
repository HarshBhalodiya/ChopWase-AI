export default function CustomerLayout() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-canvas)" }}>
      <header className="px-6 py-4" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>
        <h1 className="text-lg font-semibold">ChopWase AI — Customer</h1>
      </header>
      <main className="p-6">
        <p style={{ color: "var(--text-primary)" }}>Customer portal shell.</p>
      </main>
    </div>
  );
}