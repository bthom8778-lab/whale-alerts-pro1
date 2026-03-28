import { useState, useEffect } from "react";

const MOCK_ALERTS = [
  { id: 1, wallet_label: "Alpha Accumulator", wallet_address: "0x4f2a...e391", chain: "ETH", tx_type: "buy", usd_value: 2100000, token: "ETH", created_at: new Date(Date.now() - 2 * 60000) },
  { id: 2, wallet_label: "Sol Whale 3", wallet_address: "7xKp...mN4q", chain: "SOL", tx_type: "transfer", usd_value: 980000, token: "SOL", created_at: new Date(Date.now() - 11 * 60000) },
  { id: 3, wallet_label: "DeFi Fund X", wallet_address: "0x8c1b...7f20", chain: "ETH", tx_type: "sell", usd_value: 890000, token: "LINK", created_at: new Date(Date.now() - 24 * 60000) },
  { id: 4, wallet_label: "DeFi Fund X", wallet_address: "0x8c1b...7f20", chain: "ETH", tx_type: "buy", usd_value: 5400000, token: "ARB", created_at: new Date(Date.now() - 38 * 60000) },
  { id: 5, wallet_label: "Crypto Sage", wallet_address: "0x3d9f...a112", chain: "ETH", tx_type: "buy", usd_value: 760000, token: "WIF", created_at: new Date(Date.now() - 60 * 60000) },
];

const WALLETS = [
  { label: "Alpha Accumulator", address: "0x4f2a...e391", chain: "ETH", pnl: 4200000, trades: 47, winRate: 78 },
  { label: "DeFi Fund X", address: "0x8c1b...7f20", chain: "ETH", pnl: 2800000, trades: 31, winRate: 71 },
  { label: "Sol Whale 3", address: "7xKp...mN4q", chain: "SOL", pnl: 1100000, trades: 22, winRate: 64 },
  { label: "Crypto Sage", address: "0x3d9f...a112", chain: "ETH", pnl: 870000, trades: 18, winRate: 61 },
];

const SIGNALS = [
  { token: "ETH", signal: "buy", strength: 85, whales: 4, note: "Strong accumulation" },
  { token: "ARB", signal: "buy", strength: 70, whales: 2, note: "OTC accumulation" },
  { token: "SOL", signal: "neutral", strength: 50, whales: 1, note: "Mixed signals" },
  { token: "LINK", signal: "sell", strength: 62, whales: 1, note: "Whale distributing" },
];

const TX_COLORS: Record<string, string> = { buy: "#00e5a0", sell: "#ff4d6d", transfer: "#f4c430", neutral: "#4a9eff" };

