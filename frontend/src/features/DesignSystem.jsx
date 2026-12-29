const swatches = [
  ["--bg-canvas", "#FFFBF5"],
  ["--surface-card", "#F6EAD9"],
  ["--brand-primary", "#354024"],
  ["--brand-accent", "#E06D3B"],
  ["--text-primary", "#2C1F17"],
  ["--state-ok", "#3B6E4C"],
  ["--state-warn", "#C98A2E"],
  ["--state-danger", "#A8382B"],
  ["--state-info", "#3D5A6C"],
];

export default function DesignSystem() {
  return (
    <div className="p-6" style={{ background: "var(--bg-canvas)", color: "var(--text-primary)" }}>
      <h1 className="text-2xl font-bold mb-4">Design System</h1>
      <div className="grid grid-cols-3 gap-4">
        {swatches.map(([token, hex]) => (
          <div key={token} className="rounded-lg p-4" style={{ background: "var(--surface-card)" }}>
            <div className="h-12 rounded mb-2" style={{ background: hex }} />
            <div className="text-sm font-mono">{token}</div>
            <div className="text-xs" style={{ color: "var(--text-secondary)" }}>{hex}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 space-x-2">
        <button className="px-4 py-2 rounded" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>Primary</button>
        <button className="px-4 py-2 rounded" style={{ background: "var(--brand-accent)", color: "var(--text-on-accent)" }}>Accent</button>
        <button className="px-4 py-2 rounded" style={{ background: "var(--state-danger)", color: "var(--text-on-primary)" }}>Danger</button>
      </div>
    </div>
  );
}