function timeAgo(date: Date) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function formatUSD(val: number) {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val}`;
}

export default function App() {
  const [tab, setTab] = useState("alerts");
  const [filter, setFilter] = useState("all");
  const [alerts, setAlerts] = useState(MOCK_ALERTS);

  useEffect(() => {
    const tokens = ["ETH", "BTC", "SOL", "ARB", "WIF"];
    const types = ["buy", "buy", "sell", "transfer"];
    const t = setInterval(() => {
      if (Math.random() > 0.5) {
        const w = WALLETS[Math.floor(Math.random() * WALLETS.length)];
        setAlerts(prev => [{
          id: Date.now(),
          wallet_label: w.label,
          wallet_address: w.address,
          chain: w.chain,
          tx_type: types[Math.floor(Math.random() * types.length)],
          usd_value: Math.floor(Math.random() * 4000000 + 200000),
          token: tokens[Math.floor(Math.random() * tokens.length)],
          created_at: new Date(),
        }, ...prev.slice(0, 14)]);
      }
    }, 8000);
    return () => clearInterval(t);
  }, []);

  const filtered = filter === "all" ? alerts : alerts.filter(a => a.tx_type === filter);

  return (
    <div style={{ background: "#080c10", minHeight: "100vh", color: "#e0e8f0", fontFamily: "'IBM Plex Mono', monospace" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: "1px solid #0d2218" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 700, letterSpacing: "0.1em" }}>
          <div style={{ width: 26, height: 26, border: "1.5px solid #00e5a0", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#00e5a0" }}>W</div>
          WHALE ALERTS <span style={{ color: "#00e5a0", marginLeft: 6 }}>PRO</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "#00e5a0", border: "1px solid #00e5a022", padding: "3px 10px", borderRadius: 3, display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#00e5a0", display: "inline-block", animation: "pulse 1.5s infinite" }} />LIVE
          </span>
          <span style={{ fontSize: 10, color: "#3a5a48", border: "1px solid #1a2530", padding: "3px 10px", borderRadius: 3 }}>47 wallets</span>
          <span style={{ fontSize: 10, color: "#4a9eff", border: "1px solid #4a9eff33", padding: "3px 10px", borderRadius: 3 }}>PRO</span>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1, background: "#0d2218" }}>
        {[
          { label: "Alerts today", value: alerts.length, sub: `${alerts.filter(a => a.tx_type === "buy").length} buys` },
          { label: "Volume tracked", value: formatUSD(alerts.reduce((s, a) => s + a.usd_value, 0)), sub: "Last 6 hours" },
          { label: "Avg signal ROI", value: "+34%", sub: "Last 30 days" },
          { label: "Active whales", value: "8", sub: "Moving now" },
        ].map((m, i) => (
          <div key={i} style={{ background: "#080c10", padding: "14px 18px" }}>
            <div style={{ fontSize: 9, color: "#2a4a38", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 5 }}>{m.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#00e5a0" }}>{m.value}</div>
            <div style={{ fontSize: 10, color: "#1e3a2a", marginTop: 3 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #0d2218" }}>
        {["alerts", "wallets", "signals"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "10px 20px", background: "transparent", border: "none",
            borderBottom: tab === t ? "2px solid #00e5a0" : "2px solid transparent",
            color: tab === t ? "#00e5a0" : "#2a4a38", fontSize: 10, letterSpacing: "0.1em",
            cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase"
          }}>{t}</button>
        ))}
      </div>

      <div style={{ padding: "14px 20px" }}>
        {/* Alerts Tab */}
        {tab === "alerts" && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center" }}>
              {["all", "buy", "sell", "transfer"].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  fontSize: 9, padding: "3px 10px", border: `1px solid ${filter === f ? TX_COLORS[f] || "#00e5a0" : "#1a2530"}`,
                  background: filter === f ? (TX_COLORS[f] || "#00e5a0") + "11" : "transparent",
                  color: filter === f ? TX_COLORS[f] || "#00e5a0" : "#2a4a38",
                  borderRadius: 3, cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase", letterSpacing: "0.08em"
                }}>{f}</button>
              ))}
              <span style={{ marginLeft: "auto", fontSize: 10, color: "#1e3a2a" }}>{filtered.length} alerts</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {filtered.map(a => (
                <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", background: "#0a0f14", borderLeft: `2px solid ${TX_COLORS[a.tx_type]}44` }}>
                  <div style={{ fontSize: 9, padding: "2px 7px", border: `1px solid ${TX_COLORS[a.tx_type]}44`, background: TX_COLORS[a.tx_type] + "11", color: TX_COLORS[a.tx_type], borderRadius: 3, fontWeight: 700, width: 46, textAlign: "center" }}>
                    {a.tx_type.toUpperCase().slice(0, 4)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, display: "flex", gap: 6, flexWrap: "wrap" as const, alignItems: "center" }}>
                      <span style={{ color: "#c8dde8", fontWeight: 600 }}>{a.wallet_label}</span>
                      <span style={{ color: "#2a4a38" }}>{a.tx_type === "buy" ? "accumulated" : a.tx_type === "sell" ? "dumped" : "moved"}</span>
                      <span style={{ color: TX_COLORS[a.tx_type], fontWeight: 700 }}>{formatUSD(a.usd_value)}</span>
                      <span style={{ color: "#2a4a38", fontSize: 10 }}>{a.token}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
                      <span style={{ fontSize: 8, padding: "1px 5px", background: "#0d2218", color: "#2a6a48", borderRadius: 2 }}>{a.chain}</span>
                      <span style={{ fontSize: 9, color: "#1a3020" }}>{a.wallet_address}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: "#1e3a2a" }}>{timeAgo(a.created_at)}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Wallets Tab */}
        {tab === "wallets" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "#0d2218" }}>
            {WALLETS.map((w, i) => (
              <div key={i} style={{ background: "#080c10", padding: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 4, background: "#0d2218", border: "1px solid #1a3028", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#00e5a0", fontWeight: 700 }}>
                    {w.label.split(" ").map((x: string) => x[0]).join("").slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#c8dde8" }}>{w.label}</div>
                    <div style={{ fontSize: 9, color: "#1e3a2a", marginTop: 2 }}>{w.address}</div>
                  </div>
                  <span style={{ fontSize: 8, padding: "2px 6px", background: "#0d2218", color: "#2a6a48", borderRadius: 2 }}>{w.chain}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6, marginBottom: 8 }}>
                  {[{ v: `+${formatUSD(w.pnl)}`, l: "PNL" }, { v: w.trades, l: "TRADES" }, { v: `${w.winRate}%`, l: "WIN RATE" }].map((s, j) => (
                    <div key={j} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#00e5a0" }}>{s.v}</div>
                      <div style={{ fontSize: 8, color: "#1e3a2a", marginTop: 2, letterSpacing: "0.06em" }}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div style={{ height: 2, background: "#0d2218", borderRadius: 1 }}>
                  <div style={{ height: "100%", width: `${w.winRate}%`, background: "#00e5a0", borderRadius: 1 }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Signals Tab */}
        {tab === "signals" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "#0d2218" }}>
            {SIGNALS.map((s, i) => {
              const c = TX_COLORS[s.signal];
              return (
                <div key={i} style={{ background: "#080c10", padding: "1rem", borderLeft: `2px solid ${c}` }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#c8dde8" }}>{s.token}</div>
                    <span style={{ fontSize: 9, padding: "2px 9px", background: c + "11", color: c, borderRadius: 3, fontWeight: 700, letterSpacing: "0.08em" }}>{s.signal.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "#3a5060", marginBottom: 3 }}>{s.note}</div>
                  <div style={{ fontSize: 10, color: "#1e3a2a", marginBottom: 10 }}>{s.whales} whale{s.whales > 1 ? "s" : ""} active</div>
                  <div style={{ height: 2, background: "#0d2218", borderRadius: 1, marginBottom: 4 }}>
                    <div style={{ height: "100%", width: `${s.strength}%`, background: c, borderRadius: 1 }} />
                  </div>
                  <div style={{ fontSize: 9, color: "#1e3a2a", letterSpacing: "0.06em" }}>Signal strength: {s.strength}%</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }`}</style>
    </div>
  );
}